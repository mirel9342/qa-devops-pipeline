const express = require('express');
const taskRoutes = require('./routes/tasks');

const app = express();

app.use(express.json());
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});
app.use('/api/tasks', taskRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: {
      message: 'Route not found.',
    },
  });
});

app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({
      error: {
        message: 'Request body must contain valid JSON.',
      },
    });
  }

  if (error.type === 'entity.too.large') {
    return res.status(413).json({
      error: {
        message: 'Request body is too large.',
      },
    });
  }

  return res.status(500).json({
    error: {
      message: 'Internal server error.',
    },
  });
});

module.exports = app;
