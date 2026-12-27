const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'events.json');

function hasField(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function validateStringField(body, field, isPartial, errors) {
  if (!hasField(body, field)) {
    if (!isPartial) {
      errors.push(`${field} is required`);
    }
    return;
  }

  if (typeof body[field] !== 'string' || body[field].trim().length === 0) {
    errors.push(`${field} must be a non-empty string`);
  }
}

function validate(data, { partial = false } = {}) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return ['Request body must be a JSON object'];
  }

  const errors = [];

  validateStringField(data, 'title', partial, errors);
  validateStringField(data, 'city', partial, errors);

  if (!hasField(data, 'date')) {
    if (!partial) {
      errors.push('date is required');
    }
  } else if (!isValidDate(data.date)) {
    errors.push('date must be a valid date in YYYY-MM-DD format');
  }

  if (hasField(data, 'capacity')) {
    const cap = data.capacity;
    if (typeof cap !== 'number' || !Number.isInteger(cap) || cap <= 0) {
      errors.push('capacity must be an integer greater than 0');
    }
  }

  return errors;
}

function pickEventFields(data) {
  const result = {};

  if (hasField(data, 'title')) {
    result.title = data.title.trim();
  }
  if (hasField(data, 'city')) {
    result.city = data.city.trim();
  }
  if (hasField(data, 'date')) {
    result.date = data.date;
  }
  if (hasField(data, 'capacity')) {
    result.capacity = data.capacity;
  }

  return result;
}

async function readAll() {
  try {
    const content = await fs.readFile(DATA_FILE, 'utf8');
    if (!content.trim()) {
      return [];
    }
    return JSON.parse(content);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(DATA_FILE, '[]', 'utf8');
      return [];
    }
    throw err;
  }
}

async function writeAll(events) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(events, null, 2), 'utf8');
}

async function findAll(city) {
  const events = await readAll();

  if (city === undefined || city === null) {
    return events;
  }

  const rawCity = Array.isArray(city) ? city[0] : city;
  const target = String(rawCity).trim().toLowerCase();
  return events.filter((event) => event.city.toLowerCase() === target);
}

async function findById(id) {
  const events = await readAll();
  return events.find((item) => item.id === id) || null;
}

async function create(data) {
  const events = await readAll();
  const now = new Date().toISOString();

  const newEvent = {
    id: crypto.randomUUID(),
    ...pickEventFields(data),
    createdAt: now,
    updatedAt: now
  };

  events.push(newEvent);
  await writeAll(events);
  return newEvent;
}

async function replace(id, data) {
  const events = await readAll();
  const index = events.findIndex((item) => item.id === id);

  if (index === -1) {
    return null;
  }

  const existing = events[index];
  const updatedEvent = {
    id: existing.id,
    ...pickEventFields(data),
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString()
  };

  events[index] = updatedEvent;
  await writeAll(events);
  return updatedEvent;
}

async function update(id, data) {
  const events = await readAll();
  const index = events.findIndex((item) => item.id === id);

  if (index === -1) {
    return null;
  }

  const existing = events[index];
  const updatedEvent = {
    ...existing,
    ...pickEventFields(data),
    updatedAt: new Date().toISOString()
  };

  events[index] = updatedEvent;
  await writeAll(events);
  return updatedEvent;
}

async function remove(id) {
  const events = await readAll();
  const index = events.findIndex((item) => item.id === id);

  if (index === -1) {
    return false;
  }

  events.splice(index, 1);
  await writeAll(events);
  return true;
}

module.exports = {
  validate,
  findAll,
  findById,
  create,
  replace,
  update,
  remove
};
