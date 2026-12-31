import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ALERTS,
  INITIAL_CAMERAS,
  INITIAL_CART,
  INITIAL_CHAT,
  INITIAL_CONTROLS,
  INITIAL_DEVICES,
  INITIAL_FORUM_TOPICS,
  INITIAL_LANDS,
  INITIAL_NEWS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  INITIAL_TASKS,
  INITIAL_USER,
} from '../data/initialData';
import {
  AlertItem,
  AppSettings,
  CartItem,
  ChatMessage,
  DeviceControlState,
  FieldCamera,
  ForumTopic,
  IoTDevice,
  LandPlot,
  MarketplaceProduct,
  NavPage,
  NewsItem,
  OrderRecord,
  TaskItem,
  UserProfile,
} from '../types/srimukti';

export type AnalyticsTab = 'Tanaman' | 'Tanah' | 'Air' | 'Cuaca';

interface PersistedState {
  isAuthenticated: boolean;
  user: UserProfile;
  lands: LandPlot[];
  activeLandId: string;
  tasks: TaskItem[];
  chatMessages: ChatMessage[];
  devices: IoTDevice[];
  cameras: FieldCamera[];
  controls: DeviceControlState;
  alerts: AlertItem[];
  wishlistIds: string[];
  cart: CartItem[];
  orders: OrderRecord[];
  forumTopics: ForumTopic[];
  settings: AppSettings;
  lastSyncTime: string;
}

const STORAGE_KEY = 'srimukti_dashboard_state_v1';

interface AppContextValue extends PersistedState {
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  analyticsTab: AnalyticsTab;
  setAnalyticsTab: (tab: AnalyticsTab) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  news: NewsItem[];
  products: MarketplaceProduct[];
  activeLand: LandPlot;
  setActiveLandId: (id: string) => void;
  addLand: (land: Omit<LandPlot, 'id'>) => void;
  login: (identifier: string, remember?: boolean) => void;
  register: (payload: { name: string; identifier: string; landName: string; areaHa: number }) => void;
  logout: () => void;
  updateUser: (patch: Partial<UserProfile>) => void;
  toggleTask: (taskId: string) => void;
  addTask: (task: Omit<TaskItem, 'id'>) => void;
  deleteTask: (taskId: string) => void;
  sendChatMessage: (text: string) => void;
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
  addDevice: (device: Omit<IoTDevice, 'id' | 'lastSeen'>) => void;
  removeDevice: (deviceId: string) => void;
  reconnectDevice: (deviceId: string) => void;
  syncDevices: () => void;
  captureSnapshot: (cameraId: string) => void;
  toggleCameraNotif: (cameraId: string) => void;
  toggleControl: (key: 'waterPump' | 'autoIrrigation' | 'pestTrapLamp' | 'rainAlert') => void;
  updateIrrigationThreshold: (value: number) => void;
  resolveAlert: (alertId: string) => void;
  toggleWishlist: (productId: string) => void;
  addToCart: (productId: string, qty?: number) => void;
  updateCartQty: (productId: string, delta: number) => void;
  clearCart: () => void;
  placeOrder: (payload: { address: string; paymentMethod: string }) => OrderRecord;
  addForumTopic: (payload: {
    title: string;
    category: ForumTopic['category'];
    excerpt: string;
  }) => void;
  toggleLikeTopic: (topicId: string) => void;
  addForumReply: (topicId: string, text: string) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  isAlertsOpen: boolean;
  setIsAlertsOpen: (open: boolean) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
  isProfileOpen: boolean;
  setIsProfileOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        isAuthenticated: parsed.isAuthenticated ?? true,
        user: parsed.user ?? INITIAL_USER,
        lands: parsed.lands?.length ? parsed.lands : INITIAL_LANDS,
        activeLandId: parsed.activeLandId ?? INITIAL_LANDS[0].id,
        tasks: parsed.tasks ?? INITIAL_TASKS,
        chatMessages: parsed.chatMessages ?? INITIAL_CHAT,
        devices: parsed.devices ?? INITIAL_DEVICES,
        cameras: parsed.cameras ?? INITIAL_CAMERAS,
        controls: parsed.controls ?? INITIAL_CONTROLS,
        alerts: parsed.alerts ?? INITIAL_ALERTS,
        wishlistIds: parsed.wishlistIds ?? [],
        cart: parsed.cart ?? INITIAL_CART,
        orders: parsed.orders ?? INITIAL_ORDERS,
        forumTopics: parsed.forumTopics ?? INITIAL_FORUM_TOPICS,
        settings: parsed.settings ?? INITIAL_SETTINGS,
        lastSyncTime: parsed.lastSyncTime ?? '22.29 WIB',
      };
    }
  } catch {
    // Fallback to defaults if storage is unavailable
  }

  return {
    isAuthenticated: true,
    user: INITIAL_USER,
    lands: INITIAL_LANDS,
    activeLandId: INITIAL_LANDS[0].id,
    tasks: INITIAL_TASKS,
    chatMessages: INITIAL_CHAT,
    devices: INITIAL_DEVICES,
    cameras: INITIAL_CAMERAS,
    controls: INITIAL_CONTROLS,
    alerts: INITIAL_ALERTS,
    wishlistIds: [],
    cart: INITIAL_CART,
    orders: INITIAL_ORDERS,
    forumTopics: INITIAL_FORUM_TOPICS,
    settings: INITIAL_SETTINGS,
    lastSyncTime: '22.29 WIB',
  };
}

