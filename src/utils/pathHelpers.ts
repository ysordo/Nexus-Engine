export const normalizePath = (filePath: string) => filePath.replace(/\\/g, '/');

const r = (str: string): string =>
  '/' + str.replace(/\\/g, '/')
    .split('/')
    .filter(Boolean)
    .reduce<string[]>((acc, seg) => seg === '..' ? acc.slice(0, -1) : [...acc, seg], [])
    .join('/');

export const isPathInsideProject = (filePath: string, projectRoot: string) => (filePath = r(filePath), projectRoot = r(projectRoot), filePath === projectRoot || filePath.startsWith(projectRoot + '/'));

export const getFileExtension = (filePath: string) => filePath.split('.').pop() || '';

export const getFileName = (filePath: string) => filePath.split('/').pop()?.replace(`.${getFileExtension(filePath)}`, '') || '';