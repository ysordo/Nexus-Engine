import {
  Routes,
  Route,
  useNavigate,
} from "react-router-dom";
import App from "@/App.tsx";
import WelcomeScreen from "@/components/screens/WelcomeScreen";
import MainLayout from "@/components/layout/MainLayout";

const AppRoutes = () => {
  const navigate = useNavigate();
  return (
    
        <Routes>
          <Route
            path="/"
            element={
              <WelcomeScreen
                onOpenProject={(path) =>
                  navigate(`/project/${encodeURIComponent(path)}`)
                }
              />
            }
          />
          <Route
            path="/project/:path*"
            element={
              <MainLayout>
                <App />
              </MainLayout>
            }
          />
        </Routes>
  );
};
export default AppRoutes;
