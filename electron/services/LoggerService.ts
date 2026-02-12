import log from 'electron-log';
import { app } from 'electron';
import path from 'node:path';

log.transports.file.resolvePathFn = () => path.join(app.getPath('userData'), 'logs/nexus-engine.log');
log.transports.file.level = 'info';
log.transports.console.level = 'debug'; // Para dev

export const LoggerService = {
  error: (message: string, error?: Error) => {
    log.error(message, error ? error.stack : '');
  },
  warn: (message: string) => {
    log.warn(message);
  },
  info: (message: string) => {
    log.info(message);
  },
  debug: (message: string) => {
    log.debug(message);
  },
  logProjectAction: (projectId: string, action: string, details?: unknown) => {
    log.info(`Project ${projectId}: ${action}`, details);
  },
  logError: (context: string, error: Error) => {
    log.error(`Error in ${context}: ${error.message}`, error.stack);
  },
  logPerformance: (operation: string, duration: number) => {
    log.info(`Performance: ${operation} took ${duration}ms`);
  },
};