import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import { ActivityLogs } from './pages/ActivityLogs';
import { Containers } from './pages/Containers';
import { Dashboard } from './pages/Dashboard';
import { Deployments } from './pages/Deployments';
import { Infrastructure } from './pages/Infrastructure';
import { Landing } from './pages/Landing';
import { Projects } from './pages/Projects';
import { Settings } from './pages/Settings';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />

          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="projects" element={<Projects />} />
            <Route path="deployments" element={<Deployments />} />
            <Route path="containers" element={<Containers />} />
            <Route path="infrastructure" element={<Infrastructure />} />
            <Route path="activity" element={<ActivityLogs />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
