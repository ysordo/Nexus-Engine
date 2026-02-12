import { AllowedChannel } from '@/types/electron.d';

let logs: { level: string; message: string; timestamp: string }[] = [];

// Función para enviar log a main via IPC
const sendLogToMain = async (channel: AllowedChannel, message: string) => {
  if (window.electronAPI?.invoke) {
    await window.electronAPI.invoke(channel, message);
  } else {
    console.warn('electronAPI no disponible, log no enviado:', channel, message);
  }
};

export const logger = {
  error: (message: string, error?: Error) => {
    console.error(message, error);
    logs.push({ level: 'error', message: `${message} ${error?.stack || ''}`, timestamp: new Date().toISOString() });
    sendLogToMain('log:error', message);
  },
  warn: (message: string) => {
    console.warn(message);
    logs.push({ level: 'warn', message, timestamp: new Date().toISOString() });
    sendLogToMain('log:warn', message);
  },
  info: (message: string) => {
    console.info(message);
    logs.push({ level: 'info', message, timestamp: new Date().toISOString() });
    sendLogToMain('log:info', message);
  },
  debug: (message: string) => {
    console.debug(message);
    logs.push({ level: 'debug', message, timestamp: new Date().toISOString() });
    sendLogToMain('log:debug', message);
  },
  getLogs: () => logs, // Para UI consola virtual
  clearLogs: () => { logs = []; },
};