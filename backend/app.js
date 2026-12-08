const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(requestLogger);
app.use(express.json());
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/hubs', require('./routes/hubs'));
app.use('/api/v1/parcels', require('./routes/parcels'));
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use(errorHandler);

module.exports = app;
