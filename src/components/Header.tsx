import React, { useEffect, useRef, useState } from 'react';
import { Check, MapPin, Settings, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Header: React.FC = () => {
  const {
    activePage,
    setActivePage,
    activeLand,
    lands,
    setActiveLandId,
    alerts,
    setIsAlertsOpen,
    setIsProfileOpen,
    setIsSettingsOpen,
    user,
    globalSearch,
    setGlobalSearch,
    news,
    products,
    devices,
    forumTopics,
  } = useApp();

  const [landDropdownOpen, setLandDropdownOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLandDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unresolvedCount = alerts.filter((a) => !a.resolved).length;

  const headerMeta: Record<string, { title: string; subtitle: string; placeholder: string }> = {
    beranda: {
      title: 'Monitoring Lahan',
      subtitle: `${activeLand.name} · Minggu, 1 November 2026 · 22.30 WIB`,
      placeholder: 'Cari berita, forum, atau produk',
    },
    iot: {
      title: 'Menu IoT',
      subtitle: `Sensor, kamera, dan kontrol perangkat · ${activeLand.name}`,
      placeholder: 'Cari berita, forum, atau produk',
    },
    marketplace: {
      title: 'Marketplace',
      subtitle: 'Perangkat IoT resmi Srimukti untuk memantau sawah',
      placeholder: 'Cari perangkat IoT',
    },
    kalender: {
      title: 'Kalender Tanam',
      subtitle: `Jadwal kegiatan tani & pengingat musim · ${activeLand.name}`,
      placeholder: 'Cari kegiatan tanam atau berita',
    },
    forum: {
      title: 'Forum Petani',
      subtitle: 'Ruang diskusi antar petani, penyuluh & pengguna IoT',
      placeholder: 'Cari topik diskusi petani',
    },
  };

  const currentMeta = headerMeta[activePage] ?? headerMeta.beranda;

  const q = globalSearch.trim().toLowerCase();
  const showGlobalResults = searchFocused && q.length >= 2 && activePage !== 'marketplace' && activePage !== 'forum';

  const matchedProducts = q ? products.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 3) : [];
  const matchedNews = q ? news.filter((n) => n.title.toLowerCase().includes(q)).slice(0, 3) : [];
  const matchedDevices = q
    ? devices.filter((d) => d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q)).slice(0, 3)
    : [];
  const matchedForum = q ? forumTopics.filter((f) => f.title.toLowerCase().includes(q)).slice(0, 2) : [];

  return (
    <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 w-full">
      {/* Left title + mobile quick actions */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActivePage('beranda')}
            className="md:hidden bg-[#1FA155] flex items-center justify-center rounded-full size-[38px] shrink-0"
          >
            <img
              src="/assets/figma/3489f7341beb4e4a.svg"
              alt="Srimukti"
              width={18}
              height={18}
              className="w-[18px] h-[18px]"
            />
          </button>
          <div className="flex flex-col gap-[2px]">
            <h1 className="font-medium text-[#17211B] text-[22px] sm:text-[26px] leading-tight">
              {currentMeta.title}
            </h1>
            <p className="font-normal text-[#77837C] text-[12px] leading-tight">
              {currentMeta.subtitle}
            </p>
          </div>
        </div>

        {/* Mobile settings & avatar */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            aria-label="Pengaturan"
            className="bg-white rounded-full size-[38px] shadow-card flex items-center justify-center text-[#3A4A40]"
          >
            <Settings className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsProfileOpen(true)}
            className="bg-[#15803D] rounded-full size-[38px] flex items-center justify-center text-white font-semibold text-[14px]"
          >
            {user.avatarInitial}
          </button>
        </div>
      </div>

      {/* Right Action Bar */}
      <div className="flex flex-wrap items-center gap-[10px]">
        {/* Global Search */}
        <div ref={searchRef} className="relative flex-1 sm:flex-initial min-w-[200px] sm:w-[250px]">
          <div className="bg-white flex gap-[8px] h-[44px] items-center px-[16px] rounded-[22px] shadow-card w-full focus-within:ring-2 focus-within:ring-[#1FA155]/30 transition">
            <img
              src="/assets/figma/d2946ff9bd0579d3.svg"
              alt=""
              width={16}
              height={16}
              className="w-[16px] h-[16px] shrink-0"
            />
            <input
              type="text"
              value={globalSearch}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder={currentMeta.placeholder}
              className="w-full bg-transparent text-[12px] text-[#17211B] placeholder:text-[#77837C] focus:outline-none"
            />
            {globalSearch && (
              <button
                type="button"
                onClick={() => setGlobalSearch('')}
                aria-label="Hapus pencarian"
                className="text-[#77837C] hover:text-[#17211B] cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {showGlobalResults && (
            <div className="absolute left-0 right-0 top-[52px] z-50 bg-white rounded-[20px] shadow-lg border border-[#E3E9E5] p-3 space-y-2 max-h-[340px] overflow-y-auto">
              <p className="text-[11px] font-semibold text-[#77837C] px-1">
                Hasil pencarian "{globalSearch}"
              </p>
              {matchedProducts.length === 0 &&
                matchedNews.length === 0 &&
                matchedDevices.length === 0 &&
                matchedForum.length === 0 && (
                  <p className="text-[12px] text-[#77837C] px-1 py-2">
                    Tidak ada hasil yang cocok.
                  </p>
                )}
              {matchedDevices.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setActivePage('iot');
                    setSearchFocused(false);
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-[12px] hover:bg-[#F4F7F5] flex items-center justify-between cursor-pointer"
                >
                  <div>
                    <p className="text-[12px] font-semibold text-[#17211B]">{d.name}</p>
                    <p className="text-[11px] text-[#77837C]">{d.code} · Menu IoT</p>
                  </div>
                  <span className="text-[10px] font-medium text-[#15803D] bg-[#E3F4E9] px-2 py-0.5 rounded-full">
                    IoT
                  </span>
                </button>
              ))}
              {matchedProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setActivePage('marketplace');
                    setSearchFocused(false);
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-[12px] hover:bg-[#F4F7F5] flex items-center justify-between cursor-pointer"
                >
                  <div>
                    <p className="text-[12px] font-semibold text-[#17211B]">{p.name}</p>
                    <p className="text-[11px] text-[#77837C]">{p.subtitle}</p>
                  </div>
                  <span className="text-[10px] font-medium text-[#15803D] bg-[#E3F4E9] px-2 py-0.5 rounded-full">
                    Produk
                  </span>
                </button>
              ))}
              {matchedNews.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setActivePage('beranda');
                    setSearchFocused(false);
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-[12px] hover:bg-[#F4F7F5] cursor-pointer"
                >
                  <p className="text-[12px] font-semibold text-[#17211B] line-clamp-1">{n.title}</p>
                  <p className="text-[11px] text-[#1FA155]">{n.source} · Berita</p>
                </button>
              ))}
              {matchedForum.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setActivePage('forum');
                    setSearchFocused(false);
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-[12px] hover:bg-[#F4F7F5] cursor-pointer"
                >
                  <p className="text-[12px] font-semibold text-[#17211B] line-clamp-1">{f.title}</p>
                  <p className="text-[11px] text-[#77837C]">{f.category} · Forum</p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Land Dropdown */}
        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setLandDropdownOpen((v) => !v)}
            className="bg-white flex gap-[6px] h-[44px] items-center pl-[16px] pr-[12px] rounded-[22px] shadow-card hover:bg-[#F4F7F5] transition cursor-pointer"
          >
            <span className="font-normal text-[#77837C] text-[12px] whitespace-nowrap">
              Lahan:
            </span>
            <span className="font-medium text-[#17211B] text-[13px] whitespace-nowrap">
              {activeLand.shortName}
            </span>
            <img
              src="/assets/figma/54180bbe5a6d3fbd.svg"
              alt=""
              width={16}
              height={16}
              className={`w-[16px] h-[16px] transition-transform ${
                landDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {landDropdownOpen && (
            <div className="absolute right-0 top-[52px] z-50 w-[250px] bg-white rounded-[20px] shadow-lg border border-[#E3E9E5] p-2 space-y-1">
              <p className="px-2.5 py-1 text-[11px] font-medium text-[#77837C]">
                Pilih lahan sawah aktif
              </p>
              {lands.map((land) => {
                const selected = land.id === activeLand.id;
                return (
                  <button
                    key={land.id}
                    type="button"
                    onClick={() => {
                      setActiveLandId(land.id);
                      setLandDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-[14px] text-left transition cursor-pointer ${
                      selected ? 'bg-[#E3F4E9]' : 'hover:bg-[#F4F7F5]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <MapPin
                        className={`size-4 mt-0.5 shrink-0 ${
                          selected ? 'text-[#1FA155]' : 'text-[#77837C]'
                        }`}
                      />
                      <div>
                        <p className="text-[13px] font-semibold text-[#17211B]">
                          {land.shortName}
                        </p>
                        <p className="text-[11px] text-[#77837C]">
                          {land.areaHa} ha · {land.variety}
                        </p>
                      </div>
                    </div>
                    {selected && <Check className="size-4 text-[#1FA155]" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Global Alerts Button */}
        <button
          type="button"
          onClick={() => setIsAlertsOpen(true)}
          className="bg-[#14281C] flex gap-[8px] h-[44px] items-center pl-[8px] pr-[14px] rounded-[22px] hover:bg-[#1E3B29] transition cursor-pointer"
        >
          <span className="bg-white/15 flex items-center justify-center rounded-[14px] size-[28px]">
            <img
              src="/assets/figma/22e86a19367c635d.svg"
              alt=""
              width={15}
              height={15}
              className="w-[15px] h-[15px]"
            />
          </span>
          <span className="font-medium text-[13px] text-white whitespace-nowrap">
            {unresolvedCount} Peringatan
          </span>
          <img
            src="/assets/figma/bc557cd268884176.svg"
            alt=""
            width={14}
            height={14}
            className="w-[14px] h-[14px]"
          />
        </button>

        {/* Desktop Avatar */}
        <button
          type="button"
          onClick={() => setIsProfileOpen(true)}
          title={user.name}
          className="hidden md:flex bg-[#15803D] items-center justify-center rounded-[22px] size-[44px] text-white font-semibold text-[15px] hover:brightness-110 transition cursor-pointer"
        >
          {user.avatarInitial}
        </button>
      </div>
    </header>
  );
};
