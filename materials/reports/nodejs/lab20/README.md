# Отчёт по лабораторной работе №20 — Счета и платежи — Sequelize

**Выполнили:** Слепцов Павел Леонидович и Хилько Иван<br>
**Группа:** 41 ИБ<br>
**Вариант:** 16

## Цель работы

Перевести ЛР 18–19 на Sequelize, сохранив маршруты, таблицы и транзакционную логику варианта 16.

## Выполнение

Используются Express, Sequelize и mysql2. Файл sequelize.js содержит подключение, models.js — модели Invoice и Payment, server.js — сервер. Сохранены все шесть маршрутов ЛР 18–19. Обе программы работают с общей базой node_lab20 и таблицами invoices и payments.

## Заполнение общей базы

В invoices и payments подготовлено по пять связанных записей. Используются те же данные, что и в ЛР 18–19: повторно создавать базу для ORM не требуется. Суммы платежей совпадают со счетами, статусы учебных счетов — paid.

Структура базы находится в nodejs/lab18-19/schema.sql, заполнение — в nodejs/lab18-19/sample-data.sql. При установке на новом компьютере файлы выполняются в этом порядке. Для показа транзакции создаётся новый неоплаченный счёт, после оплаты появляются статус paid и связанный payment.

Проверены пять счетов, пять платежей и отсутствие несогласованных сумм и статусов. Повторный запуск заполнения не изменил число строк.

## Соответствие методов SQL

| Sequelize | Назначение SQL |
| --- | --- |
| Invoice.findAll() | SELECT всех счетов |
| Invoice.findByPk(id) | SELECT по первичному ключу |
| Invoice.create() | INSERT |
| Invoice.update() | UPDATE |
| Invoice.destroy() | DELETE |
| Payment.create() | INSERT платежа |
| sequelize.transaction() | START TRANSACTION, COMMIT или ROLLBACK |

Включено логирование SQL. При запуске sync создаёт отсутствующие таблицы без удаления и принудительного изменения существующих.

## Оплата

Используется управляемая транзакция sequelize.transaction(). Счёт читается с блокировкой lock: transaction.LOCK.UPDATE. Обновление счёта и создание платежа получают один transaction. При успешном выполнении Sequelize фиксирует изменения, при исключении отменяет их.

## Результаты проверки

Проверены CRUD, ошибки входных данных, отсутствующий ID, оплата и повторная оплата. Счёт из ЛР 18–19 прочитан через ЛР 20 в той же базе.

Проверен сбой создания платежа после смены статуса: при ошибке транзакция вернула статус pending и не создала payment. Для проверки использован временный триггер, удалённый после проверки. Две одновременные оплаты создают ровно один платёж.

## Сравнение объёма кода

Ниже приведено фактическое количество непустых и пустых строк исходных файлов. Конфигурация и описание моделей считаются отдельно от сервера, поскольку в SQL-версии структура таблиц находится в schema.sql.

| Файл | Строк |
| --- | --- |
| lab18-19/db.js | 18 |
| lab18-19/schema.sql | 19 |
| lab18-19/server.js | 109 |
| lab20/sequelize.js | 22 |
| lab20/models.js | 25 |
| lab20/server.js | 90 |


Переход на ORM убирает SQL из обработчиков, но требует описания моделей. Ручные commit, rollback и release заменены управляемой транзакцией.

## Скриншоты

### Запуск Sequelize-сервера

![Запуск сервера ЛР 20](01-server-start.png)

### GET списка счетов

Sequelize прочитал счета из общей базы node_lab20.

![Список счетов через Sequelize](02-invoices-list.png)

### GET счёта по ID

Счёт `42`, созданный в ЛР 18–19, прочитан через Sequelize.

![Получение счёта по ID через Sequelize](03-invoice-by-id.png)

### Создание нового счёта через Sequelize

Создан счёт `46` со статусом `pending` и суммой `1750.00`.

