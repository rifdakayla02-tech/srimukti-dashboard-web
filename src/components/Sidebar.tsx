import React from 'react';
import { useApp } from '../context/AppContext';
import { NavPage } from '../types/srimukti';

interface NavItemConfig {
  id: NavPage;
  label: string;
  activeIcon: string;
  inactiveIcon: string;
}

const NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'beranda',
    label: 'Beranda',
    activeIcon: '/assets/figma/088304e88c2d6eff.svg',
    inactiveIcon: '/assets/figma/d2f148e243d7f262.svg',
  },
  {
    id: 'iot',
    label: 'Menu IoT',
    activeIcon: '/assets/figma/005d34cd8810b2ea.svg',
    inactiveIcon: '/assets/figma/a03373a3541c4218.svg',
  },
  {
    id: 'marketplace',
    label: 'Marketplace',
    activeIcon: '/assets/figma/8af37ee94c610c7a.svg',
    inactiveIcon: '/assets/figma/89e0421abd1333cf.svg',
  },
  {
    id: 'kalender',
    label: 'Kalender',
    activeIcon: '/assets/figma/6da29434cce09472.svg',
    inactiveIcon: '/assets/figma/6da29434cce09472.svg',
  },
  {
    id: 'forum',
    label: 'Forum',
    activeIcon: '/assets/figma/64419d9927a0f016.svg',
    inactiveIcon: '/assets/figma/64419d9927a0f016.svg',
  },
];

export const Sidebar: React.FC = () => {
  const {
    activePage,
    setActivePage,
    setIsSettingsOpen,
    setIsProfileOpen,
    cart,
  } = useApp();

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <>
      {/* Desktop & Tablet Sidebar */}
      <aside
        aria-label="Navigasi utama"
        className="hidden md:flex flex-col items-center justify-between py-[4px] shrink-0 w-[72px] lg:w-[76px] sticky top-[24px] h-[calc(100vh-48px)]"
      >
        <div className="flex flex-col gap-[14px] items-center">
          <button
            type="button"
            onClick={() => setActivePage('beranda')}
            title="Srimukti Dashboard"
            className="bg-[#1FA155] flex items-center justify-center rounded-[23px] size-[46px] hover:brightness-95 transition cursor-pointer"
          >
            <img
              src="/assets/figma/3489f7341beb4e4a.svg"
              alt="Logo Srimukti"
              width={22}
              height={22}
              className="w-[22px] h-[22px]"
            />
          </button>

          <div className="h-[6px] w-px" />

          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            const useInvert = isActive && (item.id === 'kalender' || item.id === 'forum');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePage(item.id)}
                className="group flex flex-col gap-[5px] items-center cursor-pointer focus:outline-none"
              >
                <div
                  className={`relative flex items-center justify-center rounded-[18px] size-[54px] transition ${
                    isActive
                      ? 'bg-[#1FA155]'
                      : 'bg-white shadow-card group-hover:bg-[#F4F7F5]'
                  }`}
                >
                  <img
                    src={isActive ? item.activeIcon : item.inactiveIcon}
                    alt=""
                    width={22}
                    height={22}
                    className={`w-[22px] h-[22px] ${useInvert ? 'brightness-0 invert' : ''}`}
                  />
                  {item.id === 'marketplace' && cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#14281C] text-white text-[10px] font-semibold flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[11px] whitespace-nowrap transition ${
                    isActive
                      ? 'font-semibold text-[#15803D]'
                      : 'font-medium text-[#77837C] group-hover:text-[#17211B]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-[10px] items-center">
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            title="Pengaturan"
            aria-label="Pengaturan"
            className="bg-white flex items-center justify-center rounded-[16px] shadow-card size-[46px] hover:bg-[#F4F7F5] transition cursor-pointer"
          >
            <img
              src="/assets/figma/e67c98b651dd0d4a.svg"
              alt=""
              width={20}
              height={20}
              className="w-[20px] h-[20px]"
            />
          </button>
          <button
            type="button"
            onClick={() => setIsProfileOpen(true)}
            title="Profil Akun"
            aria-label="Profil Akun"
            className="bg-white flex items-center justify-center rounded-[16px] shadow-card size-[46px] hover:bg-[#F4F7F5] transition cursor-pointer"
          >
            <img
              src="/assets/figma/f0f10a84605a71cd.svg"
              alt=""
              width={20}
              height={20}
              className="w-[20px] h-[20px]"
            />
          </button>
        </div>
      </aside>

      {/* Mobile Sticky Bottom Navigation */}
      <nav
        aria-label="Navigasi seluler"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E3E9E5] px-2 py-2 flex items-center justify-around shadow-[0_-4px_20px_rgba(23,51,33,0.06)]"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activePage === item.id;
          const useInvert = isActive && (item.id === 'kalender' || item.id === 'forum');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActivePage(item.id)}
              className="flex flex-col items-center gap-1 px-2 py-1 rounded-[12px] cursor-pointer"
            >
              <div
                className={`relative flex items-center justify-center rounded-[12px] size-[34px] transition ${
                  isActive ? 'bg-[#1FA155]' : 'bg-transparent'
                }`}
              >
                <img
                  src={isActive ? item.activeIcon : item.inactiveIcon}
                  alt=""
                  width={18}
                  height={18}
                  className={`w-[18px] h-[18px] ${useInvert ? 'brightness-0 invert' : ''}`}
                />
                {item.id === 'marketplace' && cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#14281C] text-white text-[9px] font-semibold flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] ${
                  isActive ? 'font-semibold text-[#15803D]' : 'font-medium text-[#77837C]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
