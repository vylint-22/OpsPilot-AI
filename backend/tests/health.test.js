jest.mock('../models/incident.model', () => ({
  find: jest.fn()
}));

const request = require('supertest');
const Incident = require('../models/incident.model');
const app = require('../index');

describe('Incident API', () => {
  it('should return all incidents', async () => {
    Incident.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([])
    });

    const response = await request(app).get('/api/incidents');

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
  });
});