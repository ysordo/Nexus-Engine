import { contextBridge, ipcRenderer } from 'electron';
import type { IpcRendererEvent } from 'electron';

// Lista blanca de canales permitidos (readonly para inmutabilidad)
const allowedChannels = [
  'app:getVersion', 
  'app:showError', 
  'app:showMessage',
  'log:info',
  'log:warn',
  'log:error',
  'log:debug',
  'path:normalize',
  'path:isInsideProject',
  'fs:selectDirectory',
  'fs:selectFolder',
  'project:create',
  'project:open',
  'project:getRecent',
  'project:save',
] as const;
type AllowedChannel = typeof allowedChannels[number];

// API segura expuesta al renderer
const api = {
  invoke: (channel: AllowedChannel, ...args: unknown[]): Promise<unknown> => {
    if (!allowedChannels.includes(channel)) {
      throw new Error(`Channel "${channel}" not allowed`);
    }
    return ipcRenderer.invoke(channel, ...args);
  },
  on: (channel: AllowedChannel, callback: (event: IpcRendererEvent, ...args: unknown[]) => void) => {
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
  getRecentProjects: () => ipcRenderer.invoke('project:getRecent'),
  openProject: (path: string) => ipcRenderer.invoke('project:open', path),
};

// Exponer API de forma segura
contextBridge.exposeInMainWorld('electronAPI', api);