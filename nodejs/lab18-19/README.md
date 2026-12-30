# Лабораторная работа №18-19 — Счета и платежи без ORM

**Выполнили:** Слепцов Павел Леонидович и Хилько Иван<br>
**Группа:** 41 ИБ<br>
**Вариант:** 16

**На этом компьютере зависимости уже установлены. Шаг npm install можно пропустить и сразу выполнить npm start из указанной папки.** При удалении node_modules или переносе проекта установка потребуется снова.

## Что открыть и куда вставлять

Команды выполняются в Windows PowerShell. Открыть через Пуск два окна: в первом запускать сервер, во втором отправлять запросы. Вставлять только команды внутри блоков и нажимать Enter. Примеры ответов никуда вставлять не нужно. После npm start оставить первое окно открытым. Перед запуском следующего сервера нажать Ctrl+C в первом окне. Серверы используют порт 3000 и запускаются по очереди.

## Подготовка общей базы для ЛР 18–19 и 20

База уже создана и заполнена: node_lab20. В ней пять учебных счетов invoices и пять платежей payments. Все пять исходных счетов имеют paid.

### 1. Запуск MySQL после перезагрузки

Если MySQL уже работает и Workbench подключается, этот шаг пропустить.

```powershell
cd "D:\Pavel\Колледж\web-labs_Pavel\nodejs\lab20"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\start-mysql.ps1
```

### 2. Workbench

Открыть подключение web-labs: 127.0.0.1, порт 3306, root. Пароль хранится в локальном .env.

По действиям:

1. Запустить MySQL Workbench из меню Пуск.
2. На главной странице дважды нажать плитку подключения web-labs. Если оно осталось под именем local, открыть его: используются те же адрес и порт.
3. Если запрошен пароль, взять только значение после DB_PASSWORD= из nodejs/lab18-19/.env и ввести в окно пароля. Сам файл .env не показывать на скриншоте.
4. После подключения открыть новую SQL-вкладку кнопкой SQL с плюсом на верхней панели.
5. В большую белую область редактора вставить три SQL-команды из блока ниже. Команды вставляются в редактор запроса, а не в фильтр списка Schemas.
6. Выделить вставленные команды и нажать кнопку с молнией.
7. Внизу появятся результаты SELECT: таблица счетов и таблица платежей. Переключаться между вкладками результатов, чтобы увидеть обе.
8. До оплаты и после оплаты повторять выполнение этих же команд. Открытое подключение Workbench можно оставить на время показа обеих лабораторных.

В SQL-вкладке выполнить кнопкой с молнией:

```sql
USE node_lab20;
SELECT * FROM invoices ORDER BY id;
SELECT * FROM payments ORDER BY id;
```

До первой демонстрации видны пять счетов и пять платежей. После демонстраций записей станет больше: новые счета создаются через POST.

Для установки на другом компьютере открыть File → Open SQL Script и выполнить по очереди:

1. nodejs/lab18-19/schema.sql — структура базы.
2. nodejs/lab18-19/sample-data.sql — учебные записи.

На текущем компьютере повторная подготовка не нужна. ID учебных записей могут начинаться не с 1, это нормально.


## Показ работы по шагам

### 1. Запуск — первое окно

```powershell
cd "D:\Pavel\Колледж\web-labs_Pavel\nodejs\lab18-19"
npm install
npm start
```

Ожидается сообщение «ЛР 18–19: http://localhost:3000».

### 2. Создание счёта — второе окно

```powershell
$invoice = ('{"customer":"Pavel Sleptsov and Ivan Khilko","amount":"1250.00"}' | curl.exe -sS -X POST "http://localhost:3000/invoices" -H "Content-Type: application/json" --data-binary '@-') | ConvertFrom-Json
$id = $invoice.id
$invoice | ConvertTo-Json
```

Ожидается новый счёт с pending. Переменная $id хранит его реальный ID. Сохранить её в этом окне до конца демонстрации.

### 3. GET всех и GET по ID

```powershell
curl.exe -i "http://localhost:3000/invoices"
curl.exe -i "http://localhost:3000/invoices/$id"
```

Оба ответа — 200. В списке есть учебные строки и новый счёт.

### 4. PUT — изменение суммы

```powershell
'{"customer":"Pavel Sleptsov and Ivan Khilko","amount":"1500.00"}' | curl.exe -i -X PUT "http://localhost:3000/invoices/$id" -H "Content-Type: application/json" --data-binary '@-'
```

Ожидается 200, amount: 1500.00, status: pending.

### 5. Таблицы ДО оплаты — Workbench

Выполнить снова:

```sql
USE node_lab20;
SELECT * FROM invoices ORDER BY id;
SELECT * FROM payments ORDER BY id;
```

Найти строку с ID из $id: статус pending. В payments строки с таким invoice_id нет. Это первый снимок состояния транзакции.

### 6. Оплата — второе окно PowerShell

```powershell
curl.exe -i -X POST "http://localhost:3000/invoices/$id/pay"
```

Ожидается 200. Ответ содержит invoice со статусом paid и payment с суммой 1500.00.

### 7. Таблицы ПОСЛЕ оплаты — Workbench

Повторить оба SELECT из шага 5. У счёта теперь paid, в payments добавилась строка с нужным invoice_id. Суммы совпадают. Это второй снимок состояния транзакции.

### 8. Повторная оплата

```powershell
curl.exe -i -X POST "http://localhost:3000/invoices/$id/pay"
```

Ожидается 409 «Счёт уже оплачен». Повторить SELECT payments: второго платежа по этому invoice_id нет.

### 9. DELETE и оплата отсутствующего счёта

Создать отдельный неоплаченный счёт и удалить:

```powershell
$temporary = ('{"customer":"Delete example","amount":"10.00"}' | curl.exe -sS -X POST "http://localhost:3000/invoices" -H "Content-Type: application/json" --data-binary '@-') | ConvertFrom-Json
curl.exe -i -X DELETE "http://localhost:3000/invoices/$($temporary.id)"
curl.exe -i "http://localhost:3000/invoices/$($temporary.id)"
curl.exe -i -X POST "http://localhost:3000/invoices/$($temporary.id)/pay"
```

Ожидаются 200 при удалении и 404 при чтении и оплате удалённого счёта. Для последней операции выполняется rollback. Новая строка платежа не появляется.

### 10. Ошибки данных

```powershell
'{"customer":"","amount":"-10.00"}' | curl.exe -i -X POST "http://localhost:3000/invoices" -H "Content-Type: application/json" --data-binary '@-'
curl.exe -i "http://localhost:3000/invoices/abc"
curl.exe -i "http://localhost:3000/unknown"
```

Ожидаются 400, 400 и 404.

### 11. Короткое объяснение и снимки

db.js создаёт пул соединений mysql2. server.js использует встроенный модуль http, без Express и ORM. Оплата получает соединение, начинает транзакцию, блокирует счёт FOR UPDATE, меняет статус и добавляет платёж. При успехе выполняется commit, при ошибке — rollback. В finally вызывается release.

Снять все виды запросов и обе таблицы до и после оплаты. Не оплачивать исходные пять примеров для успешного показа: они уже оплачены.

## Результат рабочей проверки

Проверены все шесть маршрутов, неверные данные, повторная оплата, rollback после изменения статуса и две одновременные оплаты. Исходные пять счетов и пять платежей сохранены.

## Отчёт и снимки

[Отчёт по этой лабораторной](../../materials/reports/nodejs/lab18-19/README.md). Снимки сохранить в папку отчёта рядом с README.md. До и после оплаты — разные снимки. Не показывать .env и пароль.
