import { contextBridge, ipcRenderer } from 'electron';
import type { IpcRendererEvent } from 'electron';

// Lista blanca de canales permitidos (readonly para inmutabilidad)
const allowedChannels = [
  'app:getVersion', 
  'app:showError', 
  'app:showMessage',
  'project:getRecent',
  'project:save',
  'log:info',
  'log:warn',
  'log:error',
  'log:debug',
  'path:normalize',
  'path:isInsideProject'
] as const;
type AllowedChannel = typeof allowedChannels[number];

// API segura expuesta al renderer
const api = {
  invoke: (channel: AllowedChannel, ...args: any[]): Promise<any> => {
    if (!allowedChannels.includes(channel)) {
      throw new Error(`Channel "${channel}" not allowed`);
    }
    return ipcRenderer.invoke(channel, ...args);
  },
  on: (channel: AllowedChannel, callback: (event: IpcRendererEvent, ...args: any[]) => void) => {
    if (!allowedChannels.includes(channel)) {
      throw new Error(`Channel "${channel}" not allowed`);
    }
    ipcRenderer.on(channel, callback);
  },
  removeAllListeners: (channel: AllowedChannel) => {
    if (!allowedChannels.includes(channel)) {
      throw new Error(`Channel "${channel}" not allowed`);
    }
    ipcRenderer.removeAllListeners(channel);
  },
};

// Exponer API de forma segura
contextBridge.exposeInMainWorld('electronAPI', api);