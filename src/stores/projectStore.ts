import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nexusConfigSchema } from '@/utils/validators'; // Zod schema from TARE A 1.1

interface ProjectState {
  currentProject: unknown | null; // Type with interface NexusConfig
  layoutState: { panels: { left: boolean; right: boolean; bottom: boolean } }; // Bonus persist layout
  openProject: (config: unknown) => void;
  closeProject: () => void;
  updateLayout: (newLayout: ProjectState['layoutState']['panels']) => void;
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set) => ({
      currentProject: null,
      layoutState: { panels: { left: true, right: true, bottom: true } },
      openProject: (config) => {
        const validated = nexusConfigSchema.safeParse(config);
        if (!validated.success) throw new Error('Invalid config');
        set({ currentProject: validated.data });
      },
      closeProject: () => set({ currentProject: null }),
      updateLayout: (newLayout) => set((state) => ({ layoutState: { ...state.layoutState, panels: newLayout } })),
    }),
    {
      name: 'project-storage',
    }
  )
);