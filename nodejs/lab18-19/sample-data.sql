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
