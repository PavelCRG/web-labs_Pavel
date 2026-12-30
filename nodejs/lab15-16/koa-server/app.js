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
