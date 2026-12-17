// Charge les variables du fichier .env dans process.env
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const signalementRoutes = require('./routes/signalementRoutes');
const authRoutes = require('./routes/authRoutes');
const auditRoutes = require('./routes/auditRoutes');

const app = express();

// --- Middlewares ---
// Autorise les requêtes depuis un autre domaine (ex: le futur frontend Angular)
app.use(cors());
// Permet de lire le JSON envoyé dans le corps des requêtes (req.body)
app.use(express.json());

// Renvoie du JSON même si le corps de la requête est un JSON malformé
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ message: 'JSON invalide' });
  }
  next(error);
});

// --- Routes ---
// Route simple pour vérifier que le serveur répond
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'API SignalIA opérationnelle' });
});

// Routes de l'API
app.use('/api/auth', authRoutes);
app.use('/api/signalements', signalementRoutes);
app.use('/api/audit', auditRoutes);

// Route 404 pour les URL inconnues
app.use((req, res) => {
  res.status(404).json({ message: 'Route non trouvée' });
});

// --- Démarrage : connexion MongoDB puis lancement du serveur ---
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

async function start() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connecté à MongoDB');

    app.listen(PORT, () => {
      console.log(`Serveur démarré sur http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Erreur de connexion à MongoDB :', error.message);
    process.exit(1); // arrête le programme si la base est inaccessible
  }
}

start();
