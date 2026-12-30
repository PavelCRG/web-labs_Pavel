const http = require('http');
const { httpError, readId, readInvoice } = require('./validation');
const pool = require('./db');

const PORT = 3000;

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

async function readJson(req) {
  let text = '';
  for await (const chunk of req) text += chunk;
  if (!text.trim()) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw httpError(400, 'Тело запроса должно быть корректным JSON');
  }
}

async function handleRequest(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const { method } = req;
  const path = url.pathname;

  if (method === 'GET' && path === '/invoices') {
    const [invoices] = await pool.execute('SELECT * FROM invoices ORDER BY id');
    sendJson(res, 200, invoices);
    return;
  }

  const paymentMatch = path.match(/^\/invoices\/([^/]+)\/pay$/);
  if (method === 'POST' && paymentMatch) {
    const id = readId(paymentMatch[1]);
    const connection = await pool.getConnection();
    let transactionStarted = false;
    try {
      await connection.beginTransaction();
      transactionStarted = true;
      const [invoices] = await connection.execute(
        'SELECT * FROM invoices WHERE id = ? FOR UPDATE', [id]
      );
      if (!invoices.length) throw httpError(404, 'Счёт не найден');
      const invoice = invoices[0];
      if (invoice.status === 'paid') throw httpError(409, 'Счёт уже оплачен');

      await connection.execute("UPDATE invoices SET status = 'paid' WHERE id = ?", [id]);
      const [result] = await connection.execute(
        'INSERT INTO payments (invoice_id, amount) VALUES (?, ?)', [id, invoice.amount]
      );
      const [payments] = await connection.execute(
        'SELECT * FROM payments WHERE id = ?', [result.insertId]
      );
      await connection.commit();
      transactionStarted = false;
      sendJson(res, 200, { invoice: { ...invoice, status: 'paid' }, payment: payments[0] });
    } catch (error) {
      if (transactionStarted) await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
    return;
  }

  const invoiceMatch = path.match(/^\/invoices\/([^/]+)$/);
  if (method === 'GET' && invoiceMatch) {
    const id = readId(invoiceMatch[1]);
    const [invoices] = await pool.execute('SELECT * FROM invoices WHERE id = ?', [id]);
    if (!invoices.length) throw httpError(404, 'Счёт не найден');
    sendJson(res, 200, invoices[0]);
    return;
  }

  if (method === 'POST' && path === '/invoices') {
    const { customer, amount } = readInvoice(await readJson(req));
    const [result] = await pool.execute(
      'INSERT INTO invoices (customer, amount) VALUES (?, ?)', [customer, amount]
    );
    const [invoices] = await pool.execute('SELECT * FROM invoices WHERE id = ?', [result.insertId]);
    sendJson(res, 201, invoices[0]);
    return;
  }

  if (method === 'PUT' && invoiceMatch) {
    const id = readId(invoiceMatch[1]);
    const { customer, amount } = readInvoice(await readJson(req));
    const [result] = await pool.execute(
      "UPDATE invoices SET customer = ?, amount = ? WHERE id = ? AND status = 'pending'",
      [customer, amount, id]
    );
    const [invoices] = await pool.execute('SELECT * FROM invoices WHERE id = ?', [id]);
    if (!invoices.length) throw httpError(404, 'Счёт не найден');
    if (!result.affectedRows && invoices[0].status === 'paid') {
      throw httpError(409, 'Оплаченный счёт изменять нельзя');
    }
    sendJson(res, 200, invoices[0]);
    return;
  }

  if (method === 'DELETE' && invoiceMatch) {
    const id = readId(invoiceMatch[1]);
    const [result] = await pool.execute(
      "DELETE FROM invoices WHERE id = ? AND status = 'pending'", [id]
    );
    if (!result.affectedRows) {
      const [invoices] = await pool.execute('SELECT id FROM invoices WHERE id = ?', [id]);
      throw httpError(invoices.length ? 409 : 404,
        invoices.length ? 'Оплаченный счёт удалять нельзя' : 'Счёт не найден');
    }
    sendJson(res, 200, { message: 'Счёт удалён', id });
    return;
  }

  sendJson(res, 404, { error: 'Адрес не найден', path });
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((error) => {
    console.error(error);
    if (!res.headersSent) {
      sendJson(res, error.status || 500, {
        error: error.status ? error.message : 'Ошибка сервера или базы данных'
      });
    } else {
      res.end();
    }
  });
});

server.listen(PORT, 'localhost', () => {
  console.log('ЛР 18–19: http://localhost:' + PORT);
});
