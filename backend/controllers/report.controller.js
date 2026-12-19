
const Incident = require('../models/incident.model');

const getDailySummary = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);

    const incidents = await Incident.find({
      createdAt: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    }).sort({ createdAt: -1 }).lean();

    const summary = {
      totalIncidents: incidents.length,
      openIncidents: incidents.filter(i => i.status === 'OPEN').length,
      inProgressIncidents: incidents.filter(i => i.status === 'IN_PROGRESS').length,
      resolvedIncidents: incidents.filter(i => i.status === 'RESOLVED').length,
      severity: {
        critical: incidents.filter(i => i.severity === 'CRITICAL').length,
        high: incidents.filter(i => i.severity === 'HIGH').length,
        medium: incidents.filter(i => i.severity === 'MEDIUM').length,
        low: incidents.filter(i => i.severity === 'LOW').length
      },
      services: Object.entries(
        incidents.reduce((result, incident) => {
          result[incident.serviceName] = (result[incident.serviceName] || 0) + 1;
          return result;
        }, {})
      ).map(([serviceName, count]) => ({ serviceName, count })),
      averageResolutionTimeMinutes: (() => {
        const resolved = incidents.filter(
          i => i.status === 'RESOLVED' && Number.isFinite(i.resolutionTimeMinutes)
        );

        if (!resolved.length) return 0;

        return Math.round(
          resolved.reduce((total, i) => total + i.resolutionTimeMinutes, 0) / resolved.length
        );
      })()
    };

    res.status(200).json({
      success: true,
      source: 'PRODUCTION',
      generatedAt: now.toISOString(),
      period: {
        start: startOfDay.toISOString(),
        end: endOfDay.toISOString()
      },
      summary,
      incidents
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDailySummary };
