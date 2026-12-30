# Отчёт по лабораторной работе №15-16 — Koa.js и Express.js

**Выполнили:** Слепцов Павел Леонидович и Хилько Иван<br>
**Группа:** 41 ИБ<br>
**Вариант:** 16

## Цель работы

Реализовать одну задачу на Koa и Express, сравнить обработку запросов и передачу управления между middleware.

## Задание и выполнение

Реализован вариант 16: проверка email. Созданы два самостоятельных проекта. GET /validate-email?email= принимает адрес из URL, POST /validate-email — из JSON. Ответ содержит email и valid. Отсутствующий адрес даёт 400.

В Express маршруты задаются через app.get и app.post, ответ — через res.json. В Koa используются @koa/router и ctx.body. JSON-тело читается express.json() и koa-bodyparser.

В обоих серверах реализовано логирование метода, URL, статуса и времени обработки. Порядок: логирование, разбор JSON, маршруты. Для передачи управления используются next() в Express и await next() в Koa.

## Результаты проверки

GET и POST с правильным адресом возвращают valid: true. Неверный формат возвращает false, отсутствие адреса — 400. Проверены JSON-ответы и логи. Проверка email учебная и не охватывает все специальные формы адресов.

## Ответы на контрольные вопросы

1. Express получает req и res, Koa — общий объект ctx.
2. В Express маршруты встроены, в Koa подключается отдельный маршрутизатор.
3. В «луковичной» модели Koa выполнение идёт вперёд до маршрута, затем возвращается через код после await next().
4. POST-тело доступно в req.body и ctx.request.body после подключения соответствующего middleware.
5. async/await упрощает последовательное чтение асинхронного кода, но требует обработки ошибок и правильного ожидания Promise. Express также поддерживает async-функции.
6. Если Express не вызывает next() и не отправляет ответ, запрос остаётся без завершения.
7. Если Koa не вызывает next(), следующие обработчики не запускаются. Если вызывает next() без await или return, код после вызова может выполниться раньше маршрута.
8. Koa ожидает следующие обработчики через await next(). В Express завершение ответа отслеживается событием finish.

## Скриншоты

### Запуск Koa

Сервер запущен командой `npm start` и слушает `localhost:3000`.

![Запуск сервера Koa](01-koa-start.png)

### GET-запрос в Koa

Адрес передан в query-параметре `email`; сервер вернул `200 OK` и `valid: true`.

![GET-проверка email в Koa](02-koa-get.png)

### POST-запрос в Koa

Email передан в JSON-теле запроса; сервер вернул `200 OK` и `valid: true`.

![POST-проверка email в Koa](03-koa-post.png)

### Неверный email в Koa

Для `wrong` сервер вернул `valid: false`.

![Проверка неверного email в Koa](04-koa-invalid-email.png)

### Отсутствующий параметр в Koa

Запрос без `email` получил `400 Bad Request` и JSON с описанием.

![Ошибка при отсутствии email в Koa](05-koa-missing-email.png)

### Логи Koa

В консоли видны методы, адреса, статусы и время обработки запросов.

![Логи запросов Koa](06-koa-logs.png)

### Запуск Express

Koa остановлен; Express запущен на том же `localhost:3000`.

![Запуск сервера Express](07-express-start.png)

### GET-запрос в Express

Сервер вернул `200 OK` и `valid: true` для адреса из query-параметра.

![GET-проверка email в Express](08-express-get.png)

### POST-запрос в Express

Email передан в JSON-теле; Express вернул `200 OK` и `valid: true`.

![POST-проверка email в Express](09-express-post.png)

### Неверный email в Express

Для `wrong` Express вернул `valid: false`.

![Проверка неверного email в Express](10-express-invalid-email.png)

### Отсутствующий параметр в Express

Запрос без `email` получил `400 Bad Request` и JSON с описанием.

![Ошибка при отсутствии email в Express](11-express-missing-email.png)

### Логи Express

В консоли видны методы, адреса, статусы и время обработки запросов.

![Логи запросов Express](12-express-logs.png)

Для Koa и Express приложены снимки запуска, GET, POST, проверки ошибок и консольных логов.

## Вывод

Одинаковая проверка реализована двумя способами. Главное различие — работа с req/res в Express и ctx в Koa, а также порядок ожидания middleware.


## Как запустить и проверить

Сначала запустить Koa:
```powershell
cd "D:\Pavel\Колледж\web-labs_Pavel\nodejs\lab15-16\koa-server"
npm install
npm start
```
Во втором окне выполнить:
```powershell
curl.exe -i "http://localhost:3000/validate-email?email=pavel@example.com"
'{"email":"pavel@example.com"}' | curl.exe -i -X POST "http://localhost:3000/validate-email" -H "Content-Type: application/json" --data-binary '@-'
curl.exe "http://localhost:3000/validate-email?email=wrong"
curl.exe -i "http://localhost:3000/validate-email"
```
Ожидаются true для правильного адреса, false для wrong и 400 для отсутствующего параметра.

Остановить Koa через Ctrl+C и запустить Express:
```powershell
cd "D:\Pavel\Колледж\web-labs_Pavel\nodejs\lab15-16\express-server"
npm install
npm start
```
Повторить те же запросы и сравнить результаты. Одновременно два сервера на порту 3000 не запускать.

## Приложение. Исходные файлы

### koa-server/package.json

```json
{
  "name": "koa-email-validator",
  "version": "1.0.0",
  "private": true,
  "main": "app.js",
  "scripts": { "start": "node app.js" },
  "dependencies": {
    "koa": "^2.15.3",
    "koa-bodyparser": "^4.4.1",
    "@koa/router": "^15.7.2"
  }
}
```

### koa-server/app.js

```js
const Koa = require('koa');
const Router = require('@koa/router');
const bodyParser = require('koa-bodyparser');

const app = new Koa();
const router = new Router();
const PORT = 3000;

function isValidEmail(email) {
  // Учебная проверка обычного формата email, без проверки всех правил стандарта.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

app.use(async (ctx, next) => {
  const startedAt = Date.now();
  console.log('[Koa] --> ' + ctx.method + ' ' + ctx.url);
  try {
    await next();
  } finally {
    console.log('[Koa] <-- ' + ctx.method + ' ' + ctx.url + ' ' + ctx.status + ' ' + (Date.now() - startedAt) + 'ms');
  }
});

app.use(bodyParser());

router.get('/validate-email', (ctx) => {
  const email = ctx.query.email;
  if (typeof email !== 'string' || email.length === 0) {
    ctx.status = 400;
    ctx.body = { error: 'Укажите email в параметре email' };
    return;
  }
  ctx.body = { email, valid: isValidEmail(email) };
});

router.post('/validate-email', (ctx) => {
  const email = ctx.request.body?.email;
  if (typeof email !== 'string' || email.length === 0) {
    ctx.status = 400;
    ctx.body = { error: 'Укажите email строкой в JSON-поле email' };
    return;
  }
  ctx.body = { email, valid: isValidEmail(email) };
});

app.use(router.routes());
app.use(router.allowedMethods());

app.listen(PORT, 'localhost', () => {
  console.log('Koa server running at http://localhost:' + PORT);
});
```

### express-server/package.json

```json
{
  "name": "express-email-validator",
  "version": "1.0.0",
  "private": true,
  "main": "app.js",
  "scripts": { "start": "node app.js" },
  "dependencies": { "express": "^4.21.2" }
}
```

### express-server/app.js

```js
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
```
