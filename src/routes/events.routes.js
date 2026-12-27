const express = require('express');
const eventsController = require('../controllers/events.controller');
const eventsModel = require('../models/events.model');
const validate = require('../middleware/validate');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router();

router
  .route('/')
  .get(eventsController.listEvents)
  .post(validate(eventsModel.validate, { partial: false }), eventsController.createEvent)
  .all(methodNotAllowed('GET, POST'));

router
  .route('/:id')
  .get(eventsController.getEventById)
  .put(validate(eventsModel.validate, { partial: false }), eventsController.replaceEvent)
  .patch(validate(eventsModel.validate, { partial: true }), eventsController.updateEvent)
  .delete(eventsController.deleteEvent)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

module.exports = router;
