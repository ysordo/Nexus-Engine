import { ipcMain, dialog } from 'electron';
import fsp from 'node:fs/promises';
import fs from 'node:fs';
import path from 'path';
import crypto from 'crypto';
import { Prisma } from '@prisma/client';
import { LoggerService } from '@electron/services/LoggerService';
import { prisma } from '@electron/main';

ipcMain.handle('fs:selectDirectory', async () => {
  try {
    const result = await dialog.showOpenDialog({ properties: ['openDirectory'] });
    if (result.canceled) return { success: false, error: 'Cancelado' };
    return { success: true, data: result.filePaths[0] };
  } catch (error) {
    LoggerService.logError('fs:selectDirectory', error as Error);
    return { success: false, error: (error as Error).message };
  }
});

ipcMain.handle('project:create', async (_, form: { name: string; description?: string; location: string; template: string }) => {
  try {
    if (!prisma) throw new Error('DB not initialized');
    const { name, description, location, template } = form;
    if (!name.match(/^[a-zA-Z0-9_-]+$/)) throw new Error('Nombre inválido');
    const projectPath = path.join(location, name);
    if (await fsp.access(projectPath).then(() => true).catch(() => false)) throw new Error('Proyecto ya existe');

    // Crear directorios
    await fsp.mkdir(projectPath, { recursive: true });
    await Promise.all([
      fsp.mkdir(path.join(projectPath, 'src'), { recursive: true }),
      fsp.mkdir(path.join(projectPath, 'src/components'), { recursive: true }),
      fsp.mkdir(path.join(projectPath, 'src/scenes'),{ recursive: true }),
      fsp.mkdir(path.join(projectPath, 'src/systems'),{ recursive: true }),
      fsp.mkdir(path.join(projectPath, 'assets'),{ recursive: true }),
      fsp.mkdir(path.join(projectPath, 'assets/models'),{ recursive: true }),
      fsp.mkdir(path.join(projectPath, 'assets/textures'),{ recursive: true }),
      fsp.mkdir(path.join(projectPath, 'assets/audio'),{ recursive: true }),
      fsp.mkdir(path.join(projectPath, 'assets/shaders'),{ recursive: true }),
      fsp.mkdir(path.join(projectPath, 'scenes'),{ recursive: true }),
      fsp.mkdir(path.join(projectPath, 'database'),{ recursive: true }),
      fsp.mkdir(path.join(projectPath, 'database/migrations'),{ recursive: true }),
      fsp.mkdir(path.join(projectPath, '.nexus'),{ recursive: true }),
    ]);

    // nexus.config.json
    const uuid = crypto.randomUUID();
    const timestamp = new Date().toISOString();
    const config = {
      uuid,
      name,
      description,
      version: __ENGINE_VERSION__,
      createdAt: timestamp,
      updatedAt: timestamp,
      engine: { threeJsVersion: 'latest', renderer: 'WebGL', physics: false },
      build: { platforms: ['windows', 'linux', 'macos'], outputDir: 'build' },
    };
    await Promise.all([
      fsp.writeFile(path.join(projectPath, 'nexus.config.json'), JSON.stringify(config, null, 2)),
  
      // database/schema.prisma (from templates/${template}.schema.prisma)
      fsp.copyFile(path.join(__dirname, `../templates/${template!=='empty'?'empty':template}.schema.prisma`), path.join(projectPath, 'database/schema.prisma')),
  
      // src/main.ts (from templates/${template}.main.ts)
      fsp.copyFile(path.join(__dirname, `../templates/${template!=='empty'?'empty':template}.main.ts`), path.join(projectPath, 'src/main.ts')),
  
      // scenes/default.scene.json (from templates/${template}.default.scene.json)
      fsp.copyFile(path.join(__dirname, `../templates/${template!=='empty'?'empty':template}.default.scene.json`), path.join(projectPath, 'scenes/default.scene.json')),
    ]);

    // Registrar en IDE DB
    const now = new Date();
    await prisma.project.create({
      data: {
        name,
        description,
        path: projectPath,
        createdAt: now,
        updatedAt: now,
        lastOpened: now,
        config: JSON.stringify(config),
      },
    });

    LoggerService.info(`Proyecto creado: ${name} en ${projectPath}`);
    return { success: true, project: { path: projectPath } };
  } catch (error) {
    LoggerService.logError('project:create', error as Error);
    return { success: false, error: (error as Error).message };
  }
});

ipcMain.handle('project:getRecent', async () => {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { lastOpened: 'desc' },
      take: 5,
      select: { name: true, path: true, lastOpened: true },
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

ipcMain.handle('project:open', async (_, projectPath: string) => {
  try {
    const configPath = path.join(projectPath, 'nexus.config.json');
    if (!(await fsp.access(configPath).then(() => true).catch(() => false))) throw new Error('No nexus.config.json');

    const configData = fs.readFileSync(configPath, {encoding: 'utf8'});
    const config = JSON.parse(configData);

    // Validar contra Zod schema (send to renderer for Zod, or do here)
    // Verificar versión: assume current IDE version '0.1.0', check config.version
    if (config.version !== __ENGINE_VERSION__) throw new Error('Versión incompatible');

    // Update lastOpened
    const now = new Date();
    await prisma.project.update({
      where: { path: projectPath },
      data: { lastOpened: now },
    });

    LoggerService.info(`Proyecto abierto: ${projectPath}`);
    return { success: true, data: config };
  } catch (error) {
    LoggerService.logError('project:open', error as Error);
    return { success: false, error: (error as Error).message };
  }
});

ipcMain.handle('fs:selectFolder', async () => { // Manual selection
  try {
    const result = await dialog.showOpenDialog({ properties: ['openDirectory'] });
    if (result.canceled) return { success: false, error: 'Cancelado' };
    return { success: true, data: result.filePaths[0] };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
});