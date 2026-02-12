import type { IpcRendererEvent } from 'electron';

export type AllowedChannel = 
  'app:getVersion' | 
  'app:showError' | 
  'app:showMessage' |
  'project:getRecent' |
  'project:save' |
  'log:info' |
  'log:warn' |
  'log:error' |
  'log:debug';

export interface ElectronAPI {
  invoke: (channel: AllowedChannel, ...args: any[]) => Promise<{ success: boolean; data?: any; error?: string }>;
  on: (channel: AllowedChannel, callback: (event: IpcRendererEvent, ...args: any[]) => void) => void;
  removeAllListeners: (channel: AllowedChannel) => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}