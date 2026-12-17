const express = require('express');
const { getAuditLogs } = require('../controllers/auditController');
const { verifierToken, autoriser } = require('../middlewares/auth');

const router = express.Router();

// Journal d'audit : accessible uniquement aux admins
router.get('/', verifierToken, autoriser('admin'), getAuditLogs);

module.exports = router;
