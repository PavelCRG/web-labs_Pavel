# Лабораторные работы Node.js — вариант 16

Слепцов Павел Леонидович и Хилько Иван, группа 41 ИБ.

| Работа | Тема | Код | Запуск | Отчёт |
| --- | --- | --- | --- | --- |
| 13–14 | Обратный отсчёт | [server.js](lab13-14/server.js) | [README](lab13-14/README.md) | [Отчёт](../materials/reports/nodejs/lab13-14/README.md) |
| 15–16 | Koa и Express — проверка email | [Koa](lab15-16/koa-server/app.js), [Express](lab15-16/express-server/app.js) | [README](lab15-16/README.md) | [Отчёт](../materials/reports/nodejs/lab15-16/README.md) |
| 17 | Фильтр журнала | [log-filter.js](lab17/log-filter.js) | [README](lab17/README.md) | [Отчёт](../materials/reports/nodejs/lab17/README.md) |
| 18–19 | Счета и платежи, SQL без ORM | [server.js](lab18-19/server.js), [db.js](lab18-19/db.js), [schema.sql](lab18-19/schema.sql) | [README](lab18-19/README.md) | [Отчёт](../materials/reports/nodejs/lab18-19/README.md) |
| 20 | Те же счета и платежи через Sequelize | [server.js](lab20/server.js), [sequelize.js](lab20/sequelize.js), [models.js](lab20/models.js) | [README](lab20/README.md) | [Отчёт](../materials/reports/nodejs/lab20/README.md) |

[Команды и объяснение для показа преподавателю](Показ%20преподавателю.md).

[Все запросы счетов через curl](../materials/reports/nodejs/lab18-19/README.md) — раздел «Как запустить и проверить».

ЛР 18–19 и 20 используют одну базу node_lab20. Таблицы invoices и payments заполнены пятью связанными записями каждая. Структура — lab18-19/schema.sql, учебные данные — lab18-19/sample-data.sql. Оба сервера используют порт 3000 и запускаются по очереди. Остальные работы используют своё хранение по условиям: JSON-файл или стандартные потоки, без добавления MySQL.

node_modules не хранится в Git. После удаления этой папки выполнить npm install в папке соответствующего package.json.

Полные условия ЛР 18–19 уточнены предоставленным скриншотом варианта 16 и текстом требований: счета и платежи, CRUD, пул соединений, транзакция. Приоритет имеют эти уточнения, а не ошибочное содержимое старого DOCX с тем же номером.
