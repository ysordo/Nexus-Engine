import type { IpcRendererEvent } from 'electron';

export type AllowedChannel = 
  'app:getVersion' | 
  'app:showError' | 
  'app:showMessage' |
  'log:info' |
  'log:warn' |
  'log:error' |
  'log:debug' |
  'fs:selectDirectory' |
  'fs:selectFolder' |
  'project:create' |
  'project:open' |
  'project:getRecent' |
  'project:save';

export interface ElectronAPI {
  invoke: (_channel: AllowedChannel, ...args: unknown[]) => Promise<{ success: boolean; data?: unknown; error?: string }>;
  on: (_channel: AllowedChannel, callback: (_event: IpcRendererEvent, ...args: unknown[]) => void) => void;
  removeAllListeners: (_channel: AllowedChannel) => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}