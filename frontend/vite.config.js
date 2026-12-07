import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BACKEND_DIR = path.resolve(__dirname, '../backend');
const ROOT_DIR = path.resolve(__dirname, '..');

let activeBackendPort = 8000;

async function isProofMapBackendOnPort(port) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 900);
    const res = await fetch(`http://127.0.0.1:${port}/openapi.json`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return false;
    const spec = await res.json();
    return Boolean(
      spec?.paths &&
        spec.paths['/api/profile/upload-cv'] &&
        spec.paths['/api/outreach/send-test']
    );
  } catch {
    return false;
  }
}

async function isPortOccupied(port) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 600);
    await fetch(`http://127.0.0.1:${port}/`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    return true;
  } catch {
    return false;
  }
}

function findPythonCommand() {
  const candidates = [
    { cmd: path.join(BACKEND_DIR, '.venv', 'Scripts', 'python.exe'), args: [] },
    { cmd: path.join(ROOT_DIR, '.venv', 'Scripts', 'python.exe'), args: [] },
    { cmd: path.join(BACKEND_DIR, 'venv', 'Scripts', 'python.exe'), args: [] },
    { cmd: path.join(BACKEND_DIR, '.venv', 'bin', 'python'), args: [] },
    { cmd: path.join(ROOT_DIR, '.venv', 'bin', 'python'), args: [] },
    { cmd: path.join(BACKEND_DIR, 'venv', 'bin', 'python'), args: [] },
    { cmd: 'python', args: [] },
    { cmd: 'python3', args: [] },
    { cmd: 'py', args: ['-3'] },
  ];

  for (const item of candidates) {
    if (item.cmd.includes(path.sep) && !fs.existsSync(item.cmd)) {
      continue;
    }
    try {
      const check = spawnSync(
        item.cmd,
        [...item.args, '-c', 'import uvicorn, fastapi'],
        { cwd: BACKEND_DIR, stdio: 'ignore', timeout: 3000 }
      );
      if (check.status === 0) {
        return item;
      }
    } catch {
      // Try next candidate
    }
  }
  return null;
}

function proofmapAutoBackendPlugin() {
  let backendProc = null;
  let starting = false;

  const ensureBackendRunning = async () => {
    if (starting || backendProc) return;
    starting = true;
    try {
      if (await isProofMapBackendOnPort(8000)) {
        activeBackendPort = 8000;
        return;
      }
      if (await isProofMapBackendOnPort(8005)) {
        activeBackendPort = 8005;
        return;
      }

      // If port 8000 is occupied by an older server or another project, use 8005
      const targetPort = (await isPortOccupied(8000)) ? 8005 : 8000;
      activeBackendPort = targetPort;

      const py = findPythonCommand();
      if (!py) {
        return;
      }

      backendProc = spawn(
        py.cmd,
        [
          ...py.args,
          '-m',
          'uvicorn',
          'main:app',
          '--host',
          '127.0.0.1',
          '--port',
          String(targetPort),
        ],
        {
          cwd: BACKEND_DIR,
          stdio: 'ignore',
          windowsHide: true,
        }
      );

      backendProc.on('exit', () => {
        backendProc = null;
      });

      const cleanup = () => {
        if (backendProc && !backendProc.killed) {
          try {
            backendProc.kill();
          } catch {
            // Ignore kill error
          }
          backendProc = null;
        }
      };

      process.once('exit', cleanup);
      process.once('SIGINT', () => {
        cleanup();
        process.exit(0);
      });
      process.once('SIGTERM', () => {
        cleanup();
        process.exit(0);
      });

      for (let i = 0; i < 20; i += 1) {
        if (await isProofMapBackendOnPort(targetPort)) break;
        await new Promise((r) => setTimeout(r, 250));
      }
    } finally {
      starting = false;
    }
  };

  return {
    name: 'proofmap-auto-backend',
    async configureServer() {
      await ensureBackendRunning();
    },
    async configurePreviewServer() {
      await ensureBackendRunning();
    },
  };
}

const apiProxy = {
  '/api': {
    target: 'http://127.0.0.1:8000',
    changeOrigin: true,
    router: () => `http://127.0.0.1:${activeBackendPort}`,
  },
};

export default defineConfig({
  plugins: [react(), proofmapAutoBackendPlugin()],
  server: {
    host: true,
    port: 5173,
    strictPort: false,
    proxy: apiProxy,
  },
  preview: {
    host: true,
    port: 4173,
    proxy: apiProxy,
  },
});