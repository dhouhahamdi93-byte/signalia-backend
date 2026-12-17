const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { enregistrerAudit } = require('./auditController');

// Construit le token JWT signé pour un utilisateur
function genererToken(utilisateur) {
  return jwt.sign(
    { sub: utilisateur._id.toString(), role: utilisateur.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

// Formate la réponse utilisateur (sans le mot de passe)
function formaterUtilisateur(utilisateur) {
  return {
    id: utilisateur._id,
    nom: utilisateur.nom,
    email: utilisateur.email,
    role: utilisateur.role,
  };
}

// POST /api/auth/login
async function login(req, res) {
  try {
    const { email, motDePasse } = req.body;

    if (!email || !motDePasse) {
      return res.status(400).json({ message: 'Email et mot de passe requis' });
    }

    // On inclut explicitement le motDePasse (select: false dans le schéma)
    const utilisateur = await User.findOne({ email: email.toLowerCase().trim() }).select(
      '+motDePasse'
    );

    // Message IDENTIQUE dans les deux cas (email inconnu / mauvais mot de passe)
    // pour ne pas révéler si un compte existe.
    const identifiantsInvalides = () =>
      res.status(401).json({ message: 'Identifiants invalides' });

    if (!utilisateur) {
      return identifiantsInvalides();
    }

    const motDePasseValide = await bcrypt.compare(motDePasse, utilisateur.motDePasse);
    if (!motDePasseValide) {
      return identifiantsInvalides();
    }

    const token = genererToken(utilisateur);

    // Journalise la connexion réussie (ne bloque pas la réponse en cas d'échec)
    await enregistrerAudit({
      utilisateurId: utilisateur._id,
      action: 'LOGIN',
      ressource: 'User',
      ressourceId: utilisateur._id,
      details: { email: utilisateur.email },
    });

    return res.status(200).json({
      token,
      utilisateur: formaterUtilisateur(utilisateur),
    });
  } catch (error) {
    console.error('Erreur login:', error);
    return res.status(500).json({ message: 'Erreur serveur' });
  }
}

// GET /api/auth/me - renvoie l'utilisateur connecté (req.user posé par le middleware)
async function me(req, res) {
  return res.status(200).json({ utilisateur: formaterUtilisateur(req.user) });
}

module.exports = { login, me };
