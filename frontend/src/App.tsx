import FloorPlan from './pages/FloorPlan';
import Devices from './pages/Devices';
import { useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route
} from 'react-router-dom';

import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';

import {
  startSimulation,
  stopSimulation
} from './services/simulation';

function ComingSoon({ title }: { title: string }) {
  return (
    <div className="panel">
      <h1>{title}</h1>
      <p className="muted">
        Bu modül geliştirme aşamasındadır.
      </p>
    </div>
  );
}

export default function App() {
  useEffect(() => {
    startSimulation();

    return () => stopSimulation();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Dashboard />} />

          <Route path="floor-plan" element={<FloorPlan />} />          
          <Route path="devices" element={<Devices />} />          <Route path="lighting" element={<ComingSoon title="Aydınlatma" />} />
          <Route path="climate" element={<ComingSoon title="İklim Kontrolü" />} />
          <Route path="security" element={<ComingSoon title="Güvenlik" />} />
          <Route path="automation" element={<ComingSoon title="Otomasyon" />} />
          <Route path="scenes" element={<ComingSoon title="Senaryolar" />} />
          <Route path="analytics" element={<ComingSoon title="Analizler" />} />
          <Route path="activity" element={<ComingSoon title="Olay Geçmişi" />} />
          <Route path="settings" element={<ComingSoon title="Ayarlar" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
