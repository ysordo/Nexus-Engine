import { useEffect } from "react";
import { useProjectStore } from "@/stores/projectStore";
import { logger } from "@/utils/logger";
import { useParams } from "react-router-dom";

function App() {
  const { path: encodedPath } = useParams();
  const projectPath = encodedPath ? decodeURIComponent(encodedPath) : "";
  const { currentProject, openProject } = useProjectStore();

  useEffect(() => {
    if (projectPath) {
      const loadProject = async () => {
        const response = await window.electronAPI.invoke(
          "project:open",
          projectPath,
        );
        if (response.success) {
          logger.info("Get data", response.data);
          openProject(response.data);
        } else {
          logger.error("Error abriendo proyecto", new Error(response.error));
          window.location.href = "/";
        }
      };
      loadProject();
    }
  }, [projectPath, openProject]); // Add dep

  return <div>
    Resto UI
    {JSON.stringify(currentProject, undefined, 4)}
    </div>; // Add return
}

export default App;
