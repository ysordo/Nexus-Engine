import { LoggerService } from "@electron/services/LoggerService";
import { ipcMain } from "electron";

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