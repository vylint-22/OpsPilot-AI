
const Incident = require('../models/incident.model');

const {
  findDuplicateIncident
} = require('../services/deduplication.service');

const {
  sendIncidentToN8n,
  sendEscalationToN8n,
  sendResolutionToN8n
} = require('../services/n8n.service');

const findIncident = async (id) => {
  return /^[0-9a-fA-F]{24}$/.test(id)
    ? Incident.findById(id)
    : Incident.findOne({ incidentId: id });
};

const createIncident = async (req, res, next) => {
  try {
    const {
      serviceName,
      environment,
      errorRate,
      threshold,
      message,
      timestamp,
      severity,
      assignedTeam
    } = req.body || {};

    if (!severity || !['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].includes(severity)) {
      return res.status(400).json({
        success: false,
        message: 'A valid severity is required'
      });
    }

    const duplicate = await findDuplicateIncident({
      serviceName,
      environment,
      timestamp
    });

    if (duplicate) {
      return res.status(200).json({
        success: true,
        duplicate: true,
        message: 'A similar open incident already exists',
        data: duplicate
      });
    }

    const incident = await Incident.create({
      incidentId: `INC-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      serviceName,
      environment,
      errorRate,
      threshold,
      message,
      timestamp: new Date(timestamp),
      severity,
      assignedTeam
    });

    let n8nNotification = 'NOT_SENT';

    try {
      await sendIncidentToN8n(incident.toObject());
      n8nNotification = 'SENT';
    } catch (error) {
      console.error('n8n notification failed:', error.message);
      n8nNotification = 'FAILED';
    }

    return res.status(201).json({
      success: true,
      message: 'Incident created successfully',
      n8nNotification,
      data: incident
    });
  } catch (error) {
    next(error);
  }
};

const getIncidents = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.status) {
      const allowedStatuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];

      if (!allowedStatuses.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status filter'
        });
      }

      filter.status = req.query.status;
    }

    const incidents = await Incident.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: incidents.length,
      data: incidents
    });
  } catch (error) {
    next(error);
  }
};

const getIncidentById = async (req, res, next) => {
  try {
    const incident = await findIncident(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: incident
    });
  } catch (error) {
    next(error);
  }
};

const updateIncidentStatus = async (req, res, next) => {
  try {
    const { status } = req.body || {};

    const allowedStatuses = ['OPEN', 'IN_PROGRESS'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid incident status. Use the resolve endpoint to resolve an incident.'
      });
    }

    const incident = await findIncident(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      });
    }

    if (incident.status === 'RESOLVED') {
      return res.status(400).json({
        success: false,
        message: 'Resolved incidents cannot be updated'
      });
    }

    incident.status = status;
    await incident.save();

    return res.status(200).json({
      success: true,
      message: 'Incident status updated successfully',
      data: incident
    });
  } catch (error) {
    next(error);
  }
};

const escalateIncident = async (req, res, next) => {
  try {
    const body = req.body || {};

    const level = body.level || 'CRITICAL';
    const escalatedBy = body.escalatedBy || 'OpsPilot Admin';
    const reason = body.reason || 'Manual escalation from OpsPilot dashboard';

    const allowedLevels = ['HIGH', 'CRITICAL'];

    if (!allowedLevels.includes(level)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid escalation level. Use HIGH or CRITICAL.'
      });
    }

    const incident = await findIncident(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      });
    }

    if (incident.status === 'RESOLVED') {
      return res.status(400).json({
        success: false,
        message: 'Cannot escalate a resolved incident'
      });
    }

    if (!Array.isArray(incident.escalationHistory)) {
      incident.escalationHistory = [];
    }

    const levelOrder = {
      OPEN: 1,
      HIGH: 2,
      CRITICAL: 3
    };

    const previousEscalation =
      incident.escalationHistory.length > 0
        ? incident.escalationHistory[incident.escalationHistory.length - 1].level
        : 'OPEN';

    if (levelOrder[level] <= (levelOrder[previousEscalation] || 0)) {
      return res.status(400).json({
        success: false,
        message: 'Escalation level must be higher than the previous level'
      });
    }

    const escalation = {
      level,
      escalatedBy: String(escalatedBy).trim(),
      reason: String(reason).trim(),
      escalatedAt: new Date()
    };

incident.escalationHistory.push(escalation);
incident.severity = level;

await incident.save();

    let n8nNotification = 'NOT_SENT';

    try {
      await sendEscalationToN8n(
        incident.toObject(),
        escalation
      );

      n8nNotification = 'SENT';
    } catch (error) {
      console.error('n8n escalation notification failed:', error.message);
      n8nNotification = 'FAILED';
    }

    return res.status(200).json({
      success: true,
      message: 'Incident escalated successfully',
      n8nNotification,
      data: incident
    });
  } catch (error) {
    next(error);
  }
};

const resolveIncident = async (req, res, next) => {
  try {
    const body = req.body || {};

    const resolvedBy = body.resolvedBy;
    const resolutionSummary = body.resolutionSummary;

    if (!resolvedBy || !String(resolvedBy).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Resolved by is required'
      });
    }

    if (!resolutionSummary || String(resolutionSummary).trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Resolution summary must contain at least 10 characters'
      });
    }

    if (String(resolutionSummary).trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Resolution summary cannot exceed 1000 characters'
      });
    }

    const incident = await findIncident(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      });
    }

    if (incident.status === 'RESOLVED') {
      return res.status(400).json({
        success: false,
        message: 'Incident is already resolved'
      });
    }

    const resolvedAt = new Date();

    const resolutionTimeMinutes = Math.max(
      0,
      Math.round(
        (resolvedAt.getTime() - incident.createdAt.getTime()) / 60000
      )
    );

    incident.status = 'RESOLVED';
    incident.resolvedAt = resolvedAt;
    incident.resolvedBy = String(resolvedBy).trim();
    incident.resolutionSummary = String(resolutionSummary).trim();
    incident.resolutionTimeMinutes = resolutionTimeMinutes;

    await incident.save();

    let n8nNotification = 'NOT_SENT';

    try {
      await sendResolutionToN8n(incident.toObject());
      n8nNotification = 'SENT';
    } catch (error) {
      console.error('n8n resolution notification failed:', error.message);
      n8nNotification = 'FAILED';
    }

    return res.status(200).json({
      success: true,
      message: 'Incident resolved successfully',
      n8nNotification,
      data: incident
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncidentStatus,
  escalateIncident,
  resolveIncident
};
