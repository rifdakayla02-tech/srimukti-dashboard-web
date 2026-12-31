import React, { useState } from 'react';
import { CheckCircle2, LogOut, Plus, RotateCcw, Sliders, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const GlobalModals: React.FC = () => {
  const {
    alerts,
    resolveAlert,
    isAlertsOpen,
    setIsAlertsOpen,
    setActivePage,
    isSettingsOpen,
    setIsSettingsOpen,
    settings,
    updateSettings,
    resetDemoData,
    isProfileOpen,
    setIsProfileOpen,
    user,
    updateUser,
    logout,
    lands,
    addLand,
    toastMessage,
  } = useApp();

  const [profileName, setProfileName] = useState(user.name);
  const [profilePhone, setProfilePhone] = useState(user.phone);
  const [profileRegion, setProfileRegion] = useState(user.region);
  const [newLandName, setNewLandName] = useState('');
  const [newLandHa, setNewLandHa] = useState('1.5');
  const [newLandVariety, setNewLandVariety] = useState('Padi Inpari 32');

  const activeAlerts = alerts.filter((a) => !a.resolved);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({ name: profileName, phone: profilePhone, region: profileRegion });
    setIsProfileOpen(false);
  };

  const handleAddLand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLandName.trim()) return;
    addLand({
      name: `Lahan ${newLandName.trim()}`,
      shortName: newLandName.trim(),
      areaHa: Number(newLandHa) || 1.5,
      variety: newLandVariety,
      plantingDate: '1 November 2026',
      dayAfterPlanting: 1,
      locationLabel: `${user.region} · Lahan Baru`,
      coordinates: { xPercent: 46, yPercent: 52 },
      healthPercent: 92,
      healthStatus: 'Baik',
      healthNote: 'Fase awal tanam terpantau stabil',
      windSpeed: 7,
      windNote: 'Aman untuk perawatan awal',
      temperature: 27,
      tempNote: 'Ideal fase vegetatif 24–32°C',
      soilMoisture: 66,
      moistureNote: 'Kelembapan awal tercukupi',
      humidityAir: 76,
      weatherCondition: 'Cerah berawan',
      forecast: lands[0].forecast,
      advice: `Pantau ketinggian air ${newLandName.trim()} dan pastikan sensor kelembapan terkalibrasi.`,
      phSoil: 6.7,
      nitrogenStatus: 'Cukup',
      pestRisk: 'Rendah',
    });
    setNewLandName('');
  };

  return (
    <>
      {/* Global Alerts Drawer */}
      {isAlertsOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#17211B]/40 backdrop-blur-[2px]">
          <div className="bg-white w-full max-w-[420px] h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[18px] font-semibold text-[#17211B]">Peringatan Lahan & IoT</h2>
                  <p className="text-[12px] text-[#77837C]">
                    {activeAlerts.length} peringatan aktif membutuhkan perhatian
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAlertsOpen(false)}
                  className="size-9 rounded-full bg-[#F4F7F5] flex items-center justify-center text-[#3A4A40] hover:bg-[#E8EEE9] cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="space-y-3">
                {alerts.map((alert) => {
                  const iconSrc =
                    alert.icon === 'wifi'
                      ? '/assets/figma/cddd8281ba5d399d.svg'
                      : alert.icon === 'moisture'
                        ? '/assets/figma/5f9b3e87d33b6315.svg'
                        : alert.icon === 'cloud'
                          ? '/assets/figma/eee61942f8f20f9f.svg'
                          : '/assets/figma/0682c459908c330c.svg';
                  const bgTone =
                    alert.severity === 'danger'
                      ? 'bg-[#FCE8E8]'
                      : alert.severity === 'info'
                        ? 'bg-[#E4EDF6]'
                        : 'bg-[#FDF3DC]';

                  return (
                    <div
                      key={alert.id}
                      className={`p-3.5 rounded-[18px] border transition ${
                        alert.resolved
                          ? 'bg-[#F4F7F5]/60 border-[#E3E9E5] opacity-60'
                          : 'bg-white border-[#E3E9E5] shadow-card'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`${bgTone} size-[38px] rounded-[12px] flex items-center justify-center shrink-0`}>
                          <img src={iconSrc} alt="" width={18} height={18} className="w-[18px] h-[18px]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-semibold text-[#17211B]">{alert.title}</p>
                          <p className="text-[11px] text-[#77837C] mt-0.5">{alert.source}</p>
                          {!alert.resolved ? (
                            <div className="flex items-center gap-2 mt-2.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setIsAlertsOpen(false);
                                  setActivePage('iot');
                                }}
                                className="text-[11px] font-semibold text-white bg-[#1FA155] px-3 py-1.5 rounded-full cursor-pointer hover:bg-[#15803D]"
                              >
                                Tindak lanjuti di IoT
                              </button>
                              <button
                                type="button"
                                onClick={() => resolveAlert(alert.id)}
                                className="text-[11px] font-medium text-[#3A4A40] bg-[#F4F7F5] px-3 py-1.5 rounded-full cursor-pointer hover:bg-[#E8EEE9]"
                              >
                                Tandai selesai
                              </button>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] text-[#15803D] font-medium mt-2">
                              <CheckCircle2 className="size-3.5" /> Sudah ditangani
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsAlertsOpen(false);
                setActivePage('iot');
              }}
              className="mt-6 w-full py-3 rounded-[20px] bg-[#14281C] text-white text-[13px] font-semibold cursor-pointer hover:bg-[#1E3B29]"
            >
              Buka Kontrol & Perangkat IoT
            </button>
          </div>
        </div>
      )}

      {/* Settings Modal (FR5.3) */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17211B]/40 backdrop-blur-[2px]">
          <div className="bg-white w-full max-w-[480px] rounded-[24px] shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-[12px] bg-[#E3F4E9] text-[#15803D] flex items-center justify-center">
                  <Sliders className="size-4" />
                </div>
                <div>
                  <h2 className="text-[17px] font-semibold text-[#17211B]">Pengaturan Aplikasi</h2>
                  <p className="text-[12px] text-[#77837C]">Preferensi sensor, notifikasi & data lahan</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="size-8 rounded-full bg-[#F4F7F5] flex items-center justify-center cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3.5 bg-[#F4F7F5] rounded-[16px]">
                <div>
                  <p className="text-[13px] font-semibold text-[#17211B]">Satuan Suhu</p>
                  <p className="text-[11px] text-[#77837C]">Tampilkan metrik suhu dalam °C atau °F</p>
                </div>
                <div className="flex bg-white rounded-full p-1 border border-[#E3E9E5]">
                  {(['C', 'F'] as const).map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => updateSettings({ tempUnit: unit })}
                      className={`px-3 py-1 rounded-full text-[12px] font-semibold cursor-pointer ${
                        settings.tempUnit === unit
                          ? 'bg-[#1FA155] text-white'
                          : 'text-[#77837C]'
                      }`}
                    >
                      °{unit}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-[#F4F7F5] rounded-[16px]">
                <div>
                  <p className="text-[13px] font-semibold text-[#17211B]">Interval Sinkron LoRa</p>
                  <p className="text-[11px] text-[#77837C]">Frekuensi pembaruan sensor otomatis</p>
                </div>
                <select
                  value={settings.autoSyncMinutes}
                  onChange={(e) => updateSettings({ autoSyncMinutes: Number(e.target.value) })}
                  className="bg-white border border-[#E3E9E5] rounded-[12px] px-3 py-1.5 text-[12px] font-medium"
                >
                  <option value={1}>Setiap 1 menit</option>
                  <option value={5}>Setiap 5 menit</option>
                  <option value={15}>Setiap 15 menit</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-[#F4F7F5] rounded-[16px]">
                <div>
                  <p className="text-[13px] font-semibold text-[#17211B]">Notifikasi Hujan Deras</p>
                  <p className="text-[11px] text-[#77837C]">Peringatan dini 6 jam sebelum hujan lebat</p>
                </div>
                <button
                  type="button"
                  onClick={() => updateSettings({ rainNotification: !settings.rainNotification })}
                  className={`w-[44px] h-[26px] rounded-full p-0.5 transition cursor-pointer ${
                    settings.rainNotification ? 'bg-[#1FA155]' : 'bg-[#C5D0C8]'
                  }`}
                >
                  <div
                    className={`size-[22px] bg-white rounded-full shadow transition-transform ${
                      settings.rainNotification ? 'translate-x-[18px]' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Add new land */}
            <form onSubmit={handleAddLand} className="border-t border-[#E3E9E5] pt-4 space-y-3">
              <p className="text-[13px] font-semibold text-[#17211B]">Tambah Lahan Baru</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={newLandName}
                  onChange={(e) => setNewLandName(e.target.value)}
                  placeholder="Nama (mis. Blok D)"
                  className="bg-[#F4F7F5] border border-[#E3E9E5] rounded-[12px] px-3 py-2 text-[12px]"
                />
                <input
                  type="number"
                  step="0.1"
                  value={newLandHa}
                  onChange={(e) => setNewLandHa(e.target.value)}
                  placeholder="Luas (ha)"
                  className="bg-[#F4F7F5] border border-[#E3E9E5] rounded-[12px] px-3 py-2 text-[12px]"
                />
                <input
                  type="text"
                  value={newLandVariety}
                  onChange={(e) => setNewLandVariety(e.target.value)}
                  placeholder="Varietas"
                  className="bg-[#F4F7F5] border border-[#E3E9E5] rounded-[12px] px-3 py-2 text-[12px]"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-white bg-[#1FA155] px-4 py-2 rounded-full cursor-pointer hover:bg-[#15803D]"
              >
                <Plus className="size-3.5" /> Tambah Lahan
              </button>
            </form>

            <div className="border-t border-[#E3E9E5] pt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#77837C] hover:text-[#17211B] cursor-pointer"
              >
                <RotateCcw className="size-3.5" /> Reset Data Demo
              </button>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="px-5 py-2 rounded-full bg-[#14281C] text-white text-[12px] font-semibold cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Profile Modal (FR1.4) */}
      {isProfileOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17211B]/40 backdrop-blur-[2px]">
          <div className="bg-white w-full max-w-[440px] rounded-[24px] shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="size-[46px] rounded-full bg-[#15803D] text-white font-semibold text-[18px] flex items-center justify-center">
                  {user.avatarInitial}
                </div>
                <div>
                  <h2 className="text-[17px] font-semibold text-[#17211B]">{user.name}</h2>
                  <p className="text-[12px] text-[#77837C]">{user.role}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsProfileOpen(false)}
                className="size-8 rounded-full bg-[#F4F7F5] flex items-center justify-center cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3">
              <div>
                <label className="text-[12px] font-medium text-[#3A4A40] block mb-1">
                  Nama lengkap
                </label>
                <div className="flex items-center gap-2 bg-[#F4F7F5] border border-[#E3E9E5] rounded-[14px] px-3.5 py-2.5">
                  <User className="size-4 text-[#77837C]" />
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="bg-transparent text-[13px] w-full focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-[12px] font-medium text-[#3A4A40] block mb-1">
                  Nomor ponsel
                </label>
                <input
                  type="text"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="bg-[#F4F7F5] border border-[#E3E9E5] rounded-[14px] px-3.5 py-2.5 text-[13px] w-full focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[12px] font-medium text-[#3A4A40] block mb-1">
                  Wilayah lahan
                </label>
                <input
                  type="text"
                  value={profileRegion}
                  onChange={(e) => setProfileRegion(e.target.value)}
                  className="bg-[#F4F7F5] border border-[#E3E9E5] rounded-[14px] px-3.5 py-2.5 text-[13px] w-full focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#FCE8E8] text-[#B42318] text-[12px] font-semibold cursor-pointer hover:brightness-95"
                >
                  <LogOut className="size-3.5" /> Keluar akun
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-[#1FA155] text-white text-[13px] font-semibold cursor-pointer hover:bg-[#15803D]"
                >
                  Simpan perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 right-6 z-50 bg-[#14281C] text-white px-4 py-3 rounded-[16px] shadow-xl flex items-center gap-2.5 text-[13px] font-medium animate-fade-in">
          <span className="size-2 rounded-full bg-[#2DB766]" />
          {toastMessage}
        </div>
      )}
    </>
  );
};
