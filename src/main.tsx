import { BrowserRouter as Router } from "react-router-dom";
import React from "react";
import ReactDOM from "react-dom/client";
import AppRoutes from "@/routes/AppRoutes";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary.tsx";

import './index.css'

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <Router>
        <AppRoutes />
      </Router>
    </ErrorBoundary>
  </React.StrictMode>,
);
