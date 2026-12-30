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
