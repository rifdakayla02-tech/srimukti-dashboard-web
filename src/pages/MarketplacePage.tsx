import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardList,
  Filter,
  Heart,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { formatRupiah, useApp } from '../context/AppContext';
import {
  ConnectionType,
  MarketplaceProduct,
  ProductCategory,
  QuickCategory,
} from '../types/srimukti';

type SortOption = 'terlaris' | 'termurah' | 'termahal' | 'rating';

const ALL_CATEGORIES: ProductCategory[] = [
  'Sensor Tanah',
  'Sensor Cuaca',
  'Sensor Air',
  'Gateway',
  'Kontroler',
  'Paket lengkap',
];

const QUICK_CHIPS: QuickCategory[] = ['Semua', 'Tanah', 'Cuaca', 'Air', 'Gateway', 'Kontrol'];

const CONNECTIONS: ConnectionType[] = ['LoRa', 'WiFi', '4G / Seluler'];

const PRODUCT_ICON_SRC: Record<MarketplaceProduct['icon'], string> = {
  sprout: '/assets/figma/775850fdc37f3420.svg',
  leaf: '/assets/figma/c710af5b375ef5a7.svg',
  moisture: '/assets/figma/31462e0b5aafe027.svg',
  drop: '/assets/figma/1e38035db9dd705a.svg',
  iot: '/assets/figma/294f12299bdeaab3.svg',
  shop: '/assets/figma/b2c47e26925b53de.svg',
};

