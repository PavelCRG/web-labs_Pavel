const express = require('express');
const { httpError, readId, readInvoice } = require('./validation');
const sequelize = require('./sequelize');
const { Invoice, Payment } = require('./models');

const app = express();
const PORT = 3000;

app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on('finish', () => {
    console.log(req.method + ' ' + req.originalUrl + ' ' + res.statusCode + ' ' + (Date.now() - startedAt) + 'ms');
  });
  next();
});
app.use(express.json());

app.get('/invoices', async (req, res) => {
  res.json(await Invoice.findAll({ order: [['id', 'ASC']] }));
});

app.get('/invoices/:id', async (req, res) => {
  const invoice = await Invoice.findByPk(readId(req.params.id));
  if (!invoice) throw httpError(404, 'Счёт не найден');
  res.json(invoice);
});

app.post('/invoices', async (req, res) => {
  res.status(201).json(await Invoice.create(readInvoice(req.body)));
});

app.put('/invoices/:id', async (req, res) => {
  const id = readId(req.params.id);
  const data = readInvoice(req.body);
  const [updated] = await Invoice.update(data, { where: { id, status: 'pending' } });
  const invoice = await Invoice.findByPk(id);
  if (!invoice) throw httpError(404, 'Счёт не найден');
  if (!updated && invoice.status === 'paid') throw httpError(409, 'Оплаченный счёт изменять нельзя');
  res.json(invoice);
});

app.delete('/invoices/:id', async (req, res) => {
  const id = readId(req.params.id);
  const deleted = await Invoice.destroy({ where: { id, status: 'pending' } });
  if (!deleted) {
    const invoice = await Invoice.findByPk(id);
    throw httpError(invoice ? 409 : 404,
      invoice ? 'Оплаченный счёт удалять нельзя' : 'Счёт не найден');
  }
  res.json({ message: 'Счёт удалён', id });
});

app.post('/invoices/:id/pay', async (req, res) => {
  const id = readId(req.params.id);
  // Sequelize сам делает commit при успехе и rollback при ошибке.
  const result = await sequelize.transaction(async (transaction) => {
    const invoice = await Invoice.findByPk(id, {
      transaction, lock: transaction.LOCK.UPDATE
    });
    if (!invoice) throw httpError(404, 'Счёт не найден');
    if (invoice.status === 'paid') throw httpError(409, 'Счёт уже оплачен');
    invoice.status = 'paid';
    await invoice.save({ transaction });
    const payment = await Payment.create({
      invoice_id: id, amount: invoice.amount
    }, { transaction });
    return { invoice, payment };
  });
  res.json(result);
});

app.use((req, res) => {
  res.status(404).json({ error: 'Адрес не найден', path: req.originalUrl });
});
app.use((error, req, res, next) => {
  console.error(error.message);
  res.status(error.status || 500).json({
    error: error.status ? error.message : 'Ошибка сервера или базы данных'
  });
});

async function startServer() {
  await sequelize.authenticate();
  await sequelize.sync();
  app.listen(PORT, 'localhost', () => console.log('ЛР 20: http://localhost:' + PORT));
}
startServer().catch((error) => {
  console.error('Не удалось подключиться к MySQL:', error.message);
  process.exitCode = 1;
});
