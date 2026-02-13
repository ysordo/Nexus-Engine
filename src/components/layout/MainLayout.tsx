import { useProjectStore } from '@/stores/projectStore';
import React from 'react';

const MainLayout = ({children}: {children: React.ReactNode}) => {
  const { layoutState } = useProjectStore(); // Remove unused

  const handleOpenProject = async () => {
    const response = await window.electronAPI.invoke('fs:selectFolder');
    if (response.success) {
      // Call open logic
    }
  };

  return (
    <div className="panels">
      {layoutState.panels.left && <div className='left'>Explorador de Archivos</div>}
      <div className='viewport-3d'>
        Viewport 3D
        {children}
      </div>
      {layoutState.panels.right && <div className='right'>Árbol de Escena / Inspector</div>}
      {layoutState.panels.bottom && <div className='bottom'>Consola</div>}
      <button className='btn' onClick={handleOpenProject}>{"File > Open Project"}</button>
    </div>
  );
};

export default MainLayout;