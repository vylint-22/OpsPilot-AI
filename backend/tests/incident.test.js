
jest.mock('../models/incident.model', () => ({
  find: jest.fn(),
  create: jest.fn(),
  findById: jest.fn()
}));

jest.mock('../services/n8n.service', () => ({
  sendIncidentToN8n: jest.fn().mockResolvedValue({ success: true })
}));

jest.mock('../services/deduplication.service', () => ({
  findDuplicateIncident: jest.fn().mockResolvedValue(null)
}));

const request = require('supertest');
const Incident = require('../models/incident.model');

const {
  findDuplicateIncident
} = require('../services/deduplication.service');

const app = require('../index');

describe('Incident API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    findDuplicateIncident.mockResolvedValue(null);
  });

  // Test 1: Get all incidents
  it('should return all incidents successfully', async () => {
    Incident.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([])
    });

    const response = await request(app).get('/api/incidents');

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  // Test 2: Reject invalid incident data
  it('should reject an incident with missing required fields', async () => {
    const response = await request(app)
      .post('/api/incidents')
      .send({
        serviceName: '',
        environment: 'production'
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Incident validation failed');
  });

  // Test 3: Create a valid incident
  it('should create a new incident successfully', async () => {
    const mockIncident = {
      _id: 'test123',
      incidentId: 'INC-TEST-001',
      serviceName: 'payment-service',
      environment: 'production',
      errorRate: 35,
      threshold: 10,
      message: 'Payment failures increasing',
      timestamp: new Date('2026-12-18T05:45:00Z'),
      severity: 'CRITICAL',
      status: 'OPEN',
      assignedTeam: 'Payments Team'
    };

    Incident.create.mockResolvedValue({
      ...mockIncident,
      toObject: () => mockIncident
    });

    const response = await request(app)
      .post('/api/incidents')
      .send({
        serviceName: 'payment-service',
        environment: 'production',
        errorRate: 35,
        threshold: 10,
        message: 'Payment failures increasing',
        timestamp: '2026-12-18T05:45:00Z',
        severity: 'CRITICAL',
        assignedTeam: 'Payments Team'
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.serviceName).toBe('payment-service');
    expect(Incident.create).toHaveBeenCalledTimes(1);
  });

  // Test 4: Detect duplicate incident
  it('should return an existing incident when a duplicate alert is received', async () => {
    const existingIncident = {
      _id: 'duplicate123',
      incidentId: 'INC-EXISTING-001',
      serviceName: 'payment-service',
      environment: 'production',
      severity: 'CRITICAL',
      status: 'OPEN'
    };

    findDuplicateIncident.mockResolvedValue(existingIncident);

    const response = await request(app)
      .post('/api/incidents')
      .send({
        serviceName: 'payment-service',
        environment: 'production',
        errorRate: 35,
        threshold: 10,
        message: 'Payment failures increasing',
        timestamp: '2026-12-18T05:45:00Z',
        severity: 'CRITICAL',
        assignedTeam: 'Payments Team'
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.duplicate).toBe(true);
    expect(response.body.data.incidentId).toBe('INC-EXISTING-001');
    expect(Incident.create).not.toHaveBeenCalled();
  });

  // Test 5: Resolve an incident
  it('should resolve an existing incident successfully', async () => {
    const mockIncident = {
      _id: 'test123',
      incidentId: 'INC-TEST-001',
      status: 'IN_PROGRESS',
      createdAt: new Date('2026-12-18T06:00:00Z'),
      save: jest.fn().mockImplementation(function () {
        return Promise.resolve(this);
      })
    };

    Incident.findById.mockResolvedValue(mockIncident);

    const response = await request(app)
      .patch('/api/incidents/test123/resolve')
      .send({
        resolvedBy: 'OpsPilot Admin',
        resolutionSummary: 'Payment service restored after fixing database connection failures'
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe('RESOLVED');
    expect(response.body.data.resolvedBy).toBe('OpsPilot Admin');
    expect(mockIncident.save).toHaveBeenCalledTimes(1);
  });

  // Test 6: Successfully escalate an incident
  it('should escalate an incident successfully', async () => {
    const mockIncident = {
      _id: 'test123',
      status: 'OPEN',
      escalationHistory: [],
      save: jest.fn().mockImplementation(function () {
        return Promise.resolve(this);
      })
    };

    Incident.findById.mockResolvedValue(mockIncident);

    const response = await request(app)
      .post('/api/incidents/test123/escalate')
      .send({
        level: 'HIGH',
        escalatedBy: 'OpsPilot Admin',
        reason: 'Incident requires higher priority attention'
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.escalationHistory).toHaveLength(1);
    expect(response.body.data.escalationHistory[0].level).toBe('HIGH');
    expect(mockIncident.save).toHaveBeenCalledTimes(1);
  });

  // Test 7: Reject same or lower escalation level
  it('should reject an escalation to the same or lower level', async () => {
    const mockIncident = {
      _id: 'test123',
      status: 'OPEN',
      escalationHistory: [{ level: 'HIGH' }],
      save: jest.fn()
    };

    Incident.findById.mockResolvedValue(mockIncident);

    const response = await request(app)
      .post('/api/incidents/test123/escalate')
      .send({
        level: 'HIGH',
        escalatedBy: 'OpsPilot Admin',
        reason: 'Trying to repeat the same escalation'
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(mockIncident.save).not.toHaveBeenCalled();
  });

  // Test 8: Reject escalation of resolved incident
  it('should reject escalation of a resolved incident', async () => {
    const mockIncident = {
      _id: 'test123',
      status: 'RESOLVED',
      escalationHistory: [],
      save: jest.fn()
    };

    Incident.findById.mockResolvedValue(mockIncident);

    const response = await request(app)
      .post('/api/incidents/test123/escalate')
      .send({
        level: 'HIGH',
        escalatedBy: 'OpsPilot Admin',
        reason: 'Trying to escalate a resolved incident'
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(mockIncident.save).not.toHaveBeenCalled();
  });

  // Test 9: Update incident status successfully
  it('should update incident status successfully', async () => {
    const mockIncident = {
      _id: 'test123',
      status: 'OPEN',
      save: jest.fn().mockImplementation(function () {
        return Promise.resolve(this);
      })
    };

    Incident.findById.mockResolvedValue(mockIncident);

    const response = await request(app)
      .patch('/api/incidents/test123/status')
      .send({ status: 'IN_PROGRESS' });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe('IN_PROGRESS');
    expect(mockIncident.save).toHaveBeenCalledTimes(1);
  });

  // Test 10: Reject update of resolved incident
  it('should reject status updates for resolved incidents', async () => {
    const mockIncident = {
      _id: 'test123',
      status: 'RESOLVED',
      save: jest.fn()
    };

    Incident.findById.mockResolvedValue(mockIncident);

    const response = await request(app)
      .patch('/api/incidents/test123/status')
      .send({ status: 'IN_PROGRESS' });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      'Resolved incidents cannot be updated'
    );
    expect(mockIncident.save).not.toHaveBeenCalled();
  });

  // Test 11: Reject invalid MongoDB incident ID
  it('should reject an invalid MongoDB incident ID', async () => {
    const response = await request(app)
      .get('/api/incidents/invalid-id');

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Invalid incident ID format');
    expect(Incident.findById).not.toHaveBeenCalled();
  });

  // Test 12: Return 404 when an incident does not exist
  it('should return 404 when an incident does not exist', async () => {
    Incident.findById.mockResolvedValue(null);

    const response = await request(app)
      .get('/api/incidents/507f1f77bcf86cd799439011');

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Incident not found');
  });

  // Test 13: Prevent resolving incidents through status update
  it('should reject RESOLVED status through the status update endpoint', async () => {
    const response = await request(app)
      .patch('/api/incidents/test123/status')
      .send({ status: 'RESOLVED' });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      'Invalid incident status. Use the resolve endpoint to resolve an incident.'
    );

    expect(Incident.findById).not.toHaveBeenCalled();
  });
});
