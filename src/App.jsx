import { useEffect, useState } from 'react';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import FavoritPage from './pages/FavoritPage';
import ProfilPage from './pages/ProfilPage';
import TripForm from './components/trips/TripForm';
import TripDetailPage from './pages/TripDetailPage';
import BottomNav from './components/nav/BottomNav';
import { useTheme } from './hooks/useTheme';
import { startReminders } from './services/reminders';
import { useA11y } from './hooks/useA11y';

export default function App() {
  const [tab, setTab] = useState('home');
  const [view, setView] = useState(null); // null | { name: 'new' } | { name: 'trip', id }
  const { theme, toggle } = useTheme();
  const [a11y, setA11y] = useA11y();

  useEffect(() => {
    const id = startReminders();
    return () => clearInterval(id);
  }, []);

  if (view?.name === 'new') {
    return <TripForm onSaved={(id) => setView({ name: 'trip', id })} onCancel={() => setView(null)} />;
  }

  if (view?.name === 'trip') {
    return (
      <TripDetailPage
        tripId={view.id}
        onBack={() => setView(null)}
        onDeleted={() => setView(null)}
      />
    );
  }

  const openTrip = (id) => setView({ name: 'trip', id });

  let page;
  switch (tab) {
    case 'search':
      page = <SearchPage onOpenTrip={openTrip} />;
      break;
    case 'favorit':
      page = <FavoritPage onOpenTrip={openTrip} />;
      break;
    case 'profil':
      page = <ProfilPage theme={theme} onToggle={toggle} a11y={a11y} setA11y={setA11y} />;
      break;
    default:
      page = <HomePage onNewTrip={() => setView({ name: 'new' })} onOpenTrip={openTrip} />;
  }

  return (
    <>
      {page}
      <BottomNav active={tab} onChange={setTab} />
    </>
  );
}
