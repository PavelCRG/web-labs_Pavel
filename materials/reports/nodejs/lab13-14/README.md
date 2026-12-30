# Отчёт по лабораторной работе №13-14 — Обратный отсчёт

**Выполнили:** Слепцов Павел Леонидович и Хилько Иван<br>
**Группа:** 41 ИБ<br>
**Вариант:** 16

## Цель работы

Разработать HTTP-сервер с асинхронной обработкой запросов, чтением и записью файла через fs/promises и собственной функцией на Promise.

## Задание и выполнение

Разработан сервер на встроенном модуле http без Express. Создан npm-проект со скриптом start. Сервер слушает localhost:3000 и отправляет JSON с Content-Type: application/json; charset=utf-8.

| Запрос | Действие |
| --- | --- |
| GET /countdown?seconds=3 | Ожидание через delay и сохранение результата |
| GET /countdown/status | Чтение countdown.json |
| POST /countdown/cancel | Сброс сохранённого состояния |
| GET / | Список запросов |

Функция delay использует new Promise и setTimeout. Работа с файлом выполняется через fs/promises. Состояние содержит state, seconds, startedAt, finishedAt. Если файла нет, возвращается idle. Сброс статуса не прерывает уже начатую задержку.

## Структура проекта

```text
nodejs/lab13-14/
├── package.json
├── package-lock.json
├── server.js
├── countdown.json — создаётся при запуске отсчёта или сбросе
└── README.md
```

## Результаты проверки

Проверены ожидание ответа, создание файла и чтение состояния. Сброс возвращает cancelled. Отсутствующий файл даёт idle. Неверное число даёт 400, неизвестный адрес — 404, повреждённый JSON — 500. Заголовок JSON проверен. Данные файла после технической проверки восстановлены.

## Скриншоты выполнения

### 1. Запуск сервера

Выполнена команда npm start из папки nodejs/lab13-14. В консоли подтверждён запуск сервера на http://localhost:3000.

![Запуск сервера обратного отсчёта](01-server-start.png)

### 2. Список маршрутов и формат ответа

Выполнен GET / через curl.exe с флагом -i. Получен статус 200 OK, заголовок Content-Type: application/json; charset=utf-8 и JSON со списком маршрутов.

![Список маршрутов, статус 200 и заголовок JSON](02-routes.png)

### 3. Обратный отсчёт на три секунды

Выполнен GET /countdown?seconds=3. Получен статус 200 OK и сообщение о завершении отсчёта. В ответе seconds равно 3, указаны startedAt и finishedAt. Измеренное curl время ответа — 3.031637 секунды, что подтверждает задержку примерно на три секунды.

![Обратный отсчёт на три секунды и измеренное время ответа](03-countdown.png)

### 4. Состояние последнего отсчёта

Выполнен GET /countdown/status. Получен статус 200 OK. Сохранённое состояние содержит state: finished, seconds: 3 и даты предыдущего отсчёта.

![Получение сохранённого состояния завершённого отсчёта](04-status.png)

### 5. Сброс состояния

Выполнен POST /countdown/cancel. Получен статус 200 OK, сообщение «Статус сброшен» и состояние cancelled.

![Успешный сброс состояния обратного отсчёта](05-cancel.png)

### 6. Ошибка входного параметра

Выполнен GET /countdown?seconds=abc. Сервер вернул 400 Bad Request и JSON с сообщением «Параметр seconds должен быть числом от 0 до 60».

![Обработка неверного значения seconds, статус 400](06-bad-request.png)

### 7. Неизвестный адрес

Выполнен GET /unknown. Сервер вернул 404 Not Found, заголовок JSON и путь /unknown в теле ответа.

![Обработка неизвестного адреса, статус 404](07-not-found.png)

## Материалы для отчёта

Приложить скриншоты минимум пяти запросов: отсчёт с задержкой, сохранённое состояние, сброс, ошибка 400 и ошибка 404. Дополнительно можно показать список маршрутов. Команды находятся в README проекта и в nodejs/Показ преподавателю.md.

## Вывод

Разработан HTTP-сервер с Promise-задержкой и сохранением состояния в JSON. Обработаны ошибки входных данных, неизвестных адресов и чтения файла.


