import React, { useMemo, useState } from 'react';
import {
  Camera,
  Maximize2,
  Plus,
  RefreshCw,
  Trash2,
  Wifi,
  X,
} from 'lucide-react';
import { AnalyticsTab, useApp } from '../context/AppContext';
import { CameraPlotZone, ConnectionType, DeviceType, IoTDevice } from '../types/srimukti';

const CHART_SERIES: Record<
  AnalyticsTab,
  {
    subtitle: string;
    bigValue: string;
    unit: string;
    badge: string;
    description: string;
    points: number[];
    labels: string[];
    mini: Array<{ label: string; value: string }>;
  }
> = {
  Tanaman: {
    subtitle: 'Kelembapan tanah · 24 jam terakhir',
    bigValue: '92',
    unit: '%',
    badge: 'Baik',
    description: 'Padi tumbuh sehat dan menunjukkan kondisi prima',
    points: [58, 56, 62, 68, 63, 60, 69, 76, 72, 68, 74, 80, 72, 64, 62, 68, 65],
    labels: ['00.00', '06.00', '12.00', '18.00', 'Sekarang'],
    mini: [
      { label: 'pH tanah', value: '6,8' },
      { label: 'Nitrogen', value: 'Cukup' },
      { label: 'Risiko hama', value: 'Rendah' },
    ],
  },
  Tanah: {
    subtitle: 'Kadar air zona akar · 24 jam terakhir',
    bigValue: '65',
    unit: '%',
    badge: 'Ideal',
    description: 'Kelembapan tanah terjaga stabil di atas ambang 55%',
    points: [62, 61, 60, 64, 67, 68, 66, 65, 63, 62, 64, 66, 67, 65, 64, 65, 65],
    labels: ['00.00', '06.00', '12.00', '18.00', 'Sekarang'],
    mini: [
      { label: 'pH tanah', value: '6,8' },
      { label: 'Kalium (K)', value: 'Baik' },
      { label: 'Suhu tanah', value: '25 °C' },
    ],
  },
  Air: {
    subtitle: 'Tinggi genangan sawah · 24 jam terakhir',
    bigValue: '4,8',
    unit: 'cm',
    badge: 'Normal',
    description: 'Genangan air sesuai standar fase vegetatif (3–5 cm)',
    points: [4.2, 4.4, 4.6, 5.0, 4.9, 4.7, 4.5, 4.6, 4.8, 5.1, 5.0, 4.9, 4.8, 4.7, 4.8, 4.9, 4.8],
    labels: ['00.00', '06.00', '12.00', '18.00', 'Sekarang'],
    mini: [
      { label: 'Salinitas', value: '0,4 dS/m' },
      { label: 'Aliran pompa', value: '18 L/mnt' },
      { label: 'Drainase', value: 'Lancar' },
    ],
  },
  Cuaca: {
    subtitle: 'Suhu mikro lahan · 24 jam terakhir',
    bigValue: '27',
    unit: '°C',
    badge: 'Sejuk',
    description: 'Kecepatan angin 8 km/jam · Aman untuk penyemprotan pagi',
    points: [24, 23, 23, 24, 26, 28, 30, 31, 31, 30, 29, 28, 28, 27, 27, 27, 27],
    labels: ['00.00', '06.00', '12.00', '18.00', 'Sekarang'],
    mini: [
      { label: 'Kelembapan', value: '78%' },
      { label: 'Curah hujan', value: '2,4 mm' },
      { label: 'Angin', value: '8 km/j' },
    ],
  },
};

