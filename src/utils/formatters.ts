import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale'; // Para español, ajusta si es necesario

export const formatRelativeDate = (dateStr: string) => {
  return dateStr && formatDistanceToNow(new Date(dateStr), { addSuffix: true, locale: es }); // "hace 2 horas"
};

export const formatFileSize = (bytes: number): string => {
  if (!bytes) return '0 Bytes';
  const units = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${parseFloat((bytes / 1024 ** i).toFixed(2))} ${units[i]}`;
};

export const formatDuration = (ms: number) => {
  const units = [
    { label: 'ms', divisor: 1, threshold: 1000 },
    { label: 's', divisor: 1000, threshold: 60000 },
    { label: 'min', divisor: 60000, threshold: 3600000 },
    { label: 'h', divisor: 3600000, threshold: Infinity },
  ];
  const unit = units.find(u => ms < u.threshold)!;
  return `${(ms / unit.divisor).toFixed(2)}${unit.label}`;
};