// Script de création des comptes de test (admin + modérateur).
// Relançable sans créer de doublons : il met à jour le compte si l'email existe déjà.

require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const comptes = [
  {
    nom: 'Administrateur',
    email: 'admin@signalia.local',
    role: 'admin',
    envPassword: 'SEED_ADMIN_PASSWORD',
  },
  {
    nom: 'Moderateur',
    email: 'moderateur@signalia.local',
    role: 'moderateur',
    envPassword: 'SEED_MODERATEUR_PASSWORD',
  },
];

async function seed() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI manquant dans le fichier .env');
  }

  await mongoose.connect(mongoUri);
  console.log('Connecté à MongoDB');

  for (const compte of comptes) {
    const motDePasseClair = process.env[compte.envPassword];
    if (!motDePasseClair) {
      throw new Error(`${compte.envPassword} manquant dans le fichier .env`);
    }

    // Hachage du mot de passe (10 tours = bon compromis simplicité/sécurité)
    const motDePasseHache = await bcrypt.hash(motDePasseClair, 10);

    // upsert : crée le document s'il n'existe pas, sinon le met à jour
    const resultat = await User.findOneAndUpdate(
      { email: compte.email },
      {
        nom: compte.nom,
        email: compte.email,
        role: compte.role,
        motDePasse: motDePasseHache,
      },
      { upsert: true, returnDocument: 'after', runValidators: true }
    );

    console.log(`Compte prêt : ${resultat.role} (${resultat.email})`);
  }
}

seed()
  .then(async () => {
    await mongoose.disconnect();
    console.log('Seed terminé.');
    process.exit(0);
  })
  .catch(async (error) => {
    console.error('Erreur seed :', error.message);
    await mongoose.disconnect();
    process.exit(1);
  });
