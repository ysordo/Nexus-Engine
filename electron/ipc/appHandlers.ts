import { win } from "@electron/main";
import Electron, { app, dialog, ipcMain } from "electron";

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