
import {
  useEffect,
  useState,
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
  stopBackend, getAccessKey, setAccessKey, request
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

function OriginalApplication() {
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

export default function App() {
  const [ready, setReady] = useState(false);
  const [key, setKey] = useState(getAccessKey());
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  async function login(value:string) {
    setLoading(true); setAccessKey(value.trim());
    try { await request('status'); setReady(true); setError(''); }
    catch(e) { setError(e instanceof Error ? e.message : 'Bağlantı kurulamadı.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { if(getAccessKey()) void login(getAccessKey()); }, []);
  if(ready) return <OriginalApplication />;
  return <main className="access-screen"><form className="panel access-form" onSubmit={e=>{e.preventDefault();void login(key);}}>
    <div className="brand-icon access-icon">SH</div>
    <h1>SmartHome IoT</h1>
    <p className="muted">Kontrol merkezinin Terminal ekranındaki erişim kodunu gir.</p>
    <label htmlFor="access-key">Erişim kodu</label>
    <input id="access-key" type="password" required value={key} onChange={e=>setKey(e.target.value)} autoComplete="current-password" />
    <button className="module-button" type="submit" disabled={loading}>{loading?'Bağlanıyor…':'Bağlan'}</button>
    {error && <p className="danger" role="alert">{error}</p>}
  </form></main>;
}
