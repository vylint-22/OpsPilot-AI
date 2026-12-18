const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  incidentId: {
    type: String,
    required: true,
    unique: true
  },
  serviceName: {
    type: String,
    required: true
  },
  environment: {
    type: String,
    required: true,
    enum: ['production', 'staging', 'development']
  },
  errorRate: {
    type: Number,
    min: 0,
    required: true
  },
  threshold: {
    type: Number,
    min: 0,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    required: true
  },
  severity: {
    type: String,
    required: true,
    enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']
  },
  status: {
    type: String,
    required: true,
    enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED'],
    default: 'OPEN'
  },
  assignedTeam: {
    type: String
  },
  resolvedAt: {
    type: Date
  },
  resolvedBy: {
    type: String
  },
  resolutionSummary: {
    type: String
  },
  resolutionTimeMinutes: {
    type: Number
  },
  escalationHistory: {
    type: [
      {
        escalatedAt: {
          type: Date,
          default: Date.now
        },
        level: {
          type: String,
          enum: ['OPEN', 'HIGH', 'CRITICAL'],
          default: 'OPEN'
        },
        escalatedBy: {
          type: String
        },
        reason: {
          type: String
        }
      }
    ],
    default: []
  }
}, {
  timestamps: true
});

// Index for common query patterns
incidentSchema.index({ serviceName: 1, environment: 1, severity: 1 });
incidentSchema.index({ status: 1, timestamp: 1 });
// Removed incidentId index since it's already unique

module.exports = mongoose.model('Incident', incidentSchema);