import { useEffect, useState } from 'react';
import { formatRelativeDate } from '@/utils/formatters';
import { logger } from '@/utils/logger';

interface Project {
  id: string;
  name: string;
  path: string;
  lastOpened: string;
}

const WelcomeScreen = ({ onOpenProject }: { onOpenProject: (path: string) => void }) => {
  const [recentProjects, setRecentProjects] = useState<Project[]>([]);

  useEffect(() => {
    window.electronAPI.invoke('project:getRecent').then(response=> {
      if (response.success) {
        logger.info('Get data project', response.data);
        setRecentProjects(response.data as Project[]);
      } else {
        logger.error('Get Recent error', new Error(response.error));
      }

    });
  }, []);

  const handleManualOpen = async () => {
    const response = await window.electronAPI.invoke('fs:selectFolder');
    if (response.success) {
      onOpenProject(response.data as string);
    } else {
      logger.error('Open Project error', new Error(response.error));
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-4xl mb-4">Bienvenido a Nexus Engine</h1>
      <button onClick={handleManualOpen} className="p-2 bg-blue-500 text-white">Abrir Proyecto</button>
      <h2 className="text-2xl mt-8">Proyectos Recientes</h2>
      <ul>
        {recentProjects.map((proj) => (
          <li key={proj.id} onClick={() => onOpenProject(proj.path)} className="cursor-pointer">
            {proj.name} - {proj?.lastOpened && formatRelativeDate(proj.lastOpened)}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default WelcomeScreen;