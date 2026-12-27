const allowedFields = new Set(['title', 'description', 'status']);
const validStatuses = new Set(['pending', 'in_progress', 'completed']);

function validateTaskPayload(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be a JSON object.';
  }

  const fields = Object.keys(body);
  const unknownFields = fields.filter((field) => !allowedFields.has(field));

  if (unknownFields.length > 0) {
    return `Unknown field(s): ${unknownFields.join(', ')}.`;
  }

  if (partial && fields.length === 0) {
    return 'At least one task field must be provided.';
  }

  if (!partial && (!Object.hasOwn(body, 'title') || !Object.hasOwn(body, 'description'))) {
    return 'Title and description are required.';
  }

  if (Object.hasOwn(body, 'title')
    && (typeof body.title !== 'string' || body.title.trim().length === 0)) {
    return 'Title must be a non-empty string.';
  }

  if (Object.hasOwn(body, 'description') && typeof body.description !== 'string') {
    return 'Description must be a string.';
  }

  if (Object.hasOwn(body, 'status')
    && (typeof body.status !== 'string' || !validStatuses.has(body.status))) {
    return 'Status must be pending, in_progress, or completed.';
  }

  return null;
}

module.exports = { validateTaskPayload };
