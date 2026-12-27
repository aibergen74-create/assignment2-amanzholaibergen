const eventsModel = require('../models/events.model');

function sendNotFound(res) {
  return res.status(404).json({
    error: {
      status: 404,
      message: 'Event not found'
    }
  });
}

function getInfo(req, res) {
  res.status(200).json({
    data: {
      fullName: 'Aibergen Amanzhol',
      group: 'SE-2538',
      studentIdLastDigit: 5,
      variant: 5,
      resource: 'Events',
      endpoints: [
        'GET /',
        'GET /api/events',
        'GET /api/events?city=<value>',
        'GET /api/events/:id',
        'POST /api/events',
        'PUT /api/events/:id',
        'PATCH /api/events/:id',
        'DELETE /api/events/:id'
      ]
    }
  });
}

async function listEvents(req, res) {
  const events = await eventsModel.findAll(req.query.city);
  res.status(200).json({
    count: events.length,
    data: events
  });
}

async function getEventById(req, res) {
  const event = await eventsModel.findById(req.params.id);
  if (!event) {
    return sendNotFound(res);
  }
  res.status(200).json({ data: event });
}

async function createEvent(req, res) {
  const created = await eventsModel.create(req.body);
  res
    .status(201)
    .set('Location', `/api/events/${created.id}`)
    .json({ data: created });
}

async function replaceEvent(req, res) {
  const updated = await eventsModel.replace(req.params.id, req.body);
  if (!updated) {
    return sendNotFound(res);
  }
  res.status(200).json({ data: updated });
}

async function updateEvent(req, res) {
  const updated = await eventsModel.update(req.params.id, req.body);
  if (!updated) {
    return sendNotFound(res);
  }
  res.status(200).json({ data: updated });
}

async function deleteEvent(req, res) {
  const deleted = await eventsModel.remove(req.params.id);
  if (!deleted) {
    return sendNotFound(res);
  }
  res.status(204).end();
}

module.exports = {
  getInfo,
  listEvents,
  getEventById,
  createEvent,
  replaceEvent,
  updateEvent,
  deleteEvent
};
