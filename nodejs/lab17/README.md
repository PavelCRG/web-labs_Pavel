# Лабораторная работа №17 — Фильтр журнала

**Выполнили:** Слепцов Павел Леонидович и Хилько Иван<br>
**Группа:** 41 ИБ<br>
**Вариант:** 16

## Что открыть и куда вставлять

Открыть Windows PowerShell через Пуск. Вставлять команды ниже по порядку и нажимать Enter. Это консольная программа: сервер, второе окно и MySQL не требуются.

## Показ работы по шагам

### 1. Успешная обработка — любое окно PowerShell

```powershell
cd "D:\Pavel\Колледж\web-labs_Pavel\nodejs\lab17"
cmd /c "node log-filter.js --level error < input.txt > output.txt 2> error.log"
$LASTEXITCODE
Get-Content output.txt
```

Ожидается код 0 и две строки:

```text
[ERROR] Cannot read configuration
[ERROR] Network connection failed
```

### 2. Дополнительный фильтр и справка

```powershell
cmd /c "node log-filter.js --level error --contains configuration < input.txt"
node log-filter.js --help
```

Фильтр оставляет только Cannot read configuration. Справка показывает параметры программы.

### 3. Ошибка параметра

```powershell
cmd /c "node log-filter.js --unknown < input.txt > nul 2> error.log"
$LASTEXITCODE
Get-Content error.log
```

Ожидается код 2 и сообщение о неизвестной опции. После этой команды error.log содержит ошибку; после успешной фильтрации он пустой.

### 4. Короткое объяснение и снимки

stdin получает текст, stdout выводит результат, stderr — ошибки. Знаки <, > и 2> перенаправляют потоки. Параметр --level выбирает уровень, --contains ищет текст.

Снять результат фильтрации, код 0, справку и ошибку с кодом 2. npm install и MySQL для этой работы не нужны.

## Результат рабочей проверки

Проверены фильтрация, разделение stdout/stderr, справка и коды завершения 0, 1 и 2.

## Отчёт и снимки

[Отчёт по этой лабораторной](../../materials/reports/nodejs/lab17/README.md). Снимки сохранить в папку отчёта рядом с README.md. Не показывать .env и пароль.
