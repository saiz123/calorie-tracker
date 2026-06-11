import { useEffect, useState } from 'react';
import { DashboardPage } from './pages/DashboardPage';
import { LoginForm } from './components/LoginForm';
import { api, clearToken } from './lib/api';

function hasToken() {
  return Boolean(localStorage.getItem('calorie-tracker-token'));
}

export default function App() {
  const [authenticated, setAuthenticated] = useState(hasToken());
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!authenticated) {
      setChecked(true);
      return;
    }

    api.getSettings()
      .then(() => setAuthenticated(true))
      .catch(() => {
        clearToken();
        setAuthenticated(false);
      })
      .finally(() => setChecked(true));
  }, [authenticated]);

  if (!checked) {
    return <div className="flex min-h-screen items-center justify-center bg-ink text-nord4">Loading...</div>;
  }

  if (!authenticated) {
    return <LoginForm onSuccess={() => setAuthenticated(true)} />;
  }

  return <DashboardPage />;
}
