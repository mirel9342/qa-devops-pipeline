const { randomUUID } = require('node:crypto');
const { test, expect } = require('playwright/test');

async function createTask(request, overrides = {}) {
  const response = await request.post('/api/tasks', {
    data: {
      title: `Task ${randomUUID()}`,
      description: 'A task created by an API test.',
      ...overrides,
    },
  });

  expect(response.status()).toBe(201);
  return (await response.json()).data;
}

test('reports that the API is healthy', async ({ request }) => {
  const response = await request.get('/health');

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ status: 'ok' });
});

test('creates a task and applies the default status', async ({ request }) => {
  const response = await request.post('/api/tasks', {
    data: {
      title: 'Prepare release',
      description: 'Review the release checklist.',
    },
  });

  expect(response.status()).toBe(201);
  expect((await response.json()).data).toMatchObject({
    title: 'Prepare release',
    description: 'Review the release checklist.',
    status: 'pending',
  });
});

test('lists tasks', async ({ request }) => {
  const task = await createTask(request);
  const response = await request.get('/api/tasks');

  expect(response.status()).toBe(200);
  expect((await response.json()).data).toEqual(expect.arrayContaining([
    expect.objectContaining({ id: task.id }),
  ]));
});

test('gets a task by ID', async ({ request }) => {
  const task = await createTask(request);
  const response = await request.get(`/api/tasks/${task.id}`);

  expect(response.status()).toBe(200);
  expect((await response.json()).data).toEqual(task);
});

test('updates task fields', async ({ request }) => {
  const task = await createTask(request);
  const response = await request.patch(`/api/tasks/${task.id}`, {
    data: {
      title: 'Updated task',
      status: 'in_progress',
    },
  });

  expect(response.status()).toBe(200);
  expect((await response.json()).data).toMatchObject({
    id: task.id,
    title: 'Updated task',
    description: task.description,
    status: 'in_progress',
  });
});

test('deletes a task', async ({ request }) => {
  const task = await createTask(request);
  const response = await request.delete(`/api/tasks/${task.id}`);

  expect(response.status()).toBe(204);
  expect((await request.get(`/api/tasks/${task.id}`)).status()).toBe(404);
});

test('rejects missing required fields', async ({ request }) => {
  const response = await request.post('/api/tasks', {
    data: { title: 'Missing description' },
  });

  expect(response.status()).toBe(400);
  expect((await response.json()).error.message).toMatch(/required/i);
});

test('rejects invalid task field values', async ({ request }) => {
  const response = await request.post('/api/tasks', {
    data: {
      title: 'Invalid status',
      description: 'The status must be supported.',
      status: 'blocked',
    },
  });

  expect(response.status()).toBe(400);
  expect((await response.json()).error.message).toMatch(/status/i);
});

test('returns 404 for an unknown task ID', async ({ request }) => {
  const response = await request.get('/api/tasks/does-not-exist');

  expect(response.status()).toBe(404);
  expect((await response.json()).error.message).toBe('Task not found.');
});

test('rejects empty partial updates', async ({ request }) => {
  const task = await createTask(request);
  const response = await request.patch(`/api/tasks/${task.id}`, { data: {} });

  expect(response.status()).toBe(400);
  expect((await response.json()).error.message).toMatch(/at least one/i);
});
