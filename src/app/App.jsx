import { Navigate, Route, Routes } from 'react-router-dom';
import { ROUTES } from '../config/paths.js';
import ControlPlanePage from '../features/control-plane/ControlPlanePage.jsx';
import AnalyticsAccessPage from '../features/analytics/AnalyticsAccessPage.jsx';

/**
 * Top-level router. Each screen lives in its own feature folder; this file
 * only maps paths to screens.
 */
export default function App() {
  return (
    <div className="app-shell">
      <Routes>
        <Route path={ROUTES.controlPlane} element={<ControlPlanePage />} />
        <Route path={ROUTES.analytics} element={<AnalyticsAccessPage />} />
        <Route path="*" element={<Navigate to={ROUTES.controlPlane} replace />} />
      </Routes>
    </div>
  );
}
