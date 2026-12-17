const AuditLog = require('../models/AuditLog');

// Enregistre une ligne dans le journal d'audit.
// Cette fonction ne lève pas d'erreur : un échec d'audit ne doit pas casser la requête principale.
async function enregistrerAudit({ utilisateurId, action, ressource, ressourceId, details }) {
  try {
    await AuditLog.create({
      utilisateur: utilisateurId || null,
      action,
      ressource,
      ressourceId: ressourceId ? String(ressourceId) : null,
      details: details || null,
    });
  } catch (error) {
    // On loggue l'erreur côté serveur, mais on ne bloque pas la réponse à l'utilisateur
    console.error("Erreur lors de l'enregistrement de l'audit :", error.message);
  }
}

// GET /api/audit - liste le journal (réservé admin)
async function getAuditLogs(req, res) {
  try {
    const logs = await AuditLog.find()
      .populate('utilisateur', 'nom email role') // remplace l'id par les infos utiles de l'utilisateur
      .sort({ date: -1 }); // plus récent d'abord

    return res.status(200).json(logs);
  } catch (error) {
    console.error('Erreur getAuditLogs:', error);
    return res.status(500).json({ message: 'Erreur serveur' });
  }
}

module.exports = { enregistrerAudit, getAuditLogs };
