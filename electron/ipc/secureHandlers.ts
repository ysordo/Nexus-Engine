import { ipcMain } from 'electron';
import path from 'path';


ipcMain.handle('path:normalize', async (_, filePath: string) => {
  try {
    return { success: true, data: path.normalize(filePath).replace(/\\/g, '/') };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
});

ipcMain.handle('path:isInsideProject', async (_, filePath: string, projectRoot: string) => {
  try {
    const absoluteFilePath = path.resolve(filePath);
    const absoluteProjectRoot = path.resolve(projectRoot);

    const isInside =
      absoluteFilePath === absoluteProjectRoot ||
      absoluteFilePath.startsWith(absoluteProjectRoot + path.sep);

    return { success: true, data: isInside };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
});