## Как запустить и проверить

В первом окне PowerShell:
```powershell
cd "D:\Pavel\Колледж\web-labs_Pavel\nodejs\lab13-14"
npm start
```
Во втором:
```powershell
curl.exe -i "http://localhost:3000/"
curl.exe -i "http://localhost:3000/countdown?seconds=3"
curl.exe "http://localhost:3000/countdown/status"
curl.exe -X POST "http://localhost:3000/countdown/cancel"
curl.exe -i "http://localhost:3000/countdown?seconds=abc"
curl.exe -i "http://localhost:3000/unknown"
```
Ожидаются список запросов, ответ после трёх секунд, finished, cancelled, ошибки 400 и 404. Для остановки сервера нажать Ctrl+C.

## Приложение. Исходные файлы

### package.json

```json
{
  "name": "countdown-server",
  "version": "1.0.0",
  "description": "HTTP-сервер обратного отсчёта для лабораторной работы 13-14",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "devDependencies": {
    "nodemon": "^3.1.0"
  }
}
```

### server.js

```js
const http = require('http');
const fs = require('fs/promises');
const path = require('path');
const { URL } = require('url');

const PORT = 3000;
const STATUS_FILE = path.join(__dirname, 'countdown.json');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function readStatus() {
  try {
    const data = await fs.readFile(STATUS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw err;
  }
}

async function writeStatus(data) {
  await fs.writeFile(STATUS_FILE, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

function sendJson(res, statusCode, payload) {
  const body = { status: statusCode, ...payload };
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

    if (req.method === 'GET' && url.pathname === '/') {
      sendJson(res, 200, {
        routes: [
          'GET /countdown?seconds=N',
          'GET /countdown/status',
          'POST /countdown/cancel',
        ],
      });
      return;
    }

    if (req.method === 'GET' && url.pathname === '/countdown') {
      const rawSeconds = url.searchParams.get('seconds');
      const seconds = Number(rawSeconds);
      if (
        rawSeconds === null ||
        rawSeconds.trim() === '' ||
        !Number.isFinite(seconds) ||
        seconds < 0 ||
        seconds > 60
      ) {
        sendJson(res, 400, {
          error: 'Bad Request',
          message: 'Параметр seconds должен быть числом от 0 до 60',
        });
        return;
      }

      const startedAt = new Date().toISOString();
      await writeStatus({ state: 'running', seconds, startedAt, finishedAt: null });
      await delay(seconds * 1000);
      const finishedAt = new Date().toISOString();
      await writeStatus({ state: 'finished', seconds, startedAt, finishedAt });
      sendJson(res, 200, {
        message: 'Обратный отсчёт завершён',
        seconds,
        startedAt,
        finishedAt,
      });
      return;
    }

    if (req.method === 'GET' && url.pathname === '/countdown/status') {
      const status = await readStatus();
      sendJson(res, 200, status || { state: 'idle', message: 'Отсчёт ещё не запускался' });
      return;
    }

    if (req.method === 'POST' && url.pathname === '/countdown/cancel') {
      await writeStatus({
        state: 'cancelled',
        seconds: 0,
        startedAt: null,
        finishedAt: new Date().toISOString(),
      });
      sendJson(res, 200, { message: 'Статус сброшен', state: 'cancelled' });
      return;
    }

    sendJson(res, 404, { error: 'Not Found', path: url.pathname });
  } catch (err) {
    console.error(err);
    if (!res.headersSent) {
      sendJson(res, 500, { error: 'Internal Server Error', message: err.message });
    } else {
      res.end();
    }
  }
});

server.listen(PORT, 'localhost', () =>
  console.log(`Сервер обратного отсчёта запущен: http://localhost:${PORT}`)
);
```

### 8. Проверка при отсутствии файла

После удаления `countdown.json` сервер продолжил работать и вернул `200 OK` со статусом `idle`.

![Статус idle после удаления countdown.json](08-idle-after-delete.png)
### 9. Проверка ошибки сервера

При некорректном содержимом `countdown.json` сервер вернул `500 Internal Server Error` и JSON с описанием ошибки.

![Ошибка сервера, статус 500](09-server-error.png)