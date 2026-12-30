# Отчёт по лабораторной работе №18-19 — Счета и платежи — MySQL без ORM

**Выполнили:** Слепцов Павел Леонидович и Хилько Иван<br>
**Группа:** 41 ИБ<br>
**Вариант:** 16

## Цель работы

Разработать HTTP-сервер для работы со счетами и платежами. Реализовать CRUD и транзакционную оплату счёта через пул mysql2 без ORM.

## Индивидуальное задание

Вариант 16: «Счета и платежи», таблица invoices. Требуются GET всех, GET по ID, POST, PUT, DELETE. Транзакционная операция — оплата: смена статуса invoice и создание payment.


## Выполнение

Созданы база node_lab20 и таблицы invoices, payments. Файл db.js создаёт пул mysql2/promise, server.js реализует сервер на встроенном модуле http без Express и ORM. Файл validation.js проверяет ID, имя получателя и сумму.

Счёт содержит customer, amount, status и дату создания. Статус pending означает неоплаченный счёт, paid — оплаченный. Платёж связан со счётом внешним ключом. UNIQUE на payments.invoice_id не допускает два платежа одного счёта. Суммы хранятся в DECIMAL(10,2).

| Метод и адрес | Назначение |
| --- | --- |
| GET /invoices | Все счета |
| GET /invoices/:id | Один счёт |
| POST /invoices | Создание |
| PUT /invoices/:id | Изменение неоплаченного счёта |
| DELETE /invoices/:id | Удаление неоплаченного счёта |
| POST /invoices/:id/pay | Транзакционная оплата |

Для записи используется JSON с customer и amount. Статус вручную не передаётся: новый счёт получает pending, оплата меняет его на paid.

## Заполнение таблиц

Созданы отдельные файлы schema.sql для структуры и sample-data.sql для учебных записей. В таблицах invoices и payments заполнено по пять строк. Каждый платёж связан со счётом; сумма платежа совпадает с суммой счёта, статус счёта — paid.

| Получатель учебного счёта | Сумма | Статус |
| --- | --- | --- |
| Слепцов Павел — учебный счёт 1 | 1250.00 | paid |
| Хилько Иван — учебный счёт 2 | 1800.00 | paid |
| Учебный клиент 3 — счёт 3 | 2400.00 | paid |
| Учебный клиент 4 — счёт 4 | 3500.00 | paid |
| Учебный клиент 5 — счёт 5 | 990.00 | paid |

Повторное заполнение проверено: осталось пять счетов и пять платежей, дубликаты не добавились. Проверка связей, сумм и статусов не обнаружила несогласованных строк. Для демонстрации оплаты создаётся отдельный новый счёт со статусом pending.

На новом компьютере в Workbench выполнить schema.sql, затем sample-data.sql. На текущем компьютере база уже заполнена. ID не обязаны начинаться с 1: для запросов используется ID, возвращённый сервером.

## Транзакция

Соединение получено через pool.getConnection(). После beginTransaction() счёт читается через SELECT ... FOR UPDATE. Блокировка защищает от двух одновременных оплат. Затем обновляется статус и создаётся платёж на полную сумму счёта. При успехе вызывается commit(), при ошибке — rollback(). В finally выполняется release().

## Результаты проверки

Проверены все шесть маршрутов. Создание возвращает 201, успешные чтение, изменение, удаление и оплата — 200. Неверные данные дают 400, отсутствующий счёт — 404, повторная оплата — 409. Оплаченный счёт нельзя изменить или удалить.

Проверен отказ создания платежа после изменения статуса: с помощью временного проверочного триггера намеренно вызвана ошибка INSERT. Ответ — 500, статус остался pending, платежей не добавилось. После проверки триггер и временные записи удалены. При двух одновременных оплатах проверены один успех, один ответ 409 и ровно одна запись payments.

## Скриншоты для приложения к отчёту

### Запуск сервера

![Запуск сервера ЛР 18–19](01-server-start.png)

### GET списка счетов

Сервер вернул `200 OK` и пять исходных счетов из базы.

![Список счетов](02-invoices-list.png)

### GET счёта по ID

По `/invoices/25` сервер вернул одну запись со статусом `paid`.

