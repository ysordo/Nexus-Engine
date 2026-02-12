import { useNewProject } from '@/hooks/useNewProject';
import NewProjectModal from '@/components/modals/NewProjectModal';

function App() {
  const { showModal, setShowModal, handleCreate } = useNewProject();

  return (
    <div>
      <button onClick={() => setShowModal(true)}>Nuevo Proyecto</button>
      {showModal && <NewProjectModal onClose={() => setShowModal(false)} onCreate={handleCreate} />}
    </div>
  );
}
export default App;