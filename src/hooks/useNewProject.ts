import { useState } from 'react';
import { logger } from '@/utils/logger';

export const useNewProject = () => {
  const [showModal, setShowModal] = useState(false);

  const handleCreate = (form: { name: string; description?: string; location: string; template: string }) => {
    logger.info('Proyecto creado', form);
    setShowModal(false);
    // Refresh lista recientes o abrir proyecto
  };

  return { showModal, setShowModal, handleCreate };
};