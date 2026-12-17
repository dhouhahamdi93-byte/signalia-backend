const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Vérifie le token JWT envoyé dans l'en-tête Authorization: Bearer <token>
async function verifierToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentification requise' });
    }

    const token = authHeader.split(' ')[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // On recharge l'utilisateur depuis la base (sans le mot de passe)
    const utilisateur = await User.findById(payload.sub);
    if (!utilisateur) {
      return res.status(401).json({ message: 'Authentification invalide' });
    }

    // On attache l'utilisateur à la requête pour les contrôleurs suivants
    req.user = utilisateur;
    next();
  } catch (error) {
    // Token expiré, mal formé ou signature invalide
    return res.status(401).json({ message: 'Authentification invalide' });
  }
}

// Vérifie que le rôle de l'utilisateur connecté fait partie des rôles autorisés
function autoriser(...rolesAutorises) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentification requise' });
    }

    if (!rolesAutorises.includes(req.user.role)) {
      return res.status(403).json({ message: 'Accès interdit' });
    }

    next();
  };
}

module.exports = { verifierToken, autoriser };
