import { useState } from 'react';
import { logger } from './utils/logger';
import { formatRelativeDate, formatFileSize, formatDuration } from './utils/formatters';
import { projectNameSchema } from './utils/validators';
import { normalizePath, isPathInsideProject } from './utils/pathHelpers';

function App() {
  const [message, setMessage] = useState<string>('');

  const testLogging = () => {
    logger.info('Test info log');
    logger.warn('Test warn log');
    logger.error('Test error log', new Error('Sample error'));
    logger.debug('Test debug log');
    setMessage('Logs enviados. Verificar archivo en userData/logs/');
  };

  const testValidators = () => {
    const validName = 'my-project_1';
    const invalidName = 'my/project';
    console.log('Valid name:', projectNameSchema.safeParse(validName));
    console.log('Invalid name:', projectNameSchema.safeParse(invalidName));
    setMessage('Ver consola para resultados de validación' + JSON.stringify({
      [validName]: projectNameSchema.safeParse(validName),
      [invalidName]: projectNameSchema.safeParse(invalidName)
    }));
  };

  const testPathHelpers = () => {
    const projectRoot = '/projects/my-project';
    const safePath = normalizePath('/projects/my-project/assets/model.glb');
    const unsafePath = normalizePath('/projects/my-project/../secret.txt');
    console.log('Safe:', isPathInsideProject(safePath, projectRoot)); // true
    console.log('Unsafe:', isPathInsideProject(unsafePath, projectRoot)); // false
    setMessage('Ver consola para resultados de paths' + JSON.stringify({
      projectRoot,
      [safePath]: isPathInsideProject(safePath, projectRoot),
      [unsafePath]: isPathInsideProject(unsafePath, projectRoot),
      safePath: safePath.substring(projectRoot.length),
      unsafePath: unsafePath.substring(projectRoot.length),
    }));
  };

  const testFormatters = () => {
    const date = new Date(Date.now() - 3600000).toISOString(); // 1 hora atrás
    console.log('Relative date:', formatRelativeDate(date));
    console.log('File size:', formatFileSize(1024 * 1024 * 5)); // 5 MB
    console.log('Duration:', formatDuration(120000)); // 2min
    setMessage('Ver consola para resultados de formatters'+ JSON.stringify({
      relative_date: formatRelativeDate(date),
      file_size: formatFileSize(1024 * 1024 * 1024 * 1024 * 5 ),
      duration_format: formatDuration(120000)
    }));
  };

  return (
    <div className="text-center p-4">
      <h1 className="text-4xl font-bold">Nexus Engine - Logging & Utils Setup</h1>
      <button className="m-2 p-2 bg-blue-500 text-white" onClick={testLogging}>Test Logging</button>
      <button className="m-2 p-2 bg-green-500 text-white" onClick={testValidators}>Test Validators</button>
      <button className="m-2 p-2 bg-yellow-500 text-white" onClick={testPathHelpers}>Test Path Helpers</button>
      <button className="m-2 p-2 bg-purple-500 text-white" onClick={testFormatters}>Test Formatters</button>
      <p>Message: {message}</p>
    </div>
  );
}

export default App;