import Electron, { app, BrowserWindow, dialog, ipcMain } from 'electron';
import path from 'node:path';
import fs from 'fs';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient, Prisma } from '@prisma/client';
import { LoggerService } from './services/LoggerService';

app.disableHardwareAcceleration();
app.commandLine.appendSwitch('disable-software-rasterizer');
app.commandLine.appendSwitch('disable-features', 'VaapiVideoDecoder');
app.commandLine.appendSwitch('disable-features', 'HardwareMediaKeyHandling,MediaSessionService,SystemdScope'); // Fix media/systemd
app.commandLine.appendSwitch('disable-gpu');
process.env.GIO_EXTRA_MODULES = '/usr/lib/x86_64-linux-gnu/gio/modules';

const shmPath = '/dev/shm';
if (fs.existsSync(shmPath)) {
  const stats = fs.statSync(shmPath);
  if ((stats.mode & 0o1777) !== 0o1777) {
    console.warn('/dev/shm permissions incorrect. Run: sudo chmod 1777 /dev/shm');
    LoggerService.warn('/dev/shm permissions issue - may cause shared memory fail');
  }
} else {
  LoggerService.error('/dev/shm missing - required for Chromium');
}

process.env.DIST = path.join(__dirname, '../dist');
process.env.VITE_PUBLIC = app.isPackaged ? process.env.DIST : path.join(process.env.DIST, '../public');

let win: BrowserWindow | null = null;
let prisma: PrismaClient;

async function initDatabase() {
  
  const userDataPath = app.getPath('userData');
  const dbPath = path.join(userDataPath, 'nexus-ide.db');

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
  console.log(process.env.VITE_DEV_SERVER_URL, process.env.DIST);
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
ipcMain.handle('app:getVersion', async () => {
  try {
    return { success: true, data: app.getVersion() };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
});

ipcMain.handle('app:showError', async (_, title: string, content: string) => {
  try {
    await dialog.showErrorBox(title, content);
    return { success: true };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
});

ipcMain.handle('app:showMessage', async (_, options: Electron.MessageBoxOptions) => {
  try {
    if (!win) throw new Error('No window available');
    const result = await dialog.showMessageBox(win, options);
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
});

// Project handlers
ipcMain.handle('project:getRecent', async () => {
  try {
    const projects = await prisma.project.findMany({
      take: 10,
      orderBy: {
        lastOpened: 'desc',
      },
    });
    return { success: true, data: projects };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
});

ipcMain.handle('project:save', async (_, projectData: Omit<Prisma.ProjectCreateInput, 'id' | 'createdAt' | 'updatedAt' | 'lastOpened'>) => {
  try {
    const now = new Date();
    const project = await prisma.project.upsert({
      where: { path: projectData.path },
      update: {
        ...projectData,
        updatedAt: now,
        lastOpened: now,
      },
      create: {
        ...projectData,
        createdAt: now,
        updatedAt: now,
        lastOpened: now,
      },
    });
    return { success: true, data: project };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
});

// Handlers para logs desde renderer
ipcMain.handle('log:info', async (_, message: string) => {
  LoggerService.info(`Renderer: ${message}`);
  return { success: true };
});

ipcMain.handle('log:warn', async (_, message: string) => {
  LoggerService.warn(`Renderer: ${message}`);
  return { success: true };
});

ipcMain.handle('log:error', async (_, message: string) => {
  LoggerService.error(`Renderer: ${message}`);
  return { success: true };
});

ipcMain.handle('log:debug', async (_, message: string) => {
  LoggerService.debug(`Renderer: ${message}`);
  return { success: true };
});

// Agregar handlers para path logic segura (si validators necesitan filesystem real)
ipcMain.handle('path:normalize', async (_, filePath: string) => {
  try {
    return { success: true, data: path.normalize(filePath).replace(/\\/g, '/') };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
});

ipcMain.handle('path:isInsideProject', async (_, filePath: string, projectRoot: string) => {
  try {
    const relative = path.relative(projectRoot, filePath);
    return { success: true, data: !relative.startsWith('..') && !path.isAbsolute(relative) };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
});