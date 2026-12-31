import React, { useEffect, useState } from 'react';
import { Check, Pause, Play, Plus, X } from 'lucide-react';
import { ChatAssistant } from '../components/ChatAssistant';
import { useApp } from '../context/AppContext';
import { NewsItem, WeatherLayer } from '../types/srimukti';

const RADAR_TIMELINE = [
  { label: 'Min 22.00', timeText: '22.00 WIB', shiftX: -14, shiftY: -6 },
  { label: 'Min 23.00', timeText: '22.30 WIB', shiftX: 0, shiftY: 0 },
  { label: 'Sen 00.00', timeText: '00.00 WIB', shiftX: 18, shiftY: 8 },
  { label: 'Sen 01.00', timeText: '01.00 WIB', shiftX: 34, shiftY: 14 },
  { label: 'Sen 02.00', timeText: '02.00 WIB', shiftX: 48, shiftY: 10 },
  { label: 'Sen 03.00', timeText: '03.00 WIB', shiftX: 60, shiftY: 18 },
];

const LAYER_CONFIG: Record<
  WeatherLayer,
  {
    legendTitle: string;
    gradient: string;
    ticks: string[];
    badgePrefix: string;
    overlayTint: string;
  }
> = {
  Hujan: {
    legendTitle: 'Curah hujan (mm/jam)',
    gradient:
      'linear-gradient(90deg, rgb(143, 208, 245) 0%, rgb(94, 208, 138) 25%, rgb(242, 219, 87) 50%, rgb(244, 163, 64) 75%, rgb(229, 72, 77) 100%)',
    ticks: ['0.1', '1', '5', '10', '20+'],
    badgePrefix: 'Radar hujan',
    overlayTint: 'rgba(31, 161, 85, 0.04)',
  },
  Angin: {
    legendTitle: 'Kecepatan angin (km/jam)',
    gradient:
      'linear-gradient(90deg, rgb(219, 234, 254) 0%, rgb(96, 165, 250) 35%, rgb(52, 211, 153) 70%, rgb(251, 191, 36) 100%)',
    ticks: ['2', '8', '15', '25', '35+'],
    badgePrefix: 'Peta angin',
    overlayTint: 'rgba(59, 130, 246, 0.12)',
  },
  Suhu: {
    legendTitle: 'Suhu permukaan (°C)',
    gradient:
      'linear-gradient(90deg, rgb(147, 197, 253) 0%, rgb(134, 239, 172) 35%, rgb(253, 224, 71) 70%, rgb(249, 115, 22) 100%)',
    ticks: ['20°', '24°', '28°', '32°', '36°+'],
    badgePrefix: 'Peta suhu',
    overlayTint: 'rgba(249, 115, 22, 0.10)',
  },
  Awan: {
    legendTitle: 'Tutupan awan (%)',
    gradient:
      'linear-gradient(90deg, rgb(241, 245, 249) 0%, rgb(203, 213, 225) 35%, rgb(148, 163, 184) 70%, rgb(71, 85, 105) 100%)',
    ticks: ['10%', '30%', '50%', '75%', '95%'],
    badgePrefix: 'Satelit awan',
    overlayTint: 'rgba(100, 116, 139, 0.16)',
  },
};

