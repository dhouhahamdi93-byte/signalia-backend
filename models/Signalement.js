const mongoose = require('mongoose');

const signalementSchema = new mongoose.Schema(
  {
    contenu: {
      type: String,
      required: [true, 'Le contenu est obligatoire'],
      trim: true,
    },
    motif: {
      type: String,
      required: [true, 'Le motif est obligatoire'],
      trim: true,
    },
    statut: {
      type: String,
      enum: {
        values: ['en_attente', 'accepte', 'rejete'],
        message: 'Statut invalide (en_attente, accepte ou rejete)',
      },
      default: 'en_attente',
    },
    justification: {
      type: String,
      trim: true,
      default: '',
    },
    // Utilisateur (admin/modérateur) qui a traité le signalement
    traitePar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    // Date à laquelle la décision (accepté/rejeté) a été prise
    dateTraitement: {
      type: Date,
      default: null,
    },
  },
  {
    // Ajoute automatiquement createdAt et updatedAt
    timestamps: true,
  }
);

module.exports = mongoose.model('Signalement', signalementSchema);
