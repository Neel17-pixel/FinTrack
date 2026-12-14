import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const services = [
  { name: 'server', cwd: path.join(__dirname, 'server'), args: ['run', 'dev'] },
  { name: 'client', cwd: path.join(__dirname, 'client'), args: ['run', 'dev'] },
];

const children = [];
let shuttingDown = false;

function prefixStream(stream, label, target) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.length > 0) {
        target.write(`[${label}] ${line}\n`);
      }
    }
  });
  stream.on('end', () => {
    if (buffer.length > 0) {
      target.write(`[${label}] ${buffer}\n`);
    }
  });
}

function killChild(child) {
  if (!child || child.killed || child.pid === undefined) return;
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
      stdio: 'ignore',
      shell: true,
    });
  } else {
    child.kill('SIGTERM');
  }
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    killChild(child);
  }
  setTimeout(() => process.exit(exitCode), 250);
}

for (const svc of services) {
  const child = spawn('npm', svc.args, {
    cwd: svc.cwd,
    shell: true,
    stdio: ['inherit', 'pipe', 'pipe'],
  });

  prefixStream(child.stdout, svc.name, process.stdout);
  prefixStream(child.stderr, svc.name, process.stderr);

  child.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`[${svc.name}] exited with code ${code ?? 0}. Stopping all services...`);
      shutdown(code ?? 1);
    }
  });

  children.push(child);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
