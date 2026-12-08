
import {
  useEffect,
  lazy,
  Suspense
} from 'react';

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import MainLayout from './layouts/MainLayout';

import { useHomeStore } from './store/homeStore';

import {
  startBackend,
  stopBackend
} from './services/backend';

import './styles/modules.css';

const Dashboard = lazy(
  () => import('./pages/Dashboard')
);

const FloorPlan = lazy(
  () => import('./pages/FloorPlan')
);

const Devices = lazy(
  () => import('./pages/Devices')
);

const Lighting = lazy(
  () => import('./pages/Lighting')
);

const Climate = lazy(
  () => import('./pages/Climate')
);

const Security = lazy(
  () => import('./pages/Security')
);

const Automation = lazy(
  () => import('./pages/Automation')
);

const Scenes = lazy(
  () => import('./pages/Scenes')
);

const Analytics = lazy(
  () => import('./pages/Analytics')
);

const Activity = lazy(
  () => import('./pages/Activity')
);

const Settings = lazy(
  () => import('./pages/Settings')
);

export default function App() {
  const theme = useHomeStore(
    state => state.settings.theme
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    startBackend();

    return () => {
      stopBackend();
    };
  }, []);

  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <div className="panel">
            Uygulama yükleniyor...
          </div>
        }
      >
        <Routes>
          <Route element={<MainLayout />}>

            <Route
              index
              element={<Dashboard />}
            />

            <Route
              path="floor-plan"
              element={<FloorPlan />}
            />

            <Route
              path="devices"
              element={<Devices />}
            />

            <Route
              path="lighting"
              element={<Lighting />}
            />

            <Route
              path="climate"
              element={<Climate />}
            />

            <Route
              path="security"
              element={<Security />}
            />

            <Route
              path="automation"
              element={<Automation />}
            />

            <Route
              path="scenes"
              element={<Scenes />}
            />

            <Route
              path="analytics"
              element={<Analytics />}
            />

            <Route
              path="activity"
              element={<Activity />}
            />

            <Route
              path="settings"
              element={<Settings />}
            />

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
