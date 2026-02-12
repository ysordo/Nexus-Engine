import { ipcMain, dialog } from 'electron';
import fs from 'fs/promises';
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
    if (await fs.access(projectPath).then(() => true).catch(() => false)) throw new Error('Proyecto ya existe');

    // Crear directorios
    await fs.mkdir(projectPath, { recursive: true });
    await Promise.all([
      fs.mkdir(path.join(projectPath, 'src'), { recursive: true }),
      fs.mkdir(path.join(projectPath, 'src/components'), { recursive: true }),
      fs.mkdir(path.join(projectPath, 'src/scenes'),{ recursive: true }),
      fs.mkdir(path.join(projectPath, 'src/systems'),{ recursive: true }),
      fs.mkdir(path.join(projectPath, 'assets'),{ recursive: true }),
      fs.mkdir(path.join(projectPath, 'assets/models'),{ recursive: true }),
      fs.mkdir(path.join(projectPath, 'assets/textures'),{ recursive: true }),
      fs.mkdir(path.join(projectPath, 'assets/audio'),{ recursive: true }),
      fs.mkdir(path.join(projectPath, 'assets/shaders'),{ recursive: true }),
      fs.mkdir(path.join(projectPath, 'scenes'),{ recursive: true }),
      fs.mkdir(path.join(projectPath, 'database'),{ recursive: true }),
      fs.mkdir(path.join(projectPath, 'database/migrations'),{ recursive: true }),
      fs.mkdir(path.join(projectPath, '.nexus'),{ recursive: true }),
    ]);

    // nexus.config.json
    const uuid = crypto.randomUUID();
    const timestamp = new Date().toISOString();
    const config = {
      uuid,
      name,
      description,
      version: '0.1.0',
      createdAt: timestamp,
      updatedAt: timestamp,
      engine: { threeJsVersion: 'latest', renderer: 'WebGL', physics: false },
      build: { platforms: ['windows', 'linux', 'macos'], outputDir: 'build' },
    };
    await fs.writeFile(path.join(projectPath, 'nexus.config.json'), JSON.stringify(config, null, 2));

    // database/schema.prisma (from templates/${template}.schema.prisma)
    await fs.copyFile(path.join(__dirname, `../templates/${template!=='empty'?'empty':template}.schema.prisma`), path.join(projectPath, 'database/schema.prisma'));

    // src/main.ts (from templates/${template}.main.ts)
    await fs.copyFile(path.join(__dirname, `../templates/${template!=='empty'?'empty':template}.main.ts`), path.join(projectPath, 'src/main.ts'));

    // scenes/default.scene.json (from templates/${template}.default.scene.json)
    await fs.copyFile(path.join(__dirname, `../templates/${template!=='empty'?'empty':template}.default.scene.json`), path.join(projectPath, 'scenes/default.scene.json'));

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