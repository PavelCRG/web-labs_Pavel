const express = require('express');

const app = express();
const PORT = 3000;

function isValidEmail(email) {
  // Учебная проверка обычного формата email, без проверки всех правил стандарта.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on('finish', () => {
    console.log('[Express] ' + req.method + ' ' + req.originalUrl + ' ' + res.statusCode + ' ' + (Date.now() - startedAt) + 'ms');
  });
  next();
});

app.use(express.json());

app.get('/validate-email', (req, res) => {
  const email = req.query.email;
  if (typeof email !== 'string' || email.length === 0) {
    return res.status(400).json({ error: 'Укажите email в параметре email' });
  }
  res.json({ email, valid: isValidEmail(email) });
});

app.post('/validate-email', (req, res) => {
  const email = req.body?.email;
  if (typeof email !== 'string' || email.length === 0) {
    return res.status(400).json({ error: 'Укажите email строкой в JSON-поле email' });
  }
  res.json({ email, valid: isValidEmail(email) });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not Found', path: req.originalUrl });
});

app.listen(PORT, 'localhost', () => {
  console.log('Express server running at http://localhost:' + PORT);
});