![Создание счёта через Sequelize](04-create-invoice.png)

### Изменение счёта через Sequelize

Для счёта `46` сумма изменена на `2000.00`; статус остался `pending`.

![Изменение счёта через Sequelize](05-update-invoice.png)

### Состояние до оплаты в Workbench

Счёт `46` ожидает оплату; связанной записи в `payments` ещё нет.

![Счёт до транзакции Sequelize](06-before-payment-workbench.png)

### Ответ транзакционной оплаты

Счёт `46` стал `paid`, платёж `24` создан на `2000.00`.

![Ответ сервера после оплаты через Sequelize](07-payment-response.png)

### Состояние после оплаты в Workbench

Счёт `46` имеет статус `paid`; в `payments` появился платёж `24` на `2000.00`.

![Счёт и платёж после транзакции Sequelize](08-after-payment-workbench.png)

### Повторная оплата

Повторный запрос оплаты вернул `409 Conflict`; второго платежа нет.

![Повторная оплата через Sequelize](09-repeat-payment.png)

### Удаление тестового счёта

Тестовый счёт `47` создан как `pending` и удалён с ответом `200 OK`.

![Удаление счёта через Sequelize](10-delete-invoice.png)

### Проверка ошибок

Ожидаются ответы `404` для удалённого и неизвестного адресов, `400` для неверного ID и некорректных данных.

![Удалённый счёт и неверный ID](11-missing-and-invalid-id.png)

![Неправильные данные и неизвестный адрес](12-invalid-data-and-unknown.png)



Ниже приведены снимки запуска, всех маршрутов, проверок ошибок и состояния таблиц Workbench до и после оплаты. В тесте ошибки транзакция вернула pending и не создала платёж. Пароль на снимках не отображается.

## Вывод

Маршруты ЛР 18–19 переведены на Sequelize. Сохранены таблицы, общая база и атомарная оплата. SQL-запросы выполняются методами моделей, завершение транзакции управляется Sequelize.


## Как запустить и проверить

Обе лабораторные используют одну базу node_lab20 и запускаются по очереди. В Workbench выполнить nodejs/lab18-19/schema.sql, если таблицы ещё не созданы. Локальные .env уже настроены; пароли в отчёт не включаются.

В первом окне PowerShell:
```powershell
cd "D:\Pavel\Колледж\web-labs_Pavel\nodejs\lab20"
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
  "name": "invoices-lab20",
  "version": "1.0.0",
  "private": true,
  "main": "server.js",
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "dotenv": "^16.4.7",
    "express": "^5.3.0",
    "mysql2": "^3.27.0",
    "sequelize": "^6.37.8"
  }
}
```

### sequelize.js

```js
require('dotenv').config({ path: __dirname + '/.env' });

const { Sequelize } = require('sequelize');
const fs = require('fs');
const path = require('path');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'node_lab20',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    dialect: 'mysql',
    dialectOptions: process.env.DB_PUBLIC_KEY ? {
      serverPublicKey: fs.readFileSync(path.resolve(__dirname, process.env.DB_PUBLIC_KEY), 'utf8')
    } : {},
    logging: (sql) => console.log('[SQL]', sql)
  }
);

module.exports = sequelize;
```

### models.js

```js
const { DataTypes } = require('sequelize');
const sequelize = require('./sequelize');

const Invoice = sequelize.define('Invoice', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  customer: { type: DataTypes.STRING(100), allowNull: false },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  status: { type: DataTypes.ENUM('pending', 'paid'), allowNull: false, defaultValue: 'pending' },
  created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, { tableName: 'invoices', timestamps: false });

const Payment = sequelize.define('Payment', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  invoice_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    references: { model: Invoice, key: 'id' },
    onDelete: 'RESTRICT'
  },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  paid_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, { tableName: 'payments', timestamps: false });

module.exports = { Invoice, Payment };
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
```
