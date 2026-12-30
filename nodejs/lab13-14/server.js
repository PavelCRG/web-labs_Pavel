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