export const MenuIotPage: React.FC = () => {
  const {
    activeLand,
    devices,
    addDevice,
    removeDevice,
    reconnectDevice,
    lastSyncTime,
    syncDevices,
    cameras,
    captureSnapshot,
    toggleCameraNotif,
    controls,
    toggleControl,
    updateIrrigationThreshold,
    alerts,
    resolveAlert,
    analyticsTab,
    setAnalyticsTab,
  } = useApp();

  const [cameraIndex, setCameraIndex] = useState(0);
  const [selectedZone, setSelectedZone] = useState<CameraPlotZone | null>(null);
  const [isCamModalOpen, setIsCamModalOpen] = useState(false);
  const [isDeviceModalOpen, setIsDeviceModalOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<IoTDevice | null>(null);
  const [hoverPointIdx, setHoverPointIdx] = useState<number | null>(null);
  const [editingThreshold, setEditingThreshold] = useState(false);

  // Add device form
  const [devName, setDevName] = useState('');
  const [devCode, setDevCode] = useState('');
  const [devType, setDevType] = useState<DeviceType>('Sensor');
  const [devConn, setDevConn] = useState<ConnectionType>('LoRa');

  const landDevices = useMemo(() => {
    const filtered = devices.filter((d) => d.landId === activeLand.id);
    return filtered.length > 0 ? filtered : devices;
  }, [devices, activeLand.id]);

  const sensorCount = landDevices.filter((d) => d.type === 'Sensor').length;
  const cameraCount = landDevices.filter((d) => d.type === 'Kamera').length;
  const actuatorCount = landDevices.filter((d) => d.type === 'Aktuator').length;

  const avgBattery = Math.round(
    landDevices.reduce((sum, d) => sum + d.battery, 0) / Math.max(1, landDevices.length)
  );

  const activeCamera = cameras[cameraIndex % cameras.length];
  const chart = CHART_SERIES[analyticsTab];
  const activeAlertsCount = alerts.filter((a) => !a.resolved).length;

  // Build SVG polyline & area path for 24h chart
  const chartGeometry = useMemo(() => {
    const vals = chart.points;
    const min = Math.min(...vals) * 0.9;
    const max = Math.max(...vals) * 1.05;
    const w = 440;
    const h = 150;
    const coords = vals.map((v, i) => {
      const x = (i / (vals.length - 1)) * w;
      const y = h - ((v - min) / Math.max(0.01, max - min)) * (h - 24) - 12;
      return { x, y, v };
    });
    const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
    const areaPath = `${linePath} L ${w} ${h} L 0 ${h} Z`;
    return { coords, linePath, areaPath, w, h };
  }, [chart]);

  const handleAddDevice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!devName.trim()) return;
    addDevice({
      name: devName.trim(),
      code: devCode.trim() || `#SR${Math.floor(100 + Math.random() * 899)}`,
      landId: activeLand.id,
      type: devType,
      connection: devConn,
      status: 'online',
      battery: 100,
    });
    setDevName('');
    setDevCode('');
    setIsDeviceModalOpen(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-[20px] items-stretch w-full">
      {/* Column 1: Devices & Network Status */}
      <div className="lg:col-span-4 xl:col-span-4 flex flex-col gap-[20px]">
        {/* Device List Card */}
        <div className="bg-white flex flex-col gap-[14px] p-[20px] rounded-[24px] shadow-card flex-1">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-[16px] text-[#17211B]">Perangkat</h2>
            <button
              type="button"
              onClick={() => setIsDeviceModalOpen(true)}
              title="Tambah & atur perangkat IoT"
              className="bg-[#F4F7F5] hover:bg-[#E3F4E9] transition flex items-center justify-center rounded-[10px] size-[28px] cursor-pointer"
            >
              <img src="/assets/figma/b7e8cb880c07e91d.svg" alt="" width={15} height={15} />
            </button>
          </div>

          <div className="flex gap-[28px] items-start">
            <div className="flex flex-col gap-[2px]">
              <span className="text-[11px] text-[#77837C]">Sensor</span>
              <span className="font-light text-[22px] text-[#17211B]">{sensorCount}</span>
            </div>
            <div className="flex flex-col gap-[2px]">
              <span className="text-[11px] text-[#77837C]">Kamera</span>
              <span className="font-light text-[22px] text-[#17211B]">{cameraCount}</span>
            </div>
            <div className="flex flex-col gap-[2px]">
              <span className="text-[11px] text-[#77837C]">Aktuator</span>
              <span className="font-light text-[22px] text-[#17211B]">{actuatorCount}</span>
            </div>
          </div>

          <div className="flex flex-col gap-[10px] max-h-[590px] overflow-y-auto pr-0.5">
            {landDevices.map((dev) => {
              const isProblem = dev.status !== 'online';
              return (
                <button
                  key={dev.id}
                  type="button"
                  onClick={() => setSelectedDevice(dev)}
                  className="bg-[#F4F7F5] hover:bg-[#E8EEE9]/80 transition flex flex-col gap-[8px] px-[14px] py-[11px] rounded-[16px] w-full text-left cursor-pointer"
                >
                  <div className="flex items-center gap-[10px] w-full">
                    <span
                      className={`size-[8px] rounded-full shrink-0 ${
                        dev.status === 'online'
                          ? 'bg-[#1FA155]'
                          : dev.status === 'low_battery'
                            ? 'bg-[#F59E0B]'
                            : 'bg-[#E5484D]'
                      }`}
                    />
                    <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                      <span className="font-semibold text-[13px] text-[#17211B] truncate">
                        {dev.name}
                      </span>
                      <span className="text-[11px] text-[#77837C]">
                        {dev.code} · {dev.type}
                        {dev.status === 'low_battery' ? ` · Baterai ${dev.battery}%` : ''}
                      </span>
                    </div>
                    <img
                      src={
                        isProblem
                          ? '/assets/figma/fc0b96f0b236edf7.svg'
                          : '/assets/figma/bd05ce53c17c8a69.svg'
                      }
                      alt=""
                      width={16}
                      height={16}
                      className="size-[16px] shrink-0"
                    />
                  </div>
                  {dev.warningText && (
                    <div className="bg-[#FDF3DC] flex items-center gap-[6px] px-[10px] py-[6px] rounded-[10px] w-fit">
                      <img src="/assets/figma/1912d1162f366598.svg" alt="" width={13} height={13} />
                      <span className="font-medium text-[11px] text-[#A06A16]">
                        {dev.warningText}
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Network Status Card */}
        <div className="bg-white flex flex-col gap-[10px] p-[20px] rounded-[24px] shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-[16px] text-[#17211B]">Status jaringan</h2>
            <button
              type="button"
              onClick={syncDevices}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#15803D] hover:underline cursor-pointer"
            >
              <RefreshCw className="size-3" /> Sinkronkan
            </button>
          </div>
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-[#77837C]">Gateway LoRa</span>
            <span className="font-semibold text-[#17211B]">Terhubung</span>
          </div>
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-[#77837C]">Baterai sensor (rata-rata)</span>
            <span className="font-semibold text-[#17211B]">{avgBattery}%</span>
          </div>
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-[#77837C]">Sinkron terakhir</span>
            <span className="font-semibold text-[#17211B]">{lastSyncTime}</span>
          </div>
        </div>
      </div>

      {/* Column 2: Field Camera & Analytics */}
      <div className="lg:col-span-5 xl:col-span-5 flex flex-col gap-[20px]">
        {/* Field Camera Card */}
        <div className="bg-white h-[340px] sm:h-[360px] overflow-hidden relative rounded-[24px] shadow-card w-full">
          <img
            src="/assets/figma/ef4b47fe592b027d.svg"
            alt={activeCamera.name}
            className="w-full h-full object-cover"
          />

          {/* Camera Badge */}
          <div className="absolute left-[16px] top-[16px] bg-[#17211B]/60 backdrop-blur-sm flex gap-[6px] items-center px-[12px] py-[6px] rounded-[14px]">
            <img src="/assets/figma/e4c3c04f12ca1073.svg" alt="" width={13} height={13} />
            <span className="font-medium text-[12px] text-white">{activeCamera.name}</span>
          </div>

          {/* Expand Button */}
          <button
            type="button"
            onClick={() => setIsCamModalOpen(true)}
            aria-label="Perbesar kamera"
            className="absolute right-[16px] top-[16px] bg-white/25 hover:bg-white/40 transition flex items-center justify-center rounded-[11px] size-[32px] cursor-pointer"
          >
            <img src="/assets/figma/92f7e7d586f68ad6.svg" alt="" width={18} height={18} />
          </button>

          {/* Interactive Zone Pills */}
          {activeCamera.zones.map((zone) => {
            const active = selectedZone?.id === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => setSelectedZone(active ? null : zone)}
                style={{ left: `${zone.xPercent}%`, top: `${zone.yPercent}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex gap-[6px] items-center px-[10px] py-[4px] rounded-[12px] shadow-sm transition cursor-pointer ${
                  active
                    ? 'bg-[#14281C] text-white scale-105'
                    : 'bg-white/95 text-[#17211B] hover:bg-white'
                }`}
              >
                <span
                  className={`size-[6px] rounded-full ${
                    active ? 'bg-[#2DB766]' : 'bg-[#1FA155]'
                  }`}
                />
                <span className="font-medium text-[11px] whitespace-nowrap">{zone.label}</span>
              </button>
            );
          })}

          {/* Selected Zone Info Toast inside camera */}
          {selectedZone && (
            <div className="absolute left-[16px] bottom-[56px] bg-white/95 backdrop-blur-sm rounded-[14px] px-3 py-2 shadow-md max-w-[240px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[12px] text-[#17211B]">
                  {selectedZone.label} · {selectedZone.status}
                </span>
                <span className="text-[11px] font-semibold text-[#15803D]">
                  {selectedZone.moisture}%
                </span>
              </div>
              <p className="text-[11px] text-[#77837C] mt-0.5">{selectedZone.note}</p>
            </div>
          )}

          {/* Bottom-left counter */}
          <span className="absolute left-[16px] bottom-[16px] font-medium text-[12px] text-white bg-[#17211B]/40 px-2.5 py-1 rounded-full">
            {(cameraIndex % cameras.length) + 1}/{cameras.length}
          </span>

          {/* Bottom-right Camera Controls */}
          <div className="absolute right-[16px] bottom-[16px] flex gap-[8px]">
            <button
              type="button"
              onClick={() => {
                setSelectedZone(null);
                setCameraIndex((i) => (i - 1 + cameras.length) % cameras.length);
              }}
              aria-label="Kamera sebelumnya"
              className="bg-white/30 hover:bg-white/45 backdrop-blur-sm transition h-[40px] w-[44px] rounded-[14px] flex items-center justify-center cursor-pointer"
            >
              <img src="/assets/figma/98fbd9443f923a71.svg" alt="" width={18} height={18} />
            </button>
            <button
              type="button"
              onClick={() => captureSnapshot(activeCamera.id)}
              title="Ambil gambar"
              aria-label="Ambil gambar"
              className="bg-white/30 hover:bg-white/45 backdrop-blur-sm transition h-[40px] w-[44px] rounded-[14px] flex items-center justify-center cursor-pointer"
            >
              <img src="/assets/figma/a6bd5692f5e8df91.svg" alt="" width={18} height={18} />
            </button>
            <button
              type="button"
              onClick={() => toggleCameraNotif(activeCamera.id)}
              title={activeCamera.notificationsEnabled ? 'Notifikasi aktif' : 'Notifikasi nonaktif'}
              aria-label="Notifikasi kamera"
              className={`backdrop-blur-sm transition h-[40px] w-[44px] rounded-[14px] flex items-center justify-center cursor-pointer ${
                activeCamera.notificationsEnabled
                  ? 'bg-[#1FA155]/85 hover:bg-[#1FA155]'
                  : 'bg-white/30 hover:bg-white/45'
              }`}
            >
              <img src="/assets/figma/63d94291c2b7e7ce.svg" alt="" width={18} height={18} />
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedZone(null);
                setCameraIndex((i) => (i + 1) % cameras.length);
              }}
              aria-label="Kamera berikutnya"
              className="bg-white/30 hover:bg-white/45 backdrop-blur-sm transition h-[40px] w-[44px] rounded-[14px] flex items-center justify-center cursor-pointer"
            >
              <img src="/assets/figma/e4b9358600c0159f.svg" alt="" width={18} height={18} />
            </button>
          </div>
        </div>

        {/* Analytics Card */}
        <div className="bg-white flex flex-col gap-[12px] p-[20px] rounded-[24px] shadow-card flex-1 justify-between">
          {/* Tabs */}
          <div className="flex gap-[22px] border-b border-[#E3E9E5]/60">
            {(['Tanaman', 'Tanah', 'Air', 'Cuaca'] as AnalyticsTab[]).map((tab) => {
              const active = analyticsTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setAnalyticsTab(tab);
                    setHoverPointIdx(null);
                  }}
                  className="flex flex-col gap-[6px] pb-0 cursor-pointer"
                >
                  <span
                    className={`text-[13px] transition ${
                      active
                        ? 'font-semibold text-[#17211B]'
                        : 'font-medium text-[#77837C] hover:text-[#17211B]'
                    }`}
                  >
                    {tab}
                  </span>
                  <div
                    className={`h-[2px] w-full rounded-full transition ${
                      active ? 'bg-[#1FA155]' : 'bg-transparent'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Big Metric */}
          <div className="flex flex-wrap items-center gap-[14px]">
            <div className="flex items-baseline gap-[2px] font-light">
              <span className="text-[44px] sm:text-[48px] leading-none text-[#17211B]">
                {chart.bigValue}
              </span>
              <span className="text-[22px] text-[#77837C]">{chart.unit}</span>
            </div>
            <span className="bg-[#E3F4E9] text-[#15803D] font-semibold text-[11px] px-[8px] py-[3px] rounded-[10px]">
              {chart.badge}
            </span>
            <p className="text-[11px] leading-[15px] text-[#77837C] flex-1 min-w-[160px]">
              {chart.description}
            </p>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-medium text-[12px] text-[#77837C]">{chart.subtitle}</span>
            {hoverPointIdx !== null && (
              <span className="text-[11px] font-semibold text-[#15803D] bg-[#E3F4E9] px-2 py-0.5 rounded-full">
                Nilai: {chart.points[hoverPointIdx]}
                {chart.unit}
              </span>
            )}
          </div>

          {/* Interactive SVG Chart */}
          <div className="w-full h-[165px] relative">
            <svg
              viewBox={`0 0 ${chartGeometry.w} ${chartGeometry.h}`}
              className="w-full h-full overflow-visible"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="srimuktiAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1FA155" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#1FA155" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[0, 0.33, 0.66, 1].map((ratio) => (
                <line
                  key={ratio}
                  x1={0}
                  x2={chartGeometry.w}
                  y1={ratio * chartGeometry.h}
                  y2={ratio * chartGeometry.h}
                  stroke="#E3E9E5"
                  strokeDasharray="3 3"
                  strokeWidth={1}
                />
              ))}
              <path d={chartGeometry.areaPath} fill="url(#srimuktiAreaGrad)" />
              <path
                d={chartGeometry.linePath}
                fill="none"
                stroke="#1FA155"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {chartGeometry.coords.map((pt, idx) => (
                <g key={idx}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoverPointIdx === idx || idx === chartGeometry.coords.length - 1 ? 5 : 3}
                    fill={
                      hoverPointIdx === idx || idx === chartGeometry.coords.length - 1
                        ? '#FFFFFF'
                        : 'transparent'
                    }
                    stroke={
                      hoverPointIdx === idx || idx === chartGeometry.coords.length - 1
                        ? '#1FA155'
                        : 'transparent'
                    }
                    strokeWidth={2.5}
                  />
                  <rect
                    x={pt.x - 12}
                    y={0}
                    width={24}
                    height={chartGeometry.h}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoverPointIdx(idx)}
                    onMouseLeave={() => setHoverPointIdx(null)}
                  />
                </g>
              ))}
            </svg>
          </div>

          <div className="flex justify-between font-medium text-[10px] text-[#77837C]">
            {chart.labels.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-[10px]">
            {chart.mini.map((m) => (
              <div key={m.label} className="bg-[#F4F7F5] rounded-[14px] p-[12px] flex flex-col gap-[3px]">
                <span className="text-[11px] text-[#77837C]">{m.label}</span>
                <span className="font-medium text-[15px] sm:text-[16px] text-[#17211B]">
                  {m.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Column 3: Device Controls & Alerts */}
      <div className="lg:col-span-3 xl:col-span-3 flex flex-col gap-[20px]">
        {/* Device Control Card */}
        <div className="bg-white flex flex-col gap-[10px] p-[20px] rounded-[24px] shadow-card">
          <h2 className="font-semibold text-[16px] text-[#17211B]">Kontrol perangkat</h2>

          {/* Pompa air */}
          <div className="bg-[#F4F7F5] flex items-center gap-[12px] pl-[12px] pr-[14px] py-[11px] rounded-[16px]">
            <div
              className={`size-[36px] rounded-[12px] flex items-center justify-center shrink-0 ${
                controls.waterPump ? 'bg-[#E3F4E9]' : 'bg-[#E9EEEA]'
              }`}
            >
              <img src="/assets/figma/2b83f81045a0f4a6.svg" alt="" width={18} height={18} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[13px] text-[#17211B] truncate">Pompa air</p>
              <p className="text-[11px] text-[#77837C]">
                Tenaga surya · {controls.waterPump ? 'Aktif' : 'Nonaktif'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={controls.waterPump}
              onClick={() => toggleControl('waterPump')}
              className={`w-[44px] h-[26px] rounded-full p-0.5 transition shrink-0 cursor-pointer ${
                controls.waterPump ? 'bg-[#1FA155]' : 'bg-[#C5D0C8]'
              }`}
            >
              <span
                className={`block size-[22px] bg-white rounded-full shadow transition-transform ${
                  controls.waterPump ? 'translate-x-[18px]' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Irigasi otomatis */}
          <div className="bg-[#F4F7F5] flex flex-col gap-2 pl-[12px] pr-[14px] py-[11px] rounded-[16px]">
            <div className="flex items-center gap-[12px]">
              <div
                className={`size-[36px] rounded-[12px] flex items-center justify-center shrink-0 ${
                  controls.autoIrrigation ? 'bg-[#E3F4E9]' : 'bg-[#E9EEEA]'
                }`}
              >
                <img src="/assets/figma/4ddc13504b36709b.svg" alt="" width={18} height={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[13px] text-[#17211B] truncate">Irigasi otomatis</p>
                <button
                  type="button"
                  onClick={() => setEditingThreshold((v) => !v)}
                  className="text-[11px] text-[#77837C] hover:text-[#15803D] underline decoration-dotted cursor-pointer"
                >
                  Jika tanah &lt; {controls.autoIrrigationThreshold}%
                </button>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={controls.autoIrrigation}
                onClick={() => toggleControl('autoIrrigation')}
                className={`w-[44px] h-[26px] rounded-full p-0.5 transition shrink-0 cursor-pointer ${
                  controls.autoIrrigation ? 'bg-[#1FA155]' : 'bg-[#C5D0C8]'
                }`}
              >
                <span
                  className={`block size-[22px] bg-white rounded-full shadow transition-transform ${
                    controls.autoIrrigation ? 'translate-x-[18px]' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
            {editingThreshold && (
              <div className="flex items-center gap-2 pt-1">
                <span className="text-[11px] text-[#3A4A40]">Ambang:</span>
                <input
                  type="range"
                  min={35}
                  max={75}
                  value={controls.autoIrrigationThreshold}
                  onChange={(e) => updateIrrigationThreshold(Number(e.target.value))}
                  className="flex-1 accent-[#1FA155]"
                />
                <span className="text-[11px] font-semibold text-[#15803D]">
                  {controls.autoIrrigationThreshold}%
                </span>
              </div>
            )}
          </div>

          {/* Lampu perangkap hama */}
          <div className="bg-[#F4F7F5] flex items-center gap-[12px] pl-[12px] pr-[14px] py-[11px] rounded-[16px]">
            <div
              className={`size-[36px] rounded-[12px] flex items-center justify-center shrink-0 ${
                controls.pestTrapLamp ? 'bg-[#E3F4E9]' : 'bg-[#E9EEEA]'
              }`}
            >
              <img src="/assets/figma/4cd876a3ebcf12d3.svg" alt="" width={18} height={18} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[13px] text-[#17211B] truncate">
                Lampu perangkap hama
              </p>
              <p className="text-[11px] text-[#77837C]">Jadwal {controls.pestLampSchedule}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={controls.pestTrapLamp}
              onClick={() => toggleControl('pestTrapLamp')}
              className={`w-[44px] h-[26px] rounded-full p-0.5 transition shrink-0 cursor-pointer ${
                controls.pestTrapLamp ? 'bg-[#1FA155]' : 'bg-[#C5D0C8]'
              }`}
            >
              <span
                className={`block size-[22px] bg-white rounded-full shadow transition-transform ${
                  controls.pestTrapLamp ? 'translate-x-[18px]' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Peringatan hujan */}
          <div className="bg-[#F4F7F5] flex items-center gap-[12px] pl-[12px] pr-[14px] py-[11px] rounded-[16px]">
            <div
              className={`size-[36px] rounded-[12px] flex items-center justify-center shrink-0 ${
                controls.rainAlert ? 'bg-[#E3F4E9]' : 'bg-[#E9EEEA]'
              }`}
            >
              <img src="/assets/figma/941c6741174921cd.svg" alt="" width={18} height={18} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[13px] text-[#17211B] truncate">Peringatan hujan</p>
              <p className="text-[11px] text-[#77837C]">Notifikasi ke ponsel</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={controls.rainAlert}
              onClick={() => toggleControl('rainAlert')}
              className={`w-[44px] h-[26px] rounded-full p-0.5 transition shrink-0 cursor-pointer ${
                controls.rainAlert ? 'bg-[#1FA155]' : 'bg-[#C5D0C8]'
              }`}
            >
              <span
                className={`block size-[22px] bg-white rounded-full shadow transition-transform ${
                  controls.rainAlert ? 'translate-x-[18px]' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Alerts Card */}
        <div className="bg-white flex flex-col gap-[10px] p-[20px] rounded-[24px] shadow-card flex-1">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-[16px] text-[#17211B]">Peringatan</h2>
            <span className="bg-[#FDF3DC] text-[#A06A16] font-semibold text-[11px] px-[8px] py-[2px] rounded-[10px]">
              {activeAlertsCount} aktif
            </span>
          </div>

          <div className="flex flex-col gap-[8px]">
            {alerts.map((alert) => {
              const iconBg =
                alert.severity === 'danger'
                  ? 'bg-[#FCE8E8]'
                  : alert.severity === 'info'
                    ? 'bg-[#E4EDF6]'
                    : 'bg-[#FDF3DC]';
              const iconSrc =
                alert.icon === 'wifi'
                  ? '/assets/figma/cddd8281ba5d399d.svg'
                  : alert.icon === 'moisture'
                    ? '/assets/figma/5f9b3e87d33b6315.svg'
                    : alert.icon === 'cloud'
                      ? '/assets/figma/eee61942f8f20f9f.svg'
                      : '/assets/figma/0682c459908c330c.svg';
              return (
                <button
                  key={alert.id}
                  type="button"
                  onClick={() => !alert.resolved && resolveAlert(alert.id)}
                  title={alert.resolved ? 'Sudah selesai' : 'Klik untuk tandai selesai'}
                  className={`flex gap-[12px] items-center py-[6px] px-1.5 -mx-1.5 rounded-[12px] text-left transition cursor-pointer ${
                    alert.resolved ? 'opacity-45 line-through' : 'hover:bg-[#F4F7F5]'
                  }`}
                >
                  <div
                    className={`${iconBg} flex items-center justify-center rounded-[12px] size-[38px] shrink-0`}
                  >
                    <img src={iconSrc} alt="" width={18} height={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[12px] leading-[16px] text-[#17211B]">
                      {alert.title}
                    </p>
                    <p className="text-[11px] text-[#77837C]">{alert.source}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Add / Manage IoT Device Modal (FR3.8) */}
      {isDeviceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17211B]/40 backdrop-blur-[2px]">
          <div className="bg-white w-full max-w-[460px] rounded-[24px] shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[17px] font-semibold text-[#17211B]">
                  Tambah Perangkat IoT (FR3.8)
                </h3>
                <p className="text-[12px] text-[#77837C]">
                  Hubungkan sensor, kamera, atau aktuator baru ke {activeLand.shortName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDeviceModalOpen(false)}
                className="size-8 rounded-full bg-[#F4F7F5] flex items-center justify-center cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleAddDevice} className="space-y-3">
              <div>
                <label className="text-[12px] font-medium text-[#3A4A40] block mb-1">
                  Nama perangkat
                </label>
                <input
                  type="text"
                  required
                  value={devName}
                  onChange={(e) => setDevName(e.target.value)}
                  placeholder="Contoh: Sensor Level Air Petak 2"
                  className="w-full bg-[#F4F7F5] border border-[#E3E9E5] rounded-[14px] px-3.5 py-2.5 text-[13px] focus:outline-none focus:border-[#1FA155]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[12px] font-medium text-[#3A4A40] block mb-1">
                    ID / Kode Node
                  </label>
                  <input
                    type="text"
                    value={devCode}
                    onChange={(e) => setDevCode(e.target.value)}
                    placeholder="#WL204"
                    className="w-full bg-[#F4F7F5] border border-[#E3E9E5] rounded-[14px] px-3.5 py-2.5 text-[13px] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-medium text-[#3A4A40] block mb-1">Tipe</label>
                  <select
                    value={devType}
                    onChange={(e) => setDevType(e.target.value as DeviceType)}
                    className="w-full bg-[#F4F7F5] border border-[#E3E9E5] rounded-[14px] px-3 py-2.5 text-[13px]"
                  >
                    <option value="Sensor">Sensor</option>
                    <option value="Kamera">Kamera</option>
                    <option value="Aktuator">Aktuator</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[12px] font-medium text-[#3A4A40] block mb-1">Koneksi</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['LoRa', 'WiFi', '4G / Seluler'] as ConnectionType[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setDevConn(c)}
                      className={`py-2 rounded-[12px] text-[12px] font-medium border cursor-pointer ${
                        devConn === c
                          ? 'bg-[#E3F4E9] border-[#1FA155] text-[#15803D]'
                          : 'bg-[#F4F7F5] border-[#E3E9E5] text-[#3A4A40]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#1FA155] hover:bg-[#15803D] text-white text-[13px] font-semibold flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                <Plus className="size-4" /> Hubungkan Perangkat
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Selected Device Detail Modal */}
      {selectedDevice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17211B]/40 backdrop-blur-[2px]">
          <div className="bg-white w-full max-w-[400px] rounded-[24px] shadow-2xl p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-semibold text-[#15803D] bg-[#E3F4E9] px-2.5 py-0.5 rounded-full">
                  {selectedDevice.code} · {selectedDevice.type}
                </span>
                <h3 className="text-[17px] font-semibold text-[#17211B] mt-2">
                  {selectedDevice.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDevice(null)}
                className="size-8 rounded-full bg-[#F4F7F5] flex items-center justify-center cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="bg-[#F4F7F5] rounded-[16px] p-4 space-y-2 text-[12px]">
              <div className="flex justify-between">
                <span className="text-[#77837C]">Status</span>
                <span className="font-semibold text-[#17211B]">
                  {selectedDevice.status === 'online'
                    ? 'Terhubung'
                    : selectedDevice.status === 'low_battery'
                      ? 'Baterai Rendah'
                      : 'Terputus'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#77837C]">Koneksi</span>
                <span className="font-semibold text-[#17211B]">{selectedDevice.connection}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#77837C]">Baterai</span>
                <span className="font-semibold text-[#17211B]">{selectedDevice.battery}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#77837C]">Sinkron terakhir</span>
                <span className="font-semibold text-[#17211B]">{selectedDevice.lastSeen}</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  removeDevice(selectedDevice.id);
                  setSelectedDevice(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#FCE8E8] text-[#B42318] text-[12px] font-semibold cursor-pointer"
              >
                <Trash2 className="size-3.5" /> Hapus
              </button>
              <button
                type="button"
                onClick={() => {
                  reconnectDevice(selectedDevice.id);
                  setSelectedDevice(null);
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1FA155] text-white text-[12px] font-semibold cursor-pointer"
              >
                <Wifi className="size-3.5" /> Sinkron / Hubungkan Ulang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Camera Modal */}
      {isCamModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17211B]/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-[720px] rounded-[24px] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E3E9E5]">
              <div className="flex items-center gap-2">
                <Maximize2 className="size-4 text-[#1FA155]" />
                <div>
                  <h3 className="text-[15px] font-semibold text-[#17211B]">{activeCamera.name}</h3>
                  <p className="text-[11px] text-[#77837C]">
                    {activeCamera.location}
                    {activeCamera.lastSnapshotAt
                      ? ` · Snapshot terakhir: ${activeCamera.lastSnapshotAt}`
                      : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCamModalOpen(false)}
                className="size-8 rounded-full bg-[#F4F7F5] flex items-center justify-center cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="relative h-[380px]">
              <img
                src="/assets/figma/ef4b47fe592b027d.svg"
                alt={activeCamera.name}
                className="w-full h-full object-cover"
              />
              {activeCamera.zones.map((z) => (
                <div
                  key={z.id}
                  style={{ left: `${z.xPercent}%`, top: `${z.yPercent}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 bg-white/95 px-3 py-1.5 rounded-[12px] shadow text-[11px]"
                >
                  <p className="font-semibold text-[#17211B]">
                    {z.label} ({z.moisture}%)
                  </p>
                  <p className="text-[#77837C] text-[10px]">{z.note}</p>
                </div>
              ))}
            </div>
            <div className="p-4 flex items-center justify-between bg-[#F4F7F5]">
              <button
                type="button"
                onClick={() => captureSnapshot(activeCamera.id)}
                className="inline-flex items-center gap-2 bg-[#1FA155] text-white text-[12px] font-semibold px-4 py-2 rounded-full cursor-pointer"
              >
                <Camera className="size-4" /> Ambil Gambar Sekarang
              </button>
              <button
                type="button"
                onClick={() => setIsCamModalOpen(false)}
                className="text-[12px] font-medium text-[#3A4A40] px-4 py-2 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