![Получение счёта по ID](03-invoice-by-id.png)

### Создание нового счёта

База уже существует. Сервер создал новый счёт `pending` с ID `42`.

![Создание нового счёта](04-create-invoice.png)

### Изменение счёта через PUT

Для счёта `42` сумма изменена на `1500.00`; статус остался `pending`.

![Изменение суммы счёта](05-update-invoice.png)

### Состояние до оплаты в Workbench

Счёт `42` ожидает оплату; связанной записи в `payments` ещё нет.

![Счёт до транзакции](06-before-payment-workbench.png)

### Ответ транзакционной оплаты

Счёт `42` отмечен оплаченным, платёж `22` создан на `1500.00`.

![Ответ сервера после оплаты](07-payment-response.png)

### Состояние после оплаты в Workbench

Статус счёта `42` — `paid`; в `payments` появился платёж `22` на ту же сумму.

![Счёт и платёж после транзакции](08-after-payment-workbench.png)

### Повторная оплата

Повторный запрос оплаты вернул `409 Conflict`; второй платёж не создан.

![Повторная оплата отклонена](09-repeat-payment.png)

### Удаление тестового счёта

Временный счёт `43` создан как `pending` и удалён с ответом `200 OK`.

![Удаление тестового счёта](10-delete-invoice.png)

### Проверка ошибок

После удаления счёт `43` не найден (`404`); неверный ID даёт `400`, неизвестный адрес — `404`.

![Проверка ответов 400 и 404](11-error-responses.png)



## Вывод

Разработан сервер для счетов и платежей без ORM. Оплата выполняется атомарно: смена статуса и платёж сохраняются вместе либо отменяются вместе. Реализованы проверки входных данных и защита от повторной оплаты.


## Как запустить и проверить

Обе лабораторные используют одну базу node_lab20 и запускаются по очереди. В Workbench выполнить nodejs/lab18-19/schema.sql, если таблицы ещё не созданы. Локальные .env уже настроены; пароли в отчёт не включаются.

В первом окне PowerShell:
```powershell
cd "D:\Pavel\Колледж\web-labs_Pavel\nodejs\lab18-19"
npm install
npm start
```

Во втором окне создать счёт и получить его ID:
```powershell
$invoice = ('{"customer":"Pavel Sleptsov and Ivan Khilko","amount":"1250.00"}' | curl.exe -sS -X POST "http://localhost:3000/invoices" -H "Content-Type: application/json" --data-binary '@-') | ConvertFrom-Json
$id = $invoice.id
$invoice | ConvertTo-Json
curl.exe -i "http://localhost:3000/invoices"
curl.exe -i "http://localhost:3000/invoices/$id"
'{"customer":"Pavel Sleptsov and Ivan Khilko","amount":"1500.00"}' | curl.exe -i -X PUT "http://localhost:3000/invoices/$id" -H "Content-Type: application/json" --data-binary '@-'
```

До оплаты выполнить в Workbench и сохранить снимок результата:
```sql
USE node_lab20;
SELECT * FROM invoices ORDER BY id;
SELECT * FROM payments ORDER BY id;
```
Новый счёт имеет pending, платежа по его ID нет.

Оплата и проверка повторной оплаты:
```powershell
curl.exe -i -X POST "http://localhost:3000/invoices/$id/pay"
curl.exe -i -X POST "http://localhost:3000/invoices/$id/pay"
```
Первая оплата даёт 200, повторная — 409. Повторить оба SELECT в Workbench: счёт paid, платёж один. Сделать снимок состояния после транзакции.

Удаление и ошибка отсутствующего счёта:
```powershell
$temporary = ('{"customer":"Delete example","amount":"10.00"}' | curl.exe -sS -X POST "http://localhost:3000/invoices" -H "Content-Type: application/json" --data-binary '@-') | ConvertFrom-Json
curl.exe -i -X DELETE "http://localhost:3000/invoices/$($temporary.id)"
curl.exe -i "http://localhost:3000/invoices/$($temporary.id)"
curl.exe -i -X POST "http://localhost:3000/invoices/$($temporary.id)/pay"
```
Удаление даёт 200, чтение и оплата удалённого счёта — 404. Нового платежа не появляется. Оплата отсутствующего счёта завершается откатом транзакции. Для остановки сервера нажать Ctrl+C.

