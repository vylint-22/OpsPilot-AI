
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');

const { connectDB } = require('./config/db.config');
const corsMiddleware = require('./config/cors.config');
const incidentRoutes = require('./routes/incident.routes');
const reportRoutes = require('./routes/report.routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(corsMiddleware);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'OpsPilot Backend',
    database:
      mongoose.connection.readyState === 1
        ? 'CONNECTED'
        : 'DISCONNECTED',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/incidents', incidentRoutes);
app.use('/api/reports', reportRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found'
  });
});

app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`OpsPilot API running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;
