const express = require('express');
const {
  createSignalement,
  getSignalements,
  getSignalementById,
  updateSignalement,
  deleteSignalement,
} = require('../controllers/signalementController');
const { verifierToken, autoriser } = require('../middlewares/auth');

const router = express.Router();

// POST public : simule un utilisateur de l'app qui envoie un signalement
router.post('/', createSignalement);

// Lecture : admin et modérateur
router.get('/', verifierToken, autoriser('admin', 'moderateur'), getSignalements);
router.get('/:id', verifierToken, autoriser('admin', 'moderateur'), getSignalementById);

// Traitement (accepter/rejeter) : admin et modérateur
router.put('/:id', verifierToken, autoriser('admin', 'moderateur'), updateSignalement);

// Suppression : admin uniquement
router.delete('/:id', verifierToken, autoriser('admin'), deleteSignalement);

module.exports = router;
