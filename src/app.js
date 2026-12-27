const express = require('express');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const methodNotAllowed = require('./middleware/methodNotAllowed');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const eventsController = require('./controllers/events.controller');
const eventsRouter = require('./routes/events.routes');

const app = express();

// Middleware order: request ID -> logger -> JSON parser -> routes -> 404 -> error handler
app.use(requestId);
app.use(logger);
app.use(express.json());

app
  .route('/')
  .get(eventsController.getInfo)
  .all(methodNotAllowed('GET'));

app.use('/api/events', eventsRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
