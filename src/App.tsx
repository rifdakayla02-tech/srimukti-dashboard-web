import { GlobalModals } from './components/GlobalModals';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { useApp } from './context/AppContext';
import { BerandaPage } from './pages/BerandaPage';
import { ForumPage } from './pages/ForumPage';
import { KalenderPage } from './pages/KalenderPage';
import { LoginPage } from './pages/LoginPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { MenuIotPage } from './pages/MenuIotPage';

export function App() {
  const { isAuthenticated, activePage } = useApp();

  if (!isAuthenticated) {
    return (
      <>
        <LoginPage />
        <GlobalModals />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#E8EEE9] flex gap-[16px] lg:gap-[24px] items-start p-[14px] sm:p-[20px] lg:p-[24px] pb-[88px] md:pb-[24px] max-w-[1480px] mx-auto">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col gap-[20px] w-full">
        <Header />
        <main className="w-full">
          {activePage === 'beranda' && <BerandaPage />}
          {activePage === 'iot' && <MenuIotPage />}
          {activePage === 'marketplace' && <MarketplacePage />}
          {activePage === 'kalender' && <KalenderPage />}
          {activePage === 'forum' && <ForumPage />}
        </main>
      </div>
      <GlobalModals />
    </div>
  );
}

export default App;