export const MarketplacePage: React.FC = () => {
  const {
    products,
    globalSearch,
    wishlistIds,
    toggleWishlist,
    cart,
    addToCart,
    updateCartQty,
    clearCart,
    orders,
    placeOrder,
    activeLand,
    user,
  } = useApp();

  // Filter states (draft vs applied for "Terapkan filter", plus quick chip!)
  const [selectedCategories, setSelectedCategories] = useState<ProductCategory[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(2000000);
  const [selectedConnection, setSelectedConnection] = useState<ConnectionType | null>(null);
  const [quickChip, setQuickChip] = useState<QuickCategory>('Semua');
  const [sortBy, setSortBy] = useState<SortOption>('terlaris');

  // Mobile Filter bottom sheet & Cart drawer
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<MarketplaceProduct | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);

  // Checkout form
  const [shippingAddress, setShippingAddress] = useState(
    `Lahan ${activeLand.shortName}, ${user.region}`
  );
  const [paymentMethod, setPaymentMethod] = useState('QRIS Srimukti');
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);

  const toggleCategory = (cat: ProductCategory) => {
    setQuickChip('Semua');
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const resetFilters = () => {
    setSelectedCategories([]);
    setMaxPrice(2000000);
    setSelectedConnection(null);
    setQuickChip('Semua');
  };

  const filteredProducts = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    const list = products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.subtitle.toLowerCase().includes(q)) {
        return false;
      }
      if (quickChip !== 'Semua' && p.quickCategory !== quickChip) {
        return false;
      }
      if (selectedCategories.length > 0 && !selectedCategories.includes(p.category)) {
        return false;
      }
      if (p.price > maxPrice) {
        return false;
      }
      if (selectedConnection && p.connection !== selectedConnection) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'termurah') return a.price - b.price;
      if (sortBy === 'termahal') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return b.soldCount - a.soldCount;
    });
  }, [products, globalSearch, quickChip, selectedCategories, maxPrice, selectedConnection, sortBy]);

  const cartDetails = useMemo(() => {
    const items = cart
      .map((ci) => {
        const product = products.find((p) => p.id === ci.productId);
        if (!product) return null;
        return { ...ci, product, lineTotal: product.price * ci.quantity };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const subtotal = items.reduce((acc, it) => acc + it.lineTotal, 0);
    const discount = subtotal > 500000 ? Math.round(subtotal * 0.2) : 0;
    const shipping = items.length > 0 ? 15000 : 0;
    const total = subtotal - discount + shipping;
    const totalCount = items.reduce((acc, it) => acc + it.quantity, 0);

    return { items, subtotal, discount, shipping, total, totalCount };
  }, [cart, products]);

  const categoryCounts = useMemo(() => {
    const counts: Record<ProductCategory, number> = {
      'Sensor Tanah': 0,
      'Sensor Cuaca': 0,
      'Sensor Air': 0,
      Gateway: 0,
      Kontroler: 0,
      'Paket lengkap': 0,
    };
    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [products]);

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const order = placeOrder({ address: shippingAddress, paymentMethod });
    setLastOrderId(order.id);
  };

  const renderFilterContent = (onApply?: () => void) => (
    <div className="flex flex-col gap-[14px] w-full">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-[16px] text-[#17211B]">Filter</h2>
        <button
          type="button"
          onClick={resetFilters}
          className="font-medium text-[12px] text-[#1FA155] hover:underline cursor-pointer"
        >
          Atur ulang
        </button>
      </div>

      <span className="font-medium text-[12px] text-[#77837C]">Kategori</span>
      <div className="flex flex-col gap-[10px]">
        {ALL_CATEGORIES.map((cat) => {
          const checked = selectedCategories.includes(cat);
          return (
            <button
              key={cat}
              type="button"
              onClick={() => toggleCategory(cat)}
              className="flex items-center gap-[10px] w-full text-left cursor-pointer"
            >
              <span
                className={`size-[20px] rounded-[6px] flex items-center justify-center shrink-0 transition ${
                  checked ? 'bg-[#1FA155] text-white' : 'border-[1.5px] border-[#C5D0C8] bg-white'
                }`}
              >
                {checked && <Check className="size-3 stroke-[3]" />}
              </span>
              <span className="flex-1 font-medium text-[13px] text-[#17211B]">{cat}</span>
              <span className="text-[11px] text-[#77837C]">{categoryCounts[cat]}</span>
            </button>
          );
        })}
      </div>

      <div className="bg-[#E3E9E5] h-px w-full" />

      <span className="font-medium text-[12px] text-[#77837C]">Rentang harga</span>
      <div className="space-y-2">
        <input
          type="range"
          min={250000}
          max={2000000}
          step={50000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#1FA155] cursor-pointer"
        />
        <div className="flex items-center justify-between font-medium text-[11px] text-[#17211B]">
          <span>Rp100 rb</span>
          <span>Maks {formatRupiah(maxPrice)}</span>
        </div>
      </div>

      <div className="bg-[#E3E9E5] h-px w-full" />

      <span className="font-medium text-[12px] text-[#77837C]">Koneksi</span>
      <div className="flex flex-col gap-[10px]">
        {CONNECTIONS.map((conn) => {
          const active = selectedConnection === conn;
          return (
            <button
              key={conn}
              type="button"
              onClick={() => setSelectedConnection(active ? null : conn)}
              className="flex items-center gap-[10px] w-full text-left cursor-pointer"
            >
              <span
                className={`size-[20px] rounded-full transition ${
                  active
                    ? 'border-[5px] border-[#1FA155] bg-white'
                    : 'border-[1.5px] border-[#C5D0C8] bg-white'
                }`}
              />
              <span className="font-medium text-[13px] text-[#17211B]">{conn}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onApply}
        className="bg-[#1FA155] hover:bg-[#15803D] transition py-[11px] rounded-[20px] font-semibold text-[13px] text-white w-full cursor-pointer mt-1"
      >
        Terapkan filter ({filteredProducts.length})
      </button>
    </div>
  );

  return (
    <div className="flex flex-col xl:flex-row gap-[20px] items-start w-full">
      {/* Left Desktop Filter Card */}
      <aside className="hidden lg:flex bg-white flex-col p-[20px] rounded-[24px] shadow-card w-[260px] shrink-0">
        {renderFilterContent()}
      </aside>

      {/* Center Column: Promo, Chips, Product Grid */}
      <div className="flex-1 min-w-0 flex flex-col gap-[20px] w-full">
        {/* Promo Banner */}
        <div className="bg-gradient-brand flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-[22px] sm:p-[26px] rounded-[24px] text-white">
          <div className="flex flex-col gap-[8px]">
            <span className="bg-white/22 px-[10px] py-[3px] rounded-[10px] font-semibold text-[11px] w-fit">
              Paket perdana
            </span>
            <h2 className="font-medium text-[22px] sm:text-[26px] leading-tight">
              Sensor sawah diskon 20%
            </h2>
            <p className="text-[12px] text-white/85">
              Untuk pembelian di atas Rp500.000 · berlaku sampai 31 Januari 2027
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              resetFilters();
              setQuickChip('Tanah');
            }}
            className="bg-white hover:bg-[#F4F7F5] transition flex items-center gap-[8px] px-[20px] py-[11px] rounded-[20px] shrink-0 w-fit cursor-pointer"
          >
            <span className="font-semibold text-[13px] text-[#15803D]">Belanja sekarang</span>
            <img src="/assets/figma/ae26519c8ac5a94f.svg" alt="" width={14} height={14} />
          </button>
        </div>

        {/* Category Chips + Mobile Filter Button + Sort */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-[8px] items-center">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden bg-white shadow-card flex items-center gap-1.5 px-3.5 py-2 rounded-[16px] text-[12px] font-medium text-[#17211B] cursor-pointer"
            >
              <SlidersHorizontal className="size-3.5 text-[#1FA155]" /> Filter
            </button>
            {QUICK_CHIPS.map((chip) => {
              const active = quickChip === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    setQuickChip(chip);
                    if (chip !== 'Semua') setSelectedCategories([]);
                  }}
                  className={`px-[14px] py-[8px] rounded-[16px] text-[12px] font-medium transition cursor-pointer ${
                    active
                      ? 'bg-[#1FA155] text-white'
                      : 'bg-white text-[#17211B] shadow-card hover:bg-[#F4F7F5]'
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsOrdersOpen(true)}
              className="bg-white shadow-card flex items-center gap-1.5 px-3 py-2 rounded-[16px] text-[12px] font-medium text-[#15803D] hover:bg-[#F4F7F5] cursor-pointer"
            >
              <ClipboardList className="size-3.5" /> Pesanan ({orders.length})
            </button>
            <div className="bg-white shadow-card flex items-center gap-1.5 pl-[12px] pr-[10px] py-[7px] rounded-[16px]">
              <span className="text-[12px] text-[#77837C]">Urutkan:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent font-medium text-[12px] text-[#17211B] focus:outline-none cursor-pointer"
              >
                <option value="terlaris">Terlaris</option>
                <option value="termurah">Harga Termurah</option>
                <option value="termahal">Harga Termahal</option>
                <option value="rating">Rating Tertinggi</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-[24px] shadow-card p-10 text-center space-y-3">
            <Filter className="size-8 text-[#77837C] mx-auto" />
            <p className="font-semibold text-[15px] text-[#17211B]">
              Tidak ada produk yang cocok dengan filter
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2 rounded-full bg-[#1FA155] text-white text-[12px] font-semibold cursor-pointer"
            >
              Atur ulang filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-[16px]">
            {filteredProducts.map((product) => {
              const isFav = wishlistIds.includes(product.id);
              return (
                <div
                  key={product.id}
                  className="bg-white flex flex-col gap-[8px] p-[12px] rounded-[20px] shadow-card hover:translate-y-[-2px] transition"
                >
                  <div
                    onClick={() => setSelectedProduct(product)}
                    style={{ backgroundColor: product.bgTone }}
                    className="relative h-[124px] rounded-[14px] flex items-center justify-center cursor-pointer"
                  >
                    <img
                      src={PRODUCT_ICON_SRC[product.icon]}
                      alt={product.name}
                      width={46}
                      height={46}
                      className="size-[46px]"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(product.id);
                      }}
                      aria-label="Simpan ke favorit"
                      className="absolute right-[8px] top-[8px] bg-white rounded-[14px] size-[28px] flex items-center justify-center shadow-sm cursor-pointer"
                    >
                      <Heart
                        className={`size-[15px] ${
                          isFav ? 'fill-[#E5484D] text-[#E5484D]' : 'text-[#77837C]'
                        }`}
                      />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    className="text-left font-semibold text-[13px] leading-[17px] text-[#17211B] hover:text-[#15803D] cursor-pointer line-clamp-2 min-h-[34px]"
                  >
                    {product.name}
                  </button>
                  <span className="text-[11px] text-[#77837C]">{product.subtitle}</span>

                  <div className="flex items-center gap-[4px]">
                    <img src="/assets/figma/5849b93d1e71c543.svg" alt="" width={13} height={13} />
                    <span className="text-[11px] text-[#77837C]">
                      {String(product.rating).replace('.', ',')} · {product.soldLabel}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1 mt-auto">
                    <div className="flex items-baseline gap-[2px]">
                      <span className="font-semibold text-[15px] text-[#17211B]">
                        {formatRupiah(product.price)}
                      </span>
                      {product.unitLabel && (
                        <span className="text-[11px] text-[#77837C]">{product.unitLabel}</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(product.id, 1)}
                      aria-label={`Tambah ${product.name} ke keranjang`}
                      className="bg-[#1FA155] hover:bg-[#15803D] transition flex items-center justify-center rounded-[16px] size-[32px] cursor-pointer"
                    >
                      <img src="/assets/figma/622d5d5e9f628d8b.svg" alt="" width={16} height={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Right Cart Panel */}
      <aside className="bg-white flex flex-col gap-[12px] p-[20px] rounded-[24px] shadow-card w-full xl:w-[300px] shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-[8px]">
            <img src="/assets/figma/8640024e62c3a68c.svg" alt="" width={18} height={18} />
            <h2 className="font-semibold text-[16px] text-[#17211B]">Keranjang</h2>
            <span className="bg-[#1FA155] text-white font-semibold text-[11px] min-w-[20px] h-[20px] px-1.5 rounded-[10px] flex items-center justify-center">
              {cartDetails.items.length}
            </span>
          </div>
          {cartDetails.items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              title="Kosongkan keranjang"
              aria-label="Kosongkan keranjang"
              className="opacity-70 hover:opacity-100 cursor-pointer"
            >
              <img src="/assets/figma/f2462dfaa7a8d5e2.svg" alt="" width={16} height={16} />
            </button>
          )}
        </div>

        {cartDetails.items.length === 0 ? (
          <div className="py-8 text-center space-y-2">
            <ShoppingBag className="size-8 text-[#C5D0C8] mx-auto" />
            <p className="text-[12px] text-[#77837C]">Keranjang belanja masih kosong.</p>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-[10px] max-h-[280px] overflow-y-auto pr-0.5">
              {cartDetails.items.map(({ product, quantity, lineTotal }) => (
                <div
                  key={product.id}
                  className="bg-[#F4F7F5] flex items-center gap-[10px] p-[10px] rounded-[16px]"
                >
                  <div
                    style={{ backgroundColor: product.bgTone }}
                    className="rounded-[12px] size-[44px] flex items-center justify-center shrink-0"
                  >
                    <img
                      src={PRODUCT_ICON_SRC[product.icon]}
                      alt=""
                      width={20}
                      height={20}
                      className="size-[20px]"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                    <span className="font-semibold text-[12px] text-[#17211B] truncate">
                      {product.name}
                    </span>
                    <div className="flex items-center gap-[8px]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, -1)}
                        className="bg-white rounded-[10px] size-[20px] flex items-center justify-center cursor-pointer hover:bg-[#E8EEE9]"
                      >
                        <img src="/assets/figma/9e8f862cac66a591.svg" alt="-" width={12} height={12} />
                      </button>
                      <span className="font-medium text-[12px] text-[#17211B]">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, 1)}
                        className="bg-[#1FA155] rounded-[10px] size-[20px] flex items-center justify-center cursor-pointer hover:bg-[#15803D]"
                      >
                        <img src="/assets/figma/131d5c1aef913f5a.svg" alt="+" width={12} height={12} />
                      </button>
                    </div>
                  </div>
                  <span className="font-semibold text-[12px] text-[#17211B] shrink-0">
                    {formatRupiah(lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="bg-[#E3E9E5] h-px w-full" />

            <div className="space-y-2 text-[12px]">
              <div className="flex justify-between">
                <span className="text-[#77837C]">Subtotal</span>
                <span className="font-semibold text-[#17211B]">
                  {formatRupiah(cartDetails.subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#77837C]">Diskon 20% sensor</span>
                <span className="font-semibold text-[#17211B]">
                  {cartDetails.discount > 0 ? `−${formatRupiah(cartDetails.discount)}` : 'Rp0'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#77837C]">Ongkir</span>
                <span className="font-semibold text-[#17211B]">
                  {formatRupiah(cartDetails.shipping)}
                </span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="font-semibold text-[14px] text-[#17211B]">Total</span>
                <span className="font-semibold text-[16px] text-[#15803D]">
                  {formatRupiah(cartDetails.total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setLastOrderId(null);
                setIsCheckoutOpen(true);
              }}
              className="bg-[#1FA155] hover:bg-[#15803D] transition flex items-center justify-center gap-[8px] py-[13px] rounded-[22px] text-white font-semibold text-[14px] w-full cursor-pointer"
            >
              Checkout
              <img src="/assets/figma/96085717623cdf9a.svg" alt="" width={14} height={14} />
            </button>
          </>
        )}

        {/* Saran Asisten Srimukti (FR4.7) */}
        <div className="bg-[#E3F4E9] flex flex-col gap-[6px] p-[14px] rounded-[18px] w-full">
          <div className="flex items-center gap-[6px]">
            <img src="/assets/figma/3109ccb1911aa332.svg" alt="" width={14} height={14} />
            <span className="font-semibold text-[12px] text-[#15803D]">
              Saran Asisten Srimukti
            </span>
          </div>
          <p className="text-[11px] leading-[16px] text-[#17211B]">
            Hujan deras sepekan ke depan. Pasang sensor level air di Blok A agar genangan terpantau.
          </p>
          <button
            type="button"
            onClick={() => addToCart('p6', 1)}
            className="text-left text-[11px] font-semibold text-[#15803D] hover:underline mt-0.5 cursor-pointer"
          >
            + Tambah Sensor Level Air Sawah
          </button>
        </div>
      </aside>

      {/* Mobile Filter Bottom Sheet */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-[#17211B]/40 backdrop-blur-[2px] lg:hidden">
          <div className="bg-white w-full rounded-t-[28px] p-6 max-h-[85vh] overflow-y-auto">
            <div className="w-10 h-1 bg-[#E3E9E5] rounded-full mx-auto mb-4" />
            {renderFilterContent(() => setMobileFilterOpen(false))}
          </div>
        </div>
      )}

      {/* Product Detail Modal (FR4.8) */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17211B]/40 backdrop-blur-[2px]">
          <div className="bg-white w-full max-w-[480px] rounded-[24px] shadow-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  style={{ backgroundColor: selectedProduct.bgTone }}
                  className="size-[56px] rounded-[16px] flex items-center justify-center shrink-0"
                >
                  <img
                    src={PRODUCT_ICON_SRC[selectedProduct.icon]}
                    alt=""
                    width={28}
                    height={28}
                  />
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-[#15803D] bg-[#E3F4E9] px-2.5 py-0.5 rounded-full">
                    {selectedProduct.category} · {selectedProduct.connection}
                  </span>
                  <h3 className="text-[17px] font-semibold text-[#17211B] mt-1">
                    {selectedProduct.name}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="size-8 rounded-full bg-[#F4F7F5] flex items-center justify-center cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <p className="text-[13px] leading-[20px] text-[#3A4A40]">{selectedProduct.description}</p>

            <div className="bg-[#F4F7F5] rounded-[16px] p-4 space-y-1.5">
              <p className="text-[12px] font-semibold text-[#17211B]">Spesifikasi Utama</p>
              {selectedProduct.specs.map((s) => (
                <p key={s} className="text-[12px] text-[#3A4A40] flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-[#1FA155]" />
                  {s}
                </p>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                <p className="text-[11px] text-[#77837C]">Stok tersedia: {selectedProduct.stock} unit</p>
                <p className="text-[20px] font-semibold text-[#17211B]">
                  {formatRupiah(selectedProduct.price)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  addToCart(selectedProduct.id, 1);
                  setSelectedProduct(null);
                }}
                className="px-6 py-3 rounded-full bg-[#1FA155] hover:bg-[#15803D] text-white text-[13px] font-semibold cursor-pointer"
              >
                + Tambah ke Keranjang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Modal (FR4.6) */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17211B]/40 backdrop-blur-[2px]">
          <div className="bg-white w-full max-w-[460px] rounded-[24px] shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-semibold text-[#17211B]">
                {lastOrderId ? 'Pesanan Dikonfirmasi' : 'Checkout Pesanan'}
              </h3>
              <button
                type="button"
                onClick={() => setIsCheckoutOpen(false)}
                className="size-8 rounded-full bg-[#F4F7F5] flex items-center justify-center cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {lastOrderId ? (
              <div className="text-center space-y-4 py-4">
                <CheckCircle2 className="size-12 text-[#1FA155] mx-auto" />
                <div>
                  <p className="text-[15px] font-semibold text-[#17211B]">
                    Pembayaran Berhasil · {lastOrderId}
                  </p>
                  <p className="text-[12px] text-[#77837C] mt-1">
                    Perangkat IoT akan dikirim ke {shippingAddress}
                  </p>
                </div>
                <div className="flex justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCheckoutOpen(false);
                      setIsOrdersOpen(true);
                    }}
                    className="px-5 py-2.5 rounded-full bg-[#E3F4E9] text-[#15803D] text-[12px] font-semibold cursor-pointer"
                  >
                    Lihat Riwayat Pesanan
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCheckoutOpen(false)}
                    className="px-5 py-2.5 rounded-full bg-[#1FA155] text-white text-[12px] font-semibold cursor-pointer"
                  >
                    Selesai
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmOrder} className="space-y-4">
                <div>
                  <label className="text-[12px] font-medium text-[#3A4A40] block mb-1">
                    Alamat pengiriman lahan
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="w-full bg-[#F4F7F5] border border-[#E3E9E5] rounded-[14px] px-3.5 py-2.5 text-[13px] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-medium text-[#3A4A40] block mb-1">
                    Metode pembayaran
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['QRIS Srimukti', 'Transfer Bank', 'COD Kurir'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPaymentMethod(m)}
                        className={`py-2 px-2 rounded-[12px] text-[11px] font-semibold border cursor-pointer ${
                          paymentMethod === m
                            ? 'bg-[#E3F4E9] border-[#1FA155] text-[#15803D]'
                            : 'bg-[#F4F7F5] border-[#E3E9E5] text-[#3A4A40]'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="bg-[#F4F7F5] rounded-[16px] p-3.5 space-y-1.5 text-[12px]">
                  <div className="flex justify-between">
                    <span className="text-[#77837C]">Jumlah barang</span>
                    <span className="font-medium">{cartDetails.totalCount} unit</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#77837C]">Total bayar</span>
                    <span className="font-semibold text-[#15803D] text-[14px]">
                      {formatRupiah(cartDetails.total)}
                    </span>
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#1FA155] hover:bg-[#15803D] text-white text-[13px] font-semibold cursor-pointer"
                >
                  Bayar & Konfirmasi Pesanan
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Order History Modal (FR4.8) */}
      {isOrdersOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17211B]/40 backdrop-blur-[2px]">
          <div className="bg-white w-full max-w-[520px] rounded-[24px] shadow-2xl p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-semibold text-[#17211B]">Riwayat Pesanan (FR4.8)</h3>
              <button
                type="button"
                onClick={() => setIsOrdersOpen(false)}
                className="size-8 rounded-full bg-[#F4F7F5] flex items-center justify-center cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="space-y-3">
              {orders.map((ord) => (
                <div key={ord.id} className="bg-[#F4F7F5] rounded-[18px] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[13px] text-[#17211B]">{ord.id}</span>
                    <span className="text-[11px] font-semibold text-[#15803D] bg-[#E3F4E9] px-2.5 py-0.5 rounded-full">
                      {ord.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#77837C]">
                    {ord.createdAt} · {ord.paymentMethod}
                  </p>
                  <div className="text-[12px] text-[#3A4A40] space-y-0.5">
                    {ord.items.map((it) => (
                      <p key={it.productId}>
                        • {it.name} ({it.quantity}×)
                      </p>
                    ))}
                  </div>
                  <div className="flex justify-between pt-1 border-t border-[#E3E9E5] text-[12px]">
                    <span className="text-[#77837C]">{ord.landName}</span>
                    <span className="font-semibold text-[#15803D]">{formatRupiah(ord.total)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
