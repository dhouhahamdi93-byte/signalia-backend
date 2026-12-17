const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    // Référence vers l'utilisateur qui a fait l'action (null si action publique)
    utilisateur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    action: {
      type: String,
      required: true,
      trim: true,
    },
    ressource: {
      type: String,
      required: true,
      trim: true,
    },
    // Id de la ressource concernée (stocké en string pour rester simple)
    ressourceId: {
      type: String,
      default: null,
    },
    // Détails libres (ex: ancien/nouveau statut)
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

module.exports = mongoose.model('AuditLog', auditLogSchema);
