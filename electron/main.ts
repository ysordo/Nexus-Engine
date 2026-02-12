import { app, BrowserWindow } from 'electron';
import path from 'node:path';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '@prisma/client';
import { LoggerService } from '@electron/services/LoggerService';

app.disableHardwareAcceleration();
app.commandLine.appendSwitch('disable-software-rasterizer');
app.commandLine.appendSwitch('disable-features', 'VaapiVideoDecoder');
app.commandLine.appendSwitch('disable-features', 'HardwareMediaKeyHandling,MediaSessionService,SystemdScope'); // Fix media/systemd
app.commandLine.appendSwitch('disable-gpu');
process.env.GIO_EXTRA_MODULES = '/usr/lib/x86_64-linux-gnu/gio/modules';

process.env.DIST = path.join(__dirname, '../dist');
process.env.VITE_PUBLIC = app.isPackaged ? process.env.DIST : path.join(process.env.DIST, '../public');
process.env.USER_DATA_PATH = app.isPackaged ? app.getPath('userData') : path.join(process.env.DIST, '../prisma');

export let win: BrowserWindow | null = null;
export let prisma: PrismaClient;

async function initDatabase() {
  const dbPath = path.join(process.env.USER_DATA_PATH as string, 'nexus-ide.db')
  LoggerService.info(`Conectando a base de datos en: ${dbPath}`);
  const url = `file:${dbPath}`;
  const adapter = new PrismaBetterSqlite3({ url });
  prisma = new PrismaClient({ adapter });

  try {
    await prisma.$queryRaw`SELECT 1`;
    console.log('Database connected successfully');
  } catch (error) {
    console.error('Database connection error:', error);
  }
}

function createWindow() {
  win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(process.env.DIST as string, 'index.html'));
  }
  if (!app.isPackaged) {
    win.webContents.openDevTools();
  }
}

app.whenReady().then(async () => {
  await initDatabase();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// Handlers IPC
import './ipc/appHandlers';


// Handlers para logs desde renderer
import './ipc/loggerHandlers';

// Agregar handlers para path logic segura (si validators necesitan filesystem real)
import './ipc/secureHandlers';

// Project handlers
import './ipc/projectHandlers';