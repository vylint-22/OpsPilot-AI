
const Incident = require('../models/incident.model');

const DUPLICATE_WINDOW_MINUTES = 15;

/**
 * Find an existing open incident for the same service
 * and environment within the duplicate time window.
 */
const findDuplicateIncident = async ({
  serviceName,
  environment,
  timestamp
}) => {
  const alertTime = new Date(timestamp);

  if (Number.isNaN(alertTime.getTime())) {
    throw new Error('Invalid incident timestamp');
  }

  const windowStart = new Date(
    alertTime.getTime() - DUPLICATE_WINDOW_MINUTES * 60 * 1000
  );

  const windowEnd = new Date(
    alertTime.getTime() + DUPLICATE_WINDOW_MINUTES * 60 * 1000
  );

  return Incident.findOne({
    serviceName,
    environment,
    status: { $in: ['OPEN', 'IN_PROGRESS'] },
    timestamp: {
      $gte: windowStart,
      $lte: windowEnd
    }
  }).sort({ createdAt: -1 });
};

module.exports = {
  findDuplicateIncident,
  DUPLICATE_WINDOW_MINUTES
};
