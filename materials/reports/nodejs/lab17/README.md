# Отчёт по лабораторной работе №17 — CLI-приложение с параметрами

**Выполнили:** Слепцов Павел Леонидович и Хилько Иван<br>
**Группа:** 41 ИБ<br>
**Вариант:** 16

## Цель работы

Разработать консольную программу с параметрами, стандартными потоками и кодами завершения.

## Задание и выполнение

Реализован log-filter для варианта 16. Параметр --level выбирает debug, info, warn или error. Дополнительный --contains оставляет строки с нужным текстом. Вход читается из stdin, результат направляется в stdout, ошибки — в stderr.

Строки журнала начинаются с уровня в квадратных скобках, например [ERROR]. Поиск текста не зависит от регистра. Для входного файла приложен input.txt.

## Результаты проверки

Проверена фильтрация по уровню error и тексту. Справка --help и успешная обработка завершаются с кодом 0. Неизвестная опция завершается с кодом 2 и сообщением в stderr. При намеренно вызванной ошибке stdin проверен код 1.

## Команды и значения

Через cmd /c выполняется перенаправление: < читает входной файл, > записывает обычный результат, 2> записывает ошибки. В PowerShell код завершения читается из $LASTEXITCODE.

Полные команды находятся в README проекта и nodejs/Показ преподавателю.md. Скриншоты: результат фильтрации, справка, ошибка неизвестной опции и коды завершения 0 и 2.

## Скриншоты

### Фильтр по уровню error

Команда завершилась с кодом `0` и вывела две строки `[ERROR]`.

![Результат фильтрации error](01-error-filter.png)

### Поиск по тексту и справка

По слову `configuration` осталась одна строка; справка перечислила уровни и параметры.

![Поиск по тексту и справка log-filter](02-filter-help.png)

### Неизвестная опция

Программа завершилась с кодом `2` и вывела понятное сообщение в `stderr`.

![Код 2 для неизвестной опции](03-unknown-option.png)

## Пример запуска и файлы результата

Из папки nodejs/lab17:

```powershell
cmd /c "node log-filter.js --level error < input.txt > output.txt 2> error.log"
$LASTEXITCODE
Get-Content output.txt
```

Код завершения — 0. Содержимое output.txt:

```text
[ERROR] Cannot read configuration
[ERROR] Network connection failed
```

При успешном запуске error.log пустой. Для демонстрации ошибки:

```powershell
cmd /c "node log-filter.js --unknown < input.txt > nul 2> error.log"
$LASTEXITCODE
Get-Content error.log
```

Код завершения — 2. Содержимое error.log после этой команды:

```text
Ошибка: неизвестная опция: --unknown
```

Содержимое input.txt приведено в приложении ниже. Файл error.log меняется в зависимости от последней команды, поэтому эти два состояния показаны отдельно.

## Ответы на контрольные вопросы

1. stdin — вход, дескриптор 0; stdout — обычный вывод, 1; stderr — ошибки, 2.
2. Аргументы находятся в process.argv. Элемент 0 — путь к Node.js, элемент 1 — путь к скрипту. Пользовательские параметры начинаются с элемента 2.
3. Перенаправление 2> error.log сохраняет ошибки отдельно от результата. При этом сообщения об ошибках не смешиваются с данными в stdout.
4. Команда node app.js --mode upper < input.txt > output.txt запускает app.js с параметрами --mode upper, подаёт input.txt на stdin и направляет stdout в output.txt. Преобразование в верхний регистр зависит от реализации app.js.
5. Коды 0, 1 и 2 позволяют отличить успех, ошибку выполнения и неверные параметры. В Linux код последней команды показывает echo $?, в PowerShell — $LASTEXITCODE.
6. Конвейер передаёт stdout одной программы в stdin другой. Пример для PowerShell:

```powershell
Get-Content input.txt | node log-filter.js --level error
```

## Вывод

Разработана консольная программа без сторонних пакетов. Реализованы параметры, разделение стандартных потоков и обработка ошибок.


## Как запустить и проверить

В PowerShell:
```powershell
cd "D:\Pavel\Колледж\web-labs_Pavel\nodejs\lab17"
cmd /c "node log-filter.js --level error < input.txt > output.txt 2> error.log"
$LASTEXITCODE
Get-Content output.txt
node log-filter.js --help
cmd /c "node log-filter.js --unknown < input.txt > nul 2> error.log"
$LASTEXITCODE
Get-Content error.log
```
Первый код завершения — 0, после неизвестной опции — 2. Установка пакетов не нужна. Содержимое файлов и ответы на вопросы приведены выше.

## Приложение. Исходные файлы

### log-filter.js

```js
const levels = ['debug', 'info', 'warn', 'error'];
const args = process.argv.slice(2);

function showHelp() {
  process.stdout.write('Использование: node log-filter.js --level УРОВЕНЬ [--contains ТЕКСТ] < input.txt > output.txt 2> error.log\n');
  process.stdout.write('Уровни: debug, info, warn, error. --contains оставляет строки с указанным текстом.\n');
}

function usageError(message) {
  console.error(`Ошибка: ${message}`);
  process.exit(2);
}

let level = null;
let contains = null;

for (let i = 0; i < args.length; i += 1) {
  if (args[i] === '--help') {
    showHelp();
    process.exit(0);
  }

  if (args[i] === '--level') {
    const value = args[i + 1];
    if (!value || value.startsWith('--')) usageError('--level требует debug, info, warn или error');
    level = value.toLowerCase();
    if (!levels.includes(level)) usageError(`неизвестный уровень: ${value}`);
    i += 1;
    continue;
  }

  if (args[i] === '--contains') {
    const value = args[i + 1];
    if (value === undefined || value.startsWith('--')) usageError('--contains требует текст');
    contains = value.toLowerCase();
    i += 1;
    continue;
  }

  usageError(`неизвестная опция: ${args[i]}`);
}

if (level === null) usageError('укажите обязательную опцию --level');

let input = '';
let inputFailed = false;
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => { input += chunk; });
process.stdin.on('error', (err) => {
  inputFailed = true;
  console.error(`Ошибка чтения stdin: ${err.message}`);
  process.exitCode = 1;
});
process.stdin.on('end', () => {
  if (inputFailed) return;
  try {
    const lines = input.split(/\r?\n/);
    const filtered = lines.filter((line) => {
      const match = /^\s*\[(debug|info|warn|error)\]/i.exec(line);
      return match && match[1].toLowerCase() === level && (contains === null || line.toLowerCase().includes(contains));
    });
    if (filtered.length > 0) process.stdout.write(`${filtered.join('\n')}\n`);
  } catch (err) {
    console.error(`Ошибка обработки данных: ${err.message}`);
    process.exitCode = 1;
  }
});
```

### input.txt

```text
[DEBUG] Application started
[INFO] Server is ready
[WARN] Disk space is low
[ERROR] Cannot read configuration
[INFO] User logged in
[ERROR] Network connection failed
[DEBUG] Request id=17
```
