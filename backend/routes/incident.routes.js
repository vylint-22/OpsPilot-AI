
const express = require('express');
const router = express.Router();

const {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncidentStatus,
  escalateIncident,
  resolveIncident
} = require('../controllers/incident.controller');

const validateIncident = require('../middleware/validateIncident');

router.post('/', validateIncident, createIncident);

router.get('/', getIncidents);

router.get('/:id', getIncidentById);

router.patch('/:id/status', updateIncidentStatus);

router.post('/:id/escalate', escalateIncident);

router.patch('/:id/resolve', resolveIncident);

module.exports = router;
