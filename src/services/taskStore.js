const { randomUUID } = require('node:crypto');

const tasks = new Map();

function create({ title, description, status = 'pending' }) {
  const task = {
    id: randomUUID(),
    title: title.trim(),
    description,
    status,
  };

  tasks.set(task.id, task);
  return { ...task };
}

function list() {
  return Array.from(tasks.values(), (task) => ({ ...task }));
}

function findById(id) {
  const task = tasks.get(id);
  return task ? { ...task } : undefined;
}

function update(id, changes) {
  const task = tasks.get(id);
  const updatedTask = {
    ...task,
    ...changes,
    ...(typeof changes.title === 'string' ? { title: changes.title.trim() } : {}),
  };

  tasks.set(id, updatedTask);
  return { ...updatedTask };
}

function remove(id) {
  return tasks.delete(id);
}

module.exports = {
  create,
  list,
  findById,
  update,
  remove,
};