export const BerandaPage: React.FC = () => {
  const {
    activeLand,
    tasks,
    toggleTask,
    addTask,
    news,
    setActivePage,
    setAnalyticsTab,
    settings,
  } = useApp();

  const [activeLayer, setActiveLayer] = useState<WeatherLayer>('Hujan');
  const [timelineIdx, setTimelineIdx] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [mapZoom, setMapZoom] = useState(1);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [showAllNews, setShowAllNews] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('14.00–15.00');
  const [newTaskDesc, setNewTaskDesc] = useState('');

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setTimelineIdx((prev) => (prev + 1) % RADAR_TIMELINE.length);
    }, 1200);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const landTasks = tasks.filter((t) => t.landId === activeLand.id);
  const completedCount = landTasks.filter((t) => t.done).length;
  const progressPct = landTasks.length ? Math.round((completedCount / landTasks.length) * 100) : 0;

  const formatTemp = (c: number) =>
    settings.tempUnit === 'F' ? Math.round((c * 9) / 5 + 32) : c;
  const tempSymbol = settings.tempUnit === 'F' ? '°F' : '°C';

  const currentTimeline = RADAR_TIMELINE[timelineIdx];
  const layerMeta = LAYER_CONFIG[activeLayer];

  const handleQuickAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask({
      landId: activeLand.id,
      title: newTaskTitle.trim(),
      timeRange: newTaskTime.trim() || '14.00–15.00',
      description: newTaskDesc.trim() || 'Tugas pemeliharaan lahan sawah',
      done: false,
      date: '2026-11-01',
      category: 'Irigasi',
    });
    setNewTaskTitle('');
    setNewTaskDesc('');
    setShowAddTask(false);
  };

  return (
    <div className="flex flex-col xl:flex-row gap-[20px] items-stretch w-full">
      {/* Left Column */}
      <div className="flex flex-col gap-[20px] xl:w-[760px] shrink-0">
        {/* Weather Map Card */}
        <div className="bg-white h-[360px] sm:h-[400px] overflow-hidden relative rounded-[24px] shadow-card w-full select-none">
          {/* Interactive Map Canvas */}
          <div
            className="absolute inset-0 transition-transform duration-300 ease-out"
            style={{
              transform: `scale(${mapZoom})`,
              transformOrigin: `${activeLand.coordinates.xPercent}% ${activeLand.coordinates.yPercent}%`,
            }}
          >
            <img
              src="/assets/figma/94ba7f51666efef4.svg"
              alt="Peta radar cuaca"
              className="w-full h-full object-cover transition-transform duration-700"
              style={{
                transform: `translate(${currentTimeline.shiftX}px, ${currentTimeline.shiftY}px) scale(1.06)`,
              }}
            />
            <div
              className="absolute inset-0 transition-colors duration-300 pointer-events-none"
              style={{ backgroundColor: layerMeta.overlayTint }}
            />

            {/* Cities */}
            <div className="absolute left-[62%] top-[28%] flex items-center gap-1.5 pointer-events-none">
              <span className="size-[6px] rounded-full bg-[#3A4A40]" />
              <span className="font-medium text-[10px] text-[#3A4A40]">Semarang</span>
            </div>
            <div className="absolute left-[51.5%] top-[60%] flex items-center gap-1.5 pointer-events-none">
              <span className="size-[6px] rounded-full bg-[#3A4A40]" />
              <span className="font-medium text-[10px] text-[#3A4A40]">Yogyakarta</span>
            </div>
            <div className="absolute left-[84.5%] top-[24.5%] flex items-center gap-1.5 pointer-events-none">
              <span className="size-[6px] rounded-full bg-[#3A4A40]" />
              <span className="font-medium text-[10px] text-[#3A4A40]">Surabaya</span>
            </div>

            {/* Active Land Marker */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-500"
              style={{
                left: `${activeLand.coordinates.xPercent}%`,
                top: `${activeLand.coordinates.yPercent}%`,
              }}
            >
              <div className="relative flex flex-col items-center">
                <div className="bg-[#14281C] px-[10px] py-[5px] rounded-[12px] mb-1.5 shadow-md whitespace-nowrap">
                  <span className="font-medium text-[11px] text-white">{activeLand.name}</span>
                </div>
                <div className="relative size-[48px] flex items-center justify-center">
                  <img
                    src="/assets/figma/1996cc4b7559e052.png"
                    alt=""
                    width={48}
                    height={48}
                    className="size-[48px]"
                  />
                  <img
                    src="/assets/figma/4204172f8f6ed3c8.svg"
                    alt=""
                    width={18}
                    height={18}
                    className="absolute size-[18px]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Layer Chips */}
          <div className="absolute left-[14px] sm:left-[20px] top-[14px] sm:top-[20px] flex flex-wrap gap-[8px] z-10">
            {(
              [
                { name: 'Hujan', icon: '/assets/figma/d3c0544ac31564cd.svg' },
                { name: 'Angin', icon: '/assets/figma/4bfa211d6a86f926.svg' },
                { name: 'Suhu', icon: '/assets/figma/8750743edc5314a0.svg' },
                { name: 'Awan', icon: '/assets/figma/a35e6906c9a212f5.svg' },
              ] as const
            ).map((layer) => {
              const active = activeLayer === layer.name;
              return (
                <button
                  key={layer.name}
                  type="button"
                  onClick={() => setActiveLayer(layer.name)}
                  className={`flex items-center gap-[6px] px-[12px] py-[7px] rounded-[16px] shadow-card text-[12px] font-medium transition cursor-pointer ${
                    active
                      ? 'bg-[#1FA155] text-white'
                      : 'bg-white/95 text-[#17211B] hover:bg-white'
                  }`}
                >
                  <img
                    src={layer.icon}
                    alt=""
                    width={14}
                    height={14}
                    className={`w-[14px] h-[14px] ${
                      active && layer.name !== 'Hujan' ? 'brightness-0 invert' : ''
                    } ${!active && layer.name === 'Hujan' ? 'brightness-0' : ''}`}
                  />
                  {layer.name}
                </button>
              );
            })}
          </div>

          {/* Radar Info Badge */}
          <div className="hidden sm:flex absolute right-[20px] top-[20px] bg-white/95 gap-[6px] items-center px-[12px] py-[7px] rounded-[16px] shadow-card z-10">
            <span className="size-[7px] rounded-full bg-[#1FA155] animate-pulse" />
            <span className="font-medium text-[12px] text-[#17211B]">
              {layerMeta.badgePrefix} · {currentTimeline.timeText}
            </span>
          </div>

          {/* Zoom Controls */}
          <div className="absolute right-[14px] sm:right-[20px] top-[68px] bg-white/95 flex flex-col gap-[2px] p-[4px] rounded-[14px] shadow-card z-10">
            <button
              type="button"
              onClick={() => setMapZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
              aria-label="Perbesar peta"
              className="size-[32px] flex items-center justify-center rounded-[10px] hover:bg-[#F4F7F5] cursor-pointer"
            >
              <img src="/assets/figma/e4a6a040349689e9.svg" alt="" width={16} height={16} />
            </button>
            <button
              type="button"
              onClick={() => setMapZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))}
              aria-label="Perkecil peta"
              className="size-[32px] flex items-center justify-center rounded-[10px] hover:bg-[#F4F7F5] cursor-pointer"
            >
              <img src="/assets/figma/2fd41fe9b70952fc.svg" alt="" width={16} height={16} />
            </button>
            <button
              type="button"
              onClick={() => setMapZoom(1)}
              title="Pusatkan ke lahan aktif"
              aria-label="Pusatkan peta"
              className="size-[32px] flex items-center justify-center rounded-[10px] hover:bg-[#F4F7F5] cursor-pointer"
            >
              <img src="/assets/figma/e3d71c6382cbd15e.svg" alt="" width={16} height={16} />
            </button>
          </div>

          {/* Floating Location Weather Card */}
          <div className="hidden sm:flex absolute left-[20px] bottom-[76px] bg-white/95 flex-col gap-[8px] p-[14px] rounded-[20px] shadow-card z-10">
            <div className="flex items-center gap-[6px]">
              <img src="/assets/figma/d556730bca2f75c2.svg" alt="" width={14} height={14} />
              <span className="font-medium text-[12px] text-[#17211B]">{activeLand.name}</span>
            </div>
            <div className="flex items-center gap-[14px]">
              <div className="flex items-baseline gap-[2px] font-light">
                <span className="text-[36px] leading-none text-[#17211B]">
                  {formatTemp(activeLand.temperature)}
                </span>
                <span className="text-[18px] text-[#77837C]">{tempSymbol}</span>
              </div>
              <div className="bg-[#E3E9E5] h-[38px] w-px" />
              <div className="flex flex-col gap-[3px]">
                <span className="font-medium text-[12px] text-[#17211B]">
                  {activeLand.weatherCondition}
                </span>
                <span className="text-[11px] text-[#77837C]">
                  Angin {activeLand.windSpeed} km/jam · Lembap {activeLand.humidityAir}%
                </span>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="hidden sm:flex absolute right-[20px] bottom-[76px] bg-white/95 flex-col gap-[6px] p-[12px] rounded-[16px] shadow-card z-10">
            <span className="font-medium text-[10px] text-[#77837C]">{layerMeta.legendTitle}</span>
            <div
              className="h-[8px] rounded-[4px] w-[190px]"
              style={{ backgroundImage: layerMeta.gradient }}
            />
            <div className="flex justify-between text-[9px] text-[#77837C] w-[190px]">
              {layerMeta.ticks.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>

          {/* Radar Timeline Bar */}
          <div className="absolute left-[14px] right-[14px] sm:left-[20px] sm:right-auto bottom-[14px] sm:bottom-[16px] bg-white/95 flex gap-[14px] items-center pl-[10px] pr-[20px] py-[8px] rounded-[24px] shadow-card z-10">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? 'Jeda radar' : 'Putar radar'}
              className="bg-[#1FA155] hover:bg-[#15803D] transition flex items-center justify-center rounded-[16px] size-[32px] text-white shrink-0 cursor-pointer"
            >
              {isPlaying ? <Pause className="size-3.5 fill-white" /> : <Play className="size-3.5 fill-white ml-0.5" />}
            </button>
            <div className="flex flex-col gap-[4px] flex-1 sm:w-[560px]">
              <input
                type="range"
                min={0}
                max={RADAR_TIMELINE.length - 1}
                step={1}
                value={timelineIdx}
                onChange={(e) => {
                  setIsPlaying(false);
                  setTimelineIdx(Number(e.target.value));
                }}
                aria-label="Garis waktu radar"
                className="w-full accent-[#1FA155] h-[6px] cursor-pointer"
              />
              <div className="flex items-center justify-between text-[10px] font-medium text-[#77837C]">
                {RADAR_TIMELINE.map((slot, idx) => (
                  <button
                    key={slot.label}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setTimelineIdx(idx);
                    }}
                    className={`cursor-pointer transition ${
                      idx === timelineIdx ? 'text-[#15803D] font-semibold' : 'hover:text-[#17211B]'
                    }`}
                  >
                    {slot.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 4 Metric Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-[16px] w-full">
          {/* Tile Kesehatan */}
          <div className="bg-gradient-brand flex flex-col justify-between h-[160px] p-[16px] rounded-[22px] shadow-card text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img src="/assets/figma/f8bd768d5b98f894.svg" alt="" width={16} height={16} />
                <span className="font-medium text-[12px]">Kesehatan</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAnalyticsTab('Tanaman');
                  setActivePage('iot');
                }}
                aria-label="Detail kesehatan tanaman"
                className="bg-white/22 hover:bg-white/35 transition flex items-center justify-center rounded-[9px] size-[26px] cursor-pointer"
              >
                <img src="/assets/figma/bc557cd268884176.svg" alt="" width={14} height={14} />
              </button>
            </div>
            <div className="flex flex-col gap-[4px]">
              <div className="flex items-baseline gap-[3px]">
                <span className="font-light text-[40px] leading-none">{activeLand.healthPercent}</span>
                <span className="font-light text-[20px] text-white/80">%</span>
                <span className="bg-white/25 px-[8px] py-[2px] rounded-[10px] font-semibold text-[10px] ml-1">
                  {activeLand.healthStatus}
                </span>
              </div>
              <p className="text-[11px] leading-[14px] text-white/90">{activeLand.healthNote}</p>
            </div>
          </div>

          {/* Tile Angin */}
          <div className="bg-white flex flex-col justify-between h-[160px] p-[16px] rounded-[22px] shadow-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img src="/assets/figma/9857602387245a81.svg" alt="" width={16} height={16} />
                <span className="font-medium text-[12px] text-[#77837C]">Angin</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAnalyticsTab('Cuaca');
                  setActivePage('iot');
                }}
                aria-label="Detail angin"
                className="bg-[#F4F7F5] hover:bg-[#E8EEE9] transition flex items-center justify-center rounded-[9px] size-[26px] cursor-pointer"
              >
                <img src="/assets/figma/f9126033f9c36612.svg" alt="" width={14} height={14} />
              </button>
            </div>
            <div className="flex flex-col gap-[4px]">
              <div className="flex items-baseline gap-[3px]">
                <span className="font-light text-[40px] leading-none text-[#17211B]">
                  {activeLand.windSpeed}
                </span>
                <span className="font-light text-[13px] text-[#77837C]">km/jam</span>
              </div>
              <p className="text-[11px] leading-[14px] text-[#77837C]">{activeLand.windNote}</p>
            </div>
          </div>

          {/* Tile Suhu */}
          <div className="bg-white flex flex-col justify-between h-[160px] p-[16px] rounded-[22px] shadow-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img src="/assets/figma/7c4533bffe481d54.svg" alt="" width={16} height={16} />
                <span className="font-medium text-[12px] text-[#77837C]">Suhu</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAnalyticsTab('Cuaca');
                  setActivePage('iot');
                }}
                aria-label="Detail suhu"
                className="bg-[#F4F7F5] hover:bg-[#E8EEE9] transition flex items-center justify-center rounded-[9px] size-[26px] cursor-pointer"
              >
                <img src="/assets/figma/f9126033f9c36612.svg" alt="" width={14} height={14} />
              </button>
            </div>
            <div className="flex flex-col gap-[4px]">
              <div className="flex items-baseline gap-[3px]">
                <span className="font-light text-[40px] leading-none text-[#17211B]">
                  {formatTemp(activeLand.temperature)}
                </span>
                <span className="font-light text-[20px] text-[#77837C]">{tempSymbol}</span>
              </div>
              <p className="text-[11px] leading-[14px] text-[#77837C]">{activeLand.tempNote}</p>
            </div>
          </div>

          {/* Tile Kelembapan */}
          <div className="bg-white flex flex-col justify-between h-[160px] p-[16px] rounded-[22px] shadow-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img src="/assets/figma/93db0da36d688ea4.svg" alt="" width={16} height={16} />
                <span className="font-medium text-[12px] text-[#77837C]">Kelembapan</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAnalyticsTab('Tanah');
                  setActivePage('iot');
                }}
                aria-label="Detail kelembapan tanah"
                className="bg-[#F4F7F5] hover:bg-[#E8EEE9] transition flex items-center justify-center rounded-[9px] size-[26px] cursor-pointer"
              >
                <img src="/assets/figma/f9126033f9c36612.svg" alt="" width={14} height={14} />
              </button>
            </div>
            <div className="flex flex-col gap-[4px]">
              <div className="flex items-baseline gap-[3px]">
                <span className="font-light text-[40px] leading-none text-[#17211B]">
                  {activeLand.soilMoisture}
                </span>
                <span className="font-light text-[20px] text-[#77837C]">%</span>
              </div>
              <p className="text-[11px] leading-[14px] text-[#77837C]">{activeLand.moistureNote}</p>
            </div>
          </div>
        </div>

        {/* 5-Day Forecast & Farming Decision Card */}
        <div className="bg-white flex flex-col justify-between gap-5 p-[20px] rounded-[24px] shadow-card flex-1">
          <h2 className="font-semibold text-[16px] text-[#17211B]">
            Prediksi cuaca & saran keputusan tani
          </h2>

          <div className="grid grid-cols-5 gap-2 sm:gap-4 w-full">
            {activeLand.forecast.map((day) => {
              const iconSrc =
                day.icon === 'rain'
                  ? '/assets/figma/d9aded1d7a977fcc.svg'
                  : day.icon === 'cloud'
                    ? '/assets/figma/5fe5b2c1111fa6d5.svg'
                    : '/assets/figma/30cffed95209ddd6.svg';
              return (
                <div key={day.day} className="flex flex-col items-center gap-[8px]">
                  <span className="font-medium text-[12px] text-[#77837C]">{day.day}</span>
                  <img src={iconSrc} alt="" width={36} height={36} className="size-[36px]" />
                  <span className="font-medium text-[18px] text-[#17211B]">
                    {formatTemp(day.temp)}°
                  </span>
                  <div className="bg-[#E3E9E5] h-[6px] rounded-[3px] w-full max-w-[64px] overflow-hidden">
                    <div
                      className="bg-[#1FA155] h-full rounded-[3px] transition-all duration-500"
                      style={{ width: `${day.rainChance}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-[#77837C] text-center">
                    Hujan {day.rainChance}%
                  </span>
                </div>
              );
            })}
          </div>

          <div className="bg-[#FDF3DC] flex gap-[10px] items-start p-[14px] rounded-[16px] w-full">
            <img
              src="/assets/figma/0bfa25c2e09ab492.svg"
              alt=""
              width={18}
              height={18}
              className="size-[18px] shrink-0 mt-0.5"
            />
            <div className="flex flex-col gap-[3px] text-[12px]">
              <span className="font-semibold text-[#17211B]">Saran untuk lahan Anda</span>
              <p className="leading-[17px] text-[#A06A16]">{activeLand.advice}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column */}
      <div className="flex flex-col gap-[20px] flex-1 min-w-0">
        {/* Today's Tasks Card */}
        <div className="bg-white flex flex-col gap-[12px] p-[20px] rounded-[24px] shadow-card w-full">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-[16px] text-[#17211B]">Tugas hari ini</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAddTask((v) => !v)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D] bg-[#E3F4E9] hover:bg-[#d3eedd] px-2.5 py-1 rounded-full cursor-pointer"
              >
                <Plus className="size-3" /> Tambah
              </button>
              <button
                type="button"
                onClick={() => setActivePage('kalender')}
                title="Lihat semua di Kalender Tanam"
                className="bg-[#F4F7F5] hover:bg-[#E8EEE9] flex items-center justify-center rounded-[10px] size-[28px] cursor-pointer"
              >
                <img src="/assets/figma/b7e8cb880c07e91d.svg" alt="" width={15} height={15} />
              </button>
            </div>
          </div>

          {showAddTask && (
            <form
              onSubmit={handleQuickAddTask}
              className="bg-[#F4F7F5] p-3 rounded-[16px] space-y-2 border border-[#E3E9E5]"
            >
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Nama tugas (mis. Cek saluran irigasi)"
                className="w-full bg-white border border-[#E3E9E5] rounded-[10px] px-3 py-1.5 text-[12px] focus:outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTaskTime}
                  onChange={(e) => setNewTaskTime(e.target.value)}
                  placeholder="Jam"
                  className="w-28 bg-white border border-[#E3E9E5] rounded-[10px] px-2.5 py-1.5 text-[12px] focus:outline-none"
                />
                <input
                  type="text"
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  placeholder="Catatan singkat"
                  className="flex-1 bg-white border border-[#E3E9E5] rounded-[10px] px-2.5 py-1.5 text-[12px] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddTask(false)}
                  className="text-[11px] text-[#77837C] px-2.5 py-1 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="text-[11px] font-semibold bg-[#1FA155] text-white px-3 py-1 rounded-full cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          )}

          {/* Progress */}
          <div className="flex flex-col gap-[6px]">
            <div className="flex items-center justify-between">
              <span className="font-medium text-[12px] text-[#17211B]">{progressPct}%</span>
              <span className="text-[11px] text-[#77837C]">
                {completedCount}/{landTasks.length} tugas selesai
              </span>
            </div>
            <div className="bg-[#E3E9E5] h-[6px] rounded-[3px] w-full overflow-hidden">
              <div
                className="bg-[#1FA155] h-full rounded-[3px] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Task items */}
          <div className="flex flex-col gap-[10px] max-h-[225px] overflow-y-auto pr-0.5">
            {landTasks.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => toggleTask(task.id)}
                className="bg-[#F4F7F5] hover:bg-[#E8EEE9]/70 transition flex gap-[10px] items-center px-[14px] py-[11px] rounded-[16px] w-full text-left cursor-pointer"
              >
                <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                  <span
                    className={`font-semibold text-[13px] truncate ${
                      task.done ? 'text-[#17211B]' : 'text-[#17211B]'
                    }`}
                  >
                    {task.title}
                  </span>
                  <span className="text-[11px] text-[#77837C] truncate">
                    {task.timeRange} · {task.description}
                  </span>
                </div>
                <span
                  className={`size-[22px] rounded-[11px] flex items-center justify-center shrink-0 transition ${
                    task.done
                      ? 'bg-[#1FA155] text-white'
                      : 'border-[1.5px] border-[#C5D0C8] bg-white'
                  }`}
                >
                  {task.done && <Check className="size-3 stroke-[3]" />}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Agriculture & Weather News Card */}
        <div className="bg-white flex flex-col gap-[14px] p-[20px] rounded-[24px] shadow-card w-full">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-[16px] text-[#17211B]">
              Berita pertanian & cuaca tani
            </h2>
            <button
              type="button"
              onClick={() => setShowAllNews(true)}
              className="font-medium text-[12px] text-[#1FA155] hover:underline cursor-pointer"
            >
              Lihat semua
            </button>
          </div>

          <div className="flex flex-col gap-[12px]">
            {news.map((item) => {
              const bg =
                item.tone === 'info'
                  ? 'bg-[#DDEBF7]'
                  : item.tone === 'warning'
                    ? 'bg-[#FDF3DC]'
                    : 'bg-[#E3F4E9]';
              const icon =
                item.icon === 'cloud'
                  ? '/assets/figma/e2e23a4de65cd05d.svg'
                  : item.icon === 'chart'
                    ? '/assets/figma/0e305281b6d7657d.svg'
                    : '/assets/figma/c7e6c77ba5cd6976.svg';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedNews(item)}
                  className="flex gap-[14px] items-center w-full text-left hover:bg-[#F4F7F5] p-1.5 -m-1.5 rounded-[14px] transition cursor-pointer"
                >
                  <div
                    className={`${bg} flex items-center justify-center rounded-[14px] size-[52px] shrink-0`}
                  >
                    <img src={icon} alt="" width={22} height={22} />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-[3px]">
                    <p className="font-semibold text-[13px] leading-[17px] text-[#17211B] line-clamp-2">
                      {item.title}
                    </p>
                    <span className="font-medium text-[11px] text-[#1FA155]">
                      {item.source} · {item.timeAgo}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Asisten Srimukti Chat */}
        <ChatAssistant />
      </div>

      {/* News Detail / All News Modal */}
      {(selectedNews || showAllNews) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17211B]/40 backdrop-blur-[2px]">
          <div className="bg-white w-full max-w-[540px] rounded-[24px] shadow-2xl p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold text-[#15803D] bg-[#E3F4E9] px-2.5 py-1 rounded-full">
                  {selectedNews ? `${selectedNews.source} · ${selectedNews.timeAgo}` : 'Berita Pertanian & Cuaca'}
                </span>
                <h3 className="text-[18px] font-semibold text-[#17211B] mt-2">
                  {selectedNews ? selectedNews.title : 'Semua Berita Terkini'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedNews(null);
                  setShowAllNews(false);
                }}
                className="size-8 rounded-full bg-[#F4F7F5] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {selectedNews ? (
              <div className="space-y-3 text-[13px] leading-[21px] text-[#3A4A40]">
                <p className="font-medium text-[#17211B]">{selectedNews.summary}</p>
                <p>{selectedNews.content}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {news.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      setShowAllNews(false);
                      setSelectedNews(n);
                    }}
                    className="p-4 rounded-[16px] bg-[#F4F7F5] hover:bg-[#E8EEE9] cursor-pointer transition space-y-1"
                  >
                    <p className="font-semibold text-[14px] text-[#17211B]">{n.title}</p>
                    <p className="text-[12px] text-[#3A4A40]">{n.summary}</p>
                    <p className="text-[11px] font-medium text-[#1FA155]">{n.source} · {n.timeAgo}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