function nowWibString(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}.${mm} WIB`;
}

export function formatRupiah(value: number): string {
  return 'Rp' + Math.round(value).toLocaleString('id-ID');
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activePage, setActivePage] = useState<NavPage>('beranda');
  const [analyticsTab, setAnalyticsTab] = useState<AnalyticsTab>('Tanaman');
  const [globalSearch, setGlobalSearch] = useState('');
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const activeLand = state.lands.find((l) => l.id === state.activeLandId) ?? state.lands[0];

  const setActiveLandId = (id: string) => {
    const land = state.lands.find((l) => l.id === id);
    setState((prev) => ({ ...prev, activeLandId: id }));
    if (land) showToast(`Memuat data ${land.name}`);
  };

  const addLand = (land: Omit<LandPlot, 'id'>) => {
    const id = 'lahan-' + Date.now();
    setState((prev) => ({
      ...prev,
      lands: [...prev.lands, { ...land, id }],
      activeLandId: id,
    }));
    showToast(`${land.name} berhasil ditambahkan`);
  };

  const login = (identifier: string) => {
    const trimmed = identifier.trim();
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: trimmed
        ? {
            ...prev.user,
            email: trimmed.includes('@') ? trimmed : prev.user.email,
            phone: !trimmed.includes('@') ? trimmed : prev.user.phone,
          }
        : prev.user,
    }));
    setActivePage('beranda');
    showToast('Selamat datang kembali di Srimukti');
  };

  const register = (payload: {
    name: string;
    identifier: string;
    landName: string;
    areaHa: number;
  }) => {
    const landId = 'lahan-' + Date.now();
    const initial = payload.name.trim().charAt(0).toUpperCase() || 'P';
    const newLand: LandPlot = {
      ...INITIAL_LANDS[0],
      id: landId,
      name: payload.landName.trim() || 'Lahan Sawah Baru',
      shortName: payload.landName.trim() || 'Sawah Baru',
      areaHa: payload.areaHa || 1.5,
      locationLabel: 'Lahan Baru Terdaftar',
      coordinates: { xPercent: 48, yPercent: 54 },
    };

    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: {
        ...prev.user,
        name: payload.name.trim() || 'Petani Srimukti',
        email: payload.identifier.includes('@') ? payload.identifier : prev.user.email,
        phone: !payload.identifier.includes('@') ? payload.identifier : prev.user.phone,
        avatarInitial: initial,
      },
      lands: [...prev.lands, newLand],
      activeLandId: landId,
    }));
    setActivePage('beranda');
    showToast('Akun & lahan pertama berhasil dibuat');
  };

  const logout = () => {
    setIsProfileOpen(false);
    setIsSettingsOpen(false);
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    showToast('Anda telah keluar dari akun');
  };

  const updateUser = (patch: Partial<UserProfile>) => {
    setState((prev) => {
      const nextName = patch.name ?? prev.user.name;
      return {
        ...prev,
        user: {
          ...prev.user,
          ...patch,
          avatarInitial: nextName.trim().charAt(0).toUpperCase() || prev.user.avatarInitial,
        },
      };
    });
    showToast('Profil berhasil diperbarui');
  };

  const toggleTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
    }));
  };

  const addTask = (task: Omit<TaskItem, 'id'>) => {
    const newTask: TaskItem = { ...task, id: 'task-' + Date.now() };
    setState((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
    showToast(`Tugas "${task.title}" ditambahkan`);
  };

  const deleteTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    showToast('Tugas dihapus');
  };

  const sendChatMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const userMsg: ChatMessage = {
      id: 'u-' + Date.now(),
      sender: 'user',
      text: clean,
      timestamp: nowWibString(),
    };

    const lower = clean.toLowerCase();
    let reply = `Berdasarkan data ${activeLand.name} (suhu ${activeLand.temperature}°C, kelembapan tanah ${activeLand.soilMoisture}%), ${activeLand.advice}`;
    if (lower.includes('hama') || lower.includes('wereng')) {
      reply = `Risiko hama di ${activeLand.name} saat ini berstatus "${activeLand.pestRisk}". Periksa pangkal batang pagi ini dan aktifkan lampu perangkap hama pukul 18.00–05.00 lewat Menu IoT.`;
    } else if (lower.includes('pompa') || lower.includes('air') || lower.includes('irigasi')) {
      reply = `Kelembapan tanah ${activeLand.name} berada di ${activeLand.soilMoisture}%. ${
        activeLand.soilMoisture < 55
          ? 'Disarankan menyalakan pompa air karena berada di bawah ambang 55%.'
          : 'Kondisi air sudah cukup baik. Pertahankan tinggi genangan sekitar 4–5 cm.'
      }`;
    } else if (lower.includes('sensor') || lower.includes('iot') || lower.includes('baterai')) {
      const offlineCount = state.devices.filter((d) => d.status !== 'online').length;
      reply = `Terdapat ${state.devices.length} perangkat terdaftar (${offlineCount} perlu perhatian: sensor #TH011 sinyal terputus & #WS004 baterai 18%). Anda bisa sinkron ulang atau beli pengganti di Marketplace.`;
    } else if (lower.includes('pupuk') || lower.includes('cuaca') || lower.includes('hujan')) {
      reply = `${activeLand.advice} Status Nitrogen saat ini: ${activeLand.nitrogenStatus} dengan pH tanah ${activeLand.phSoil}.`;
    }

    const assistantMsg: ChatMessage = {
      id: 'a-' + (Date.now() + 1),
      sender: 'assistant',
      text: reply,
      timestamp: nowWibString(),
    };

    setState((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, userMsg, assistantMsg],
    }));
  };

  const addDevice = (device: Omit<IoTDevice, 'id' | 'lastSeen'>) => {
    const newDev: IoTDevice = {
      ...device,
      id: 'dev-' + Date.now(),
      lastSeen: nowWibString(),
    };
    setState((prev) => ({ ...prev, devices: [newDev, ...prev.devices] }));
    showToast(`Perangkat ${device.name} (${device.code}) terhubung`);
  };

  const removeDevice = (deviceId: string) => {
    setState((prev) => ({
      ...prev,
      devices: prev.devices.filter((d) => d.id !== deviceId),
    }));
    showToast('Perangkat dihapus dari daftar');
  };

  const reconnectDevice = (deviceId: string) => {
    setState((prev) => ({
      ...prev,
      devices: prev.devices.map((d) =>
        d.id === deviceId
          ? { ...d, status: d.battery < 20 ? 'low_battery' : 'online', warningText: undefined, lastSeen: nowWibString() }
          : d
      ),
      lastSyncTime: nowWibString(),
    }));
    showToast('Koneksi perangkat berhasil dipulihkan');
  };

  const syncDevices = () => {
    const t = nowWibString();
    setState((prev) => ({ ...prev, lastSyncTime: t }));
    showToast(`Semua node disinkronkan pada ${t}`);
  };

  const captureSnapshot = (cameraId: string) => {
    const time = nowWibString();
    setState((prev) => ({
      ...prev,
      cameras: prev.cameras.map((c) => (c.id === cameraId ? { ...c, lastSnapshotAt: time } : c)),
    }));
    showToast(`Tangkapan layar kamera disimpan (${time})`);
  };

  const toggleCameraNotif = (cameraId: string) => {
    setState((prev) => ({
      ...prev,
      cameras: prev.cameras.map((c) =>
        c.id === cameraId ? { ...c, notificationsEnabled: !c.notificationsEnabled } : c
      ),
    }));
    showToast('Pengaturan notifikasi kamera diperbarui');
  };

  const toggleControl = (key: 'waterPump' | 'autoIrrigation' | 'pestTrapLamp' | 'rainAlert') => {
    setState((prev) => {
      const nextVal = !prev.controls[key];
      return {
        ...prev,
        controls: { ...prev.controls, [key]: nextVal },
      };
    });
  };

  const updateIrrigationThreshold = (value: number) => {
    setState((prev) => ({
      ...prev,
      controls: { ...prev.controls, autoIrrigationThreshold: value },
    }));
  };

  const resolveAlert = (alertId: string) => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) => (a.id === alertId ? { ...a, resolved: true } : a)),
    }));
    showToast('Peringatan ditandai selesai');
  };

  const toggleWishlist = (productId: string) => {
    setState((prev) => {
      const exists = prev.wishlistIds.includes(productId);
      return {
        ...prev,
        wishlistIds: exists
          ? prev.wishlistIds.filter((id) => id !== productId)
          : [...prev.wishlistIds, productId],
      };
    });
  };

  const addToCart = (productId: string, qty = 1) => {
    const product = INITIAL_PRODUCTS.find((p) => p.id === productId);
    setState((prev) => {
      const existing = prev.cart.find((c) => c.productId === productId);
      if (existing) {
        return {
          ...prev,
          cart: prev.cart.map((c) =>
            c.productId === productId ? { ...c, quantity: c.quantity + qty } : c
          ),
        };
      }
      return { ...prev, cart: [...prev.cart, { productId, quantity: qty }] };
    });
    if (product) showToast(`${product.name} ditambahkan ke keranjang`);
  };

  const updateCartQty = (productId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart
        .map((c) => (c.productId === productId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0),
    }));
  };

  const clearCart = () => {
    setState((prev) => ({ ...prev, cart: [] }));
    showToast('Keranjang dikosongkan');
  };

  const placeOrder = (payload: { address: string; paymentMethod: string }): OrderRecord => {
    const items = state.cart
      .map((ci) => {
        const p = INITIAL_PRODUCTS.find((pr) => pr.id === ci.productId);
        if (!p) return null;
        return { productId: p.id, name: p.name, quantity: ci.quantity, price: p.price };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const subtotal = items.reduce((acc, it) => acc + it.price * it.quantity, 0);
    const discount = subtotal > 500000 ? Math.round(subtotal * 0.2) : 0;
    const shipping = items.length > 0 ? 15000 : 0;
    const total = subtotal - discount + shipping;

    const record: OrderRecord = {
      id: 'SRM-2026-' + Math.floor(1000 + Math.random() * 9000),
      createdAt: `1 Nov 2026 · ${nowWibString()}`,
      landName: activeLand.name,
      address: payload.address,
      paymentMethod: payload.paymentMethod,
      items,
      subtotal,
      discount,
      shipping,
      total,
      status: 'Diproses',
    };

    setState((prev) => ({
      ...prev,
      cart: [],
      orders: [record, ...prev.orders],
    }));
    showToast(`Pesanan ${record.id} berhasil dibuat!`);
    return record;
  };

  const addForumTopic = (payload: {
    title: string;
    category: ForumTopic['category'];
    excerpt: string;
  }) => {
    const newTopic: ForumTopic = {
      id: 'f-' + Date.now(),
      title: payload.title,
      category: payload.category,
      author: state.user.name,
      region: state.user.region,
      timeAgo: 'Baru saja',
      excerpt: payload.excerpt,
      likes: 1,
      likedByMe: true,
      replies: [],
    };
    setState((prev) => ({ ...prev, forumTopics: [newTopic, ...prev.forumTopics] }));
    showToast('Topik diskusi berhasil dipublikasikan');
  };

  const toggleLikeTopic = (topicId: string) => {
    setState((prev) => ({
      ...prev,
      forumTopics: prev.forumTopics.map((t) =>
        t.id === topicId
          ? {
              ...t,
              likedByMe: !t.likedByMe,
              likes: t.likedByMe ? Math.max(0, t.likes - 1) : t.likes + 1,
            }
          : t
      ),
    }));
  };

  const addForumReply = (topicId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      forumTopics: prev.forumTopics.map((t) =>
        t.id === topicId
          ? {
              ...t,
              replies: [
                ...t.replies,
                {
                  id: 'rep-' + Date.now(),
                  author: prev.user.name,
                  role: prev.user.role,
                  timeAgo: 'Baru saja',
                  text: clean,
                },
              ],
            }
          : t
      ),
    }));
    showToast('Balasan terkirim');
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
    showToast('Pengaturan disimpan');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      isAuthenticated: true,
      user: INITIAL_USER,
      lands: INITIAL_LANDS,
      activeLandId: INITIAL_LANDS[0].id,
      tasks: INITIAL_TASKS,
      chatMessages: INITIAL_CHAT,
      devices: INITIAL_DEVICES,
      cameras: INITIAL_CAMERAS,
      controls: INITIAL_CONTROLS,
      alerts: INITIAL_ALERTS,
      wishlistIds: [],
      cart: INITIAL_CART,
      orders: INITIAL_ORDERS,
      forumTopics: INITIAL_FORUM_TOPICS,
      settings: INITIAL_SETTINGS,
      lastSyncTime: '22.29 WIB',
    });
    showToast('Data demo dikembalikan ke kondisi awal');
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        activePage,
        setActivePage,
        analyticsTab,
        setAnalyticsTab,
        globalSearch,
        setGlobalSearch,
        news: INITIAL_NEWS,
        products: INITIAL_PRODUCTS,
        activeLand,
        setActiveLandId,
        addLand,
        login,
        register,
        logout,
        updateUser,
        toggleTask,
        addTask,
        deleteTask,
        sendChatMessage,
        isChatOpen,
        setIsChatOpen,
        addDevice,
        removeDevice,
        reconnectDevice,
        syncDevices,
        captureSnapshot,
        toggleCameraNotif,
        toggleControl,
        updateIrrigationThreshold,
        resolveAlert,
        toggleWishlist,
        addToCart,
        updateCartQty,
        clearCart,
        placeOrder,
        addForumTopic,
        toggleLikeTopic,
        addForumReply,
        updateSettings,
        isAlertsOpen,
        setIsAlertsOpen,
        isSettingsOpen,
        setIsSettingsOpen,
        isProfileOpen,
        setIsProfileOpen,
        toastMessage,
        showToast,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
