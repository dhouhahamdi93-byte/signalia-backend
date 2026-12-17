const mongoose = require('mongoose');
const Signalement = require('../models/Signalement');
const { enregistrerAudit } = require('./auditController');

// Vérifie qu'un id est un ObjectId MongoDB valide
function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// Vérifie la règle métier : justification obligatoire pour accepter ou rejeter
function verifierJustification(
  statutFinal,
  justificationFinale,
  statutFourni,
  justificationFournie
) {
  const estDecision = (statut) => statut === 'accepte' || statut === 'rejete';

  // Toute décision prise dans la requête doit être accompagnée d'une justification
  if (estDecision(statutFourni) && !justificationFournie) {
    return 'Une justification est obligatoire pour accepter ou rejeter un signalement';
  }

  // Le document final ne peut pas rester sans justification s'il est accepté/rejeté
  if (estDecision(statutFinal) && !justificationFinale) {
    return 'Une justification est obligatoire pour accepter ou rejeter un signalement';
  }

  return null;
}

// POST /api/signalements - créer un signalement (route publique)
async function createSignalement(req, res) {
  try {
    const { contenu, motif, statut, justification } = req.body;

    // Si un statut de décision est fourni à la création, la justification est obligatoire
    const erreurJustification = verifierJustification(
      statut,
      justification,
      statut,
      justification
    );
    if (erreurJustification) {
      return res.status(400).json({ message: erreurJustification });
    }

    const signalement = await Signalement.create({
      contenu,
      motif,
      statut,
      justification,
    });

    // Audit : action publique, donc pas d'utilisateur connecté
    await enregistrerAudit({
      utilisateurId: req.user ? req.user._id : null,
      action: 'CREATION_SIGNALEMENT',
      ressource: 'Signalement',
      ressourceId: signalement._id,
      details: { statut: signalement.statut },
    });

    return res.status(201).json(signalement);
  } catch (error) {
    // Erreur de validation Mongoose (champ manquant, enum invalide, etc.)
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: 'Données invalides', erreurs: messages });
    }
    console.error('Erreur createSignalement:', error);
    return res.status(500).json({ message: 'Erreur serveur' });
  }
}

// GET /api/signalements - lister tous les signalements
async function getSignalements(req, res) {
  try {
    const signalements = await Signalement.find().sort({ createdAt: -1 });
    return res.status(200).json(signalements);
  } catch (error) {
    console.error('Erreur getSignalements:', error);
    return res.status(500).json({ message: 'Erreur serveur' });
  }
}

// GET /api/signalements/:id - récupérer un signalement
async function getSignalementById(req, res) {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Identifiant invalide' });
    }

    const signalement = await Signalement.findById(id);
    if (!signalement) {
      return res.status(404).json({ message: 'Signalement non trouvé' });
    }

    return res.status(200).json(signalement);
  } catch (error) {
    console.error('Erreur getSignalementById:', error);
    return res.status(500).json({ message: 'Erreur serveur' });
  }
}

// PUT /api/signalements/:id - mettre à jour un signalement (admin/modérateur)
async function updateSignalement(req, res) {
  try {
    const { id } = req.params;
    const { contenu, motif, statut, justification } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Identifiant invalide' });
    }

    // On récupère l'existant pour connaître le statut/justification finaux
    const existant = await Signalement.findById(id);
    if (!existant) {
      return res.status(404).json({ message: 'Signalement non trouvé' });
    }

    const statutFinal = statut !== undefined ? statut : existant.statut;
    const justificationFinal =
      justification !== undefined ? justification : existant.justification;

    const erreurJustification = verifierJustification(
      statutFinal,
      justificationFinal,
      statut,
      justification
    );
    if (erreurJustification) {
      return res.status(400).json({ message: erreurJustification });
    }

    // On ne met à jour que les champs fournis
    const miseAJour = {};
    if (contenu !== undefined) miseAJour.contenu = contenu;
    if (motif !== undefined) miseAJour.motif = motif;
    if (statut !== undefined) miseAJour.statut = statut;
    if (justification !== undefined) miseAJour.justification = justification;

    // Si le signalement passe à une décision, on enregistre qui a traité et quand
    const estDecision = statutFinal === 'accepte' || statutFinal === 'rejete';
    const decisionPrise = statut !== undefined && statut !== existant.statut && estDecision;
    if (decisionPrise) {
      miseAJour.traitePar = req.user._id;
      miseAJour.dateTraitement = new Date();
    }

    const signalement = await Signalement.findByIdAndUpdate(id, miseAJour, {
      returnDocument: 'after', // renvoie le document mis à jour
      runValidators: true, // applique les validations du schéma
    });

    // Journal d'audit : on distingue une décision d'une simple modification
    const action = decisionPrise
      ? `DECISION_${statutFinal.toUpperCase()}`
      : 'MODIFICATION_SIGNALEMENT';

    await enregistrerAudit({
      utilisateurId: req.user._id,
      action,
      ressource: 'Signalement',
      ressourceId: signalement._id,
      details: {
        ancienStatut: existant.statut,
        nouveauStatut: signalement.statut,
      },
    });

    return res.status(200).json(signalement);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: 'Données invalides', erreurs: messages });
    }
    console.error('Erreur updateSignalement:', error);
    return res.status(500).json({ message: 'Erreur serveur' });
  }
}

// DELETE /api/signalements/:id - supprimer un signalement (admin uniquement)
async function deleteSignalement(req, res) {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Identifiant invalide' });
    }

    const signalement = await Signalement.findByIdAndDelete(id);
    if (!signalement) {
      return res.status(404).json({ message: 'Signalement non trouvé' });
    }

    await enregistrerAudit({
      utilisateurId: req.user._id,
      action: 'SUPPRESSION_SIGNALEMENT',
      ressource: 'Signalement',
      ressourceId: id,
      details: { statut: signalement.statut },
    });

    return res.status(200).json({ message: 'Signalement supprimé' });
  } catch (error) {
    console.error('Erreur deleteSignalement:', error);
    return res.status(500).json({ message: 'Erreur serveur' });
  }
}

module.exports = {
  createSignalement,
  getSignalements,
  getSignalementById,
  updateSignalement,
  deleteSignalement,
};
