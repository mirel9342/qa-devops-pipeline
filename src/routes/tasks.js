const express = require('express');
const taskStore = require('../services/taskStore');
const { validateTaskPayload } = require('../validators/task');

const router = express.Router();

router.post('/', (req, res) => {
  const validationError = validateTaskPayload(req.body);

  if (validationError) {
    return res.status(400).json({ error: { message: validationError } });
  }

  const task = taskStore.create(req.body);
  return res.status(201).json({ data: task });
});

router.get('/', (req, res) => {
  return res.status(200).json({ data: taskStore.list() });
});

router.get('/:id', (req, res) => {
  const task = taskStore.findById(req.params.id);

  if (!task) {
    return res.status(404).json({ error: { message: 'Task not found.' } });
  }

  return res.status(200).json({ data: task });
});

router.patch('/:id', (req, res) => {
  const task = taskStore.findById(req.params.id);

  if (!task) {
    return res.status(404).json({ error: { message: 'Task not found.' } });
  }

  const validationError = validateTaskPayload(req.body, { partial: true });

  if (validationError) {
    return res.status(400).json({ error: { message: validationError } });
  }

  return res.status(200).json({ data: taskStore.update(req.params.id, req.body) });
});

router.delete('/:id', (req, res) => {
  const deleted = taskStore.remove(req.params.id);

  if (!deleted) {
    return res.status(404).json({ error: { message: 'Task not found.' } });
  }

  return res.status(204).send();
});

module.exports = router;