Подробные инструкции, запуск MySQL после перезагрузки и дополнительные примеры ошибок находятся в README проекта.

## Приложение. Исходные файлы

### package.json

```json
{
  "name": "invoices-lab18-19",
  "version": "1.0.0",
  "private": true,
  "main": "server.js",
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "dotenv": "^16.4.7",
    "mysql2": "^3.27.0"
  }
}
```

### schema.sql

```sql
CREATE DATABASE IF NOT EXISTS node_lab20 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE node_lab20;

CREATE TABLE IF NOT EXISTS invoices (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  customer VARCHAR(100) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  status ENUM('pending', 'paid') NOT NULL DEFAULT 'pending',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS payments (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  invoice_id INT NOT NULL UNIQUE,
  amount DECIMAL(10,2) NOT NULL,
  paid_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payment_invoice FOREIGN KEY (invoice_id)
    REFERENCES invoices(id) ON DELETE RESTRICT
) ENGINE=InnoDB;
```

### db.js

```js
require('dotenv').config({ path: __dirname + '/.env' });
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'node_lab20',
  connectionLimit: 5,
  ...(process.env.DB_PUBLIC_KEY ? {
    serverPublicKey: fs.readFileSync(path.resolve(__dirname, process.env.DB_PUBLIC_KEY), 'utf8')
  } : {})
});

module.exports = pool;
```

### validation.js

```js
function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

function readId(value) {
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value))) {
    throw httpError(400, 'ID должен быть положительным целым числом');
  }
  return Number(value);
}

function readInvoice(body) {
  const customer = body?.customer;
  const amount = body?.amount;
  if (typeof customer !== 'string' || !customer.trim() || customer.trim().length > 100) {
    throw httpError(400, 'Укажите customer: имя от 1 до 100 символов');
  }
  if (!['string', 'number'].includes(typeof amount) ||
      !/^\d{1,8}(\.\d{1,2})?$/.test(String(amount)) || Number(amount) <= 0) {
    throw httpError(400, 'amount: положительная сумма, максимум 8 цифр и 2 знака после точки');
  }
  return { customer: customer.trim(), amount: String(amount) };
}

module.exports = { httpError, readId, readInvoice };
```

### server.js

```js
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
```

### sample-data.sql

```sql
USE node_lab20;
SET NAMES utf8mb4;

START TRANSACTION;

INSERT INTO invoices (customer, amount, status)
SELECT sample.customer, sample.amount, 'paid'
FROM (
  SELECT 'Слепцов Павел — учебный счёт 1' AS customer, 1250.00 AS amount
  UNION ALL SELECT 'Хилько Иван — учебный счёт 2', 1800.00
  UNION ALL SELECT 'Учебный клиент 3 — счёт 3', 2400.00
  UNION ALL SELECT 'Учебный клиент 4 — счёт 4', 3500.00
  UNION ALL SELECT 'Учебный клиент 5 — счёт 5', 990.00
) AS sample
WHERE NOT EXISTS (
  SELECT 1 FROM invoices existing
  WHERE existing.customer = sample.customer AND existing.amount = sample.amount
);

INSERT INTO payments (invoice_id, amount)
SELECT invoice.id, invoice.amount
FROM invoices invoice
WHERE invoice.status = 'paid'
  AND (
    (invoice.customer = 'Слепцов Павел — учебный счёт 1' AND invoice.amount = 1250.00)
    OR (invoice.customer = 'Хилько Иван — учебный счёт 2' AND invoice.amount = 1800.00)
    OR (invoice.customer = 'Учебный клиент 3 — счёт 3' AND invoice.amount = 2400.00)
    OR (invoice.customer = 'Учебный клиент 4 — счёт 4' AND invoice.amount = 3500.00)
    OR (invoice.customer = 'Учебный клиент 5 — счёт 5' AND invoice.amount = 990.00)
  )
  AND NOT EXISTS (
    SELECT 1 FROM payments existing WHERE existing.invoice_id = invoice.id
  );

COMMIT;

SELECT * FROM invoices ORDER BY id;
SELECT * FROM payments ORDER BY id;
```
