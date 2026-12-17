const express = require('express');
const { login, me } = require('../controllers/authController');
const { verifierToken } = require('../middlewares/auth');

const router = express.Router();

// Connexion (publique)
router.post('/login', login);

// Profil de l'utilisateur connecté (protégé)
router.get('/me', verifierToken, me);

module.exports = router;
