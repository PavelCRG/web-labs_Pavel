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
