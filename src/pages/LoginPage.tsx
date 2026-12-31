import React, { useState } from 'react';
import { ArrowLeft, Check, Eye, EyeOff, KeyRound, Mail, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';

type AuthMode = 'login' | 'otp' | 'forgot' | 'register';

export const LoginPage: React.FC = () => {
  const { login, register, lands, showToast } = useApp();
  const previewLand = lands[0];

  const [mode, setMode] = useState<AuthMode>('login');
  const [identifier, setIdentifier] = useState('pratama@srimukti.id');
  const [password, setPassword] = useState('srimukti2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // OTP state
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  // Register state
  const [regName, setRegName] = useState('');
  const [regIdentifier, setRegIdentifier] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regLandName, setRegLandName] = useState('Sawah Blok D');
  const [regAreaHa, setRegAreaHa] = useState('1.5');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!identifier.trim()) {
      setError('Masukkan email atau nomor ponsel Anda.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Kata sandi minimal 4 karakter.');
      return;
    }
    login(identifier, rememberMe);
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!identifier.trim()) {
      setError('Masukkan nomor ponsel atau email terlebih dahulu.');
      return;
    }
    if (!otpSent) {
      setOtpSent(true);
      setOtpCode('482910');
      showToast(`Kode OTP demo dikirim ke ${identifier}: 482910`);
      return;
    }
    if (otpCode.trim().length < 4) {
      setError('Masukkan 6 digit kode OTP yang valid.');
      return;
    }
    login(identifier, true);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!identifier.trim()) {
      setError('Masukkan email atau nomor ponsel terdaftar.');
      return;
    }
    showToast(`Tautan atur ulang sandi dikirim ke ${identifier}`);
    setMode('login');
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!regName.trim() || !regIdentifier.trim() || regPassword.length < 4) {
      setError('Lengkapi nama, email/no. ponsel, dan kata sandi (min. 4 karakter).');
      return;
    }
    register({
      name: regName,
      identifier: regIdentifier,
      landName: regLandName,
      areaHa: Number(regAreaHa) || 1.5,
    });
  };

  return (
    <div className="min-h-screen bg-[#E8EEE9] p-4 sm:p-6 lg:p-[40px] flex items-stretch justify-center">
      <div className="w-full max-w-[1360px] flex flex-col lg:flex-row gap-[24px]">
        {/* Left Brand Panel */}
        <div className="bg-gradient-login relative overflow-hidden rounded-[28px] p-7 sm:p-10 lg:p-[48px] lg:w-[540px] xl:w-[640px] shrink-0 flex flex-col justify-between gap-8 text-white">
          <img
            src="/assets/figma/4b6d518e2309a76f.svg"
            alt=""
            className="pointer-events-none absolute -top-[120px] left-[320px] size-[380px] opacity-80"
          />
          <img
            src="/assets/figma/11838db65a476ad8.svg"
            alt=""
            className="pointer-events-none absolute -left-[140px] top-[520px] size-[320px] opacity-80"
          />

          {/* Brand */}
          <div className="relative z-10 flex items-center gap-[12px]">
            <div className="bg-white/20 rounded-[22px] size-[44px] flex items-center justify-center">
              <img
                src="/assets/figma/b542371cf49f1d9d.svg"
                alt="Srimukti"
                width={22}
                height={22}
                className="w-[22px] h-[22px]"
              />
            </div>
            <span className="font-semibold text-[20px] text-white">Srimukti</span>
          </div>

          {/* Headline + Features */}
          <div className="relative z-10 flex flex-col gap-[22px] my-auto">
            <h1 className="font-light text-[32px] sm:text-[42px] leading-[1.18] tracking-[-0.015em]">
              Pantau lahan sawah, lebih tenang setiap hari.
            </h1>
            <p className="text-[15px] leading-[22px] text-white/80">
              Cuaca, sensor, dan saran tanam untuk lahan Anda dalam satu dasbor.
            </p>
            <div className="flex flex-col gap-[14px] pt-1">
              {[
                'Radar hujan dan prakiraan cuaca 5 hari',
                'Sensor, kamera, dan kontrol perangkat IoT',
                'Marketplace benih, pupuk, dan alat tani',
              ].map((feat) => (
                <div key={feat} className="flex items-center gap-[12px]">
                  <div className="bg-white/20 rounded-[12px] size-[24px] flex items-center justify-center shrink-0">
                    <img
                      src="/assets/figma/05a551ed8e44f6fe.svg"
                      alt=""
                      width={13}
                      height={13}
                      className="w-[13px] h-[13px]"
                    />
                  </div>
                  <span className="font-medium text-[14px] text-white/95">{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Live Land Preview Card */}
          <div className="relative z-10 bg-white/15 border border-white/30 rounded-[22px] px-[20px] py-[18px] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-end gap-[2px] font-light">
              <span className="text-[40px] sm:text-[44px] leading-none">
                {previewLand.temperature}
              </span>
              <span className="text-[18px] text-white/80 mb-1">°C</span>
            </div>
            <div className="hidden sm:block h-[44px] w-px bg-white/30" />
            <div className="flex-1 min-w-[160px]">
              <p className="font-semibold text-[14px] text-white">{previewLand.name}</p>
              <p className="text-[12px] text-white/80">
                {previewLand.weatherCondition} · Angin {previewLand.windSpeed} km/jam · Lembap{' '}
                {previewLand.humidityAir}%
              </p>
            </div>
            <div className="bg-white/90 px-[10px] py-[5px] rounded-[12px]">
              <span className="font-semibold text-[11px] text-[#15803D]">
                Kesehatan {previewLand.healthPercent}% · {previewLand.healthStatus}
              </span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="bg-white flex-1 rounded-[28px] shadow-card p-7 sm:p-10 lg:p-12 flex items-center justify-center">
          <div className="w-full max-w-[400px] flex flex-col gap-[24px]">
            {/* Form Header */}
            <div className="flex flex-col gap-[10px]">
              <div className="flex items-center justify-between">
                <div className="bg-[#1FA155] rounded-[24px] size-[48px] flex items-center justify-center">
                  <img
                    src="/assets/figma/655e5525be78b52f.svg"
                    alt=""
                    width={24}
                    height={24}
                    className="w-[24px] h-[24px]"
                  />
                </div>
                {mode !== 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError(null);
                      setOtpSent(false);
                    }}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#15803D] hover:underline cursor-pointer"
                  >
                    <ArrowLeft className="size-3.5" /> Kembali ke Masuk
                  </button>
                )}
              </div>
              <h2 className="font-medium text-[28px] sm:text-[30px] text-[#17211B] tracking-[-0.01em] mt-1">
                {mode === 'login' && 'Masuk ke Srimukti'}
                {mode === 'otp' && 'Masuk dengan Kode OTP'}
                {mode === 'forgot' && 'Atur Ulang Kata Sandi'}
                {mode === 'register' && 'Daftar Akun Petani'}
              </h2>
              <p className="text-[14px] text-[#77837C] leading-[20px]">
                {mode === 'login' && 'Masuk untuk memantau lahan dan perangkat Anda.'}
                {mode === 'otp' && 'Kami akan mengirimkan kode verifikasi 6 digit ke ponsel atau email Anda.'}
                {mode === 'forgot' && 'Masukkan email atau nomor ponsel untuk menerima tautan pemulihan.'}
                {mode === 'register' && 'Buat akun Srimukti dan daftarkan lahan sawah pertama Anda.'}
              </p>
            </div>

            {error && (
              <div className="bg-[#FCE8E8] text-[#B42318] text-[12px] font-medium px-4 py-2.5 rounded-[14px]">
                {error}
              </div>
            )}

            {/* LOGIN FORM */}
            {mode === 'login' && (
              <form onSubmit={handleLoginSubmit} className="flex flex-col gap-[18px]">
                <div className="flex flex-col gap-[8px]">
                  <label className="font-medium text-[13px] text-[#3A4A40]">
                    Email atau nomor ponsel
                  </label>
                  <div className="bg-[#F4F7F5] border border-[#E3E9E5] flex items-center gap-[10px] h-[52px] px-[16px] rounded-[16px] focus-within:border-[#1FA155] transition">
                    <img
                      src="/assets/figma/b83c1d8513cafcd0.svg"
                      alt=""
                      width={18}
                      height={18}
                      className="w-[18px] h-[18px]"
                    />
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="nama@email.com atau 0812xxxxxxxx"
                      className="bg-transparent text-[14px] text-[#17211B] placeholder:text-[#77837C] w-full focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-[8px]">
                  <label className="font-medium text-[13px] text-[#3A4A40]">Kata sandi</label>
                  <div className="bg-[#F4F7F5] border border-[#E3E9E5] flex items-center gap-[10px] h-[52px] px-[16px] rounded-[16px] focus-within:border-[#1FA155] transition">
                    <img
                      src="/assets/figma/47c7b2a5e68ac718.svg"
                      alt=""
                      width={18}
                      height={18}
                      className="w-[18px] h-[18px]"
                    />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      className="bg-transparent text-[14px] text-[#17211B] placeholder:text-[#77837C] w-full focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label="Tampilkan kata sandi"
                      className="text-[#77837C] hover:text-[#17211B] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setRememberMe((v) => !v)}
                    className="flex items-center gap-[8px] cursor-pointer"
                  >
                    <span
                      className={`size-[18px] rounded-[6px] flex items-center justify-center transition ${
                        rememberMe ? 'bg-[#1FA155]' : 'border border-[#C5D0C8] bg-white'
                      }`}
                    >
                      {rememberMe && <Check className="size-3 text-white stroke-[3]" />}
                    </span>
                    <span className="text-[13px] text-[#3A4A40]">Ingat saya</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setError(null);
                    }}
                    className="font-semibold text-[13px] text-[#1FA155] hover:underline cursor-pointer"
                  >
                    Lupa kata sandi?
                  </button>
                </div>

                <button
                  type="submit"
                  className="bg-[#1FA155] hover:bg-[#15803D] transition h-[54px] rounded-[27px] shadow-[0px_8px_20px_-4px_rgba(31,161,84,0.3)] flex items-center justify-center gap-[8px] text-white font-semibold text-[15px] cursor-pointer"
                >
                  Masuk
                  <img
                    src="/assets/figma/540271677c0bb7ad.svg"
                    alt=""
                    width={18}
                    height={18}
                    className="w-[18px] h-[18px]"
                  />
                </button>

                <div className="flex items-center gap-[12px]">
                  <div className="bg-[#E3E9E5] flex-1 h-px" />
                  <span className="text-[12px] text-[#77837C]">atau</span>
                  <div className="bg-[#E3E9E5] flex-1 h-px" />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMode('otp');
                    setError(null);
                  }}
                  className="bg-white border-[1.5px] border-[#E3E9E5] hover:bg-[#F4F7F5] transition h-[54px] rounded-[27px] flex items-center justify-center gap-[10px] font-medium text-[14px] text-[#17211B] cursor-pointer"
                >
                  <img
                    src="/assets/figma/7d092f967bdb26be.svg"
                    alt=""
                    width={18}
                    height={18}
                    className="w-[18px] h-[18px]"
                  />
                  Masuk dengan kode OTP
                </button>

                <p className="text-center text-[13px] text-[#77837C]">
                  Belum punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setError(null);
                    }}
                    className="font-semibold text-[#1FA155] hover:underline cursor-pointer"
                  >
                    Daftar
                  </button>
                </p>
              </form>
            )}

            {/* OTP FORM */}
            {mode === 'otp' && (
              <form onSubmit={handleOtpSubmit} className="flex flex-col gap-[16px]">
                <div className="flex flex-col gap-[8px]">
                  <label className="font-medium text-[13px] text-[#3A4A40]">
                    Nomor ponsel atau email
                  </label>
                  <div className="bg-[#F4F7F5] border border-[#E3E9E5] flex items-center gap-[10px] h-[52px] px-[16px] rounded-[16px]">
                    <Mail className="size-[18px] text-[#77837C]" />
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      className="bg-transparent text-[14px] w-full focus:outline-none"
                    />
                  </div>
                </div>
                {otpSent && (
                  <div className="flex flex-col gap-[8px]">
                    <label className="font-medium text-[13px] text-[#3A4A40]">
                      Kode OTP (6 digit)
                    </label>
                    <div className="bg-[#F4F7F5] border border-[#E3E9E5] flex items-center gap-[10px] h-[52px] px-[16px] rounded-[16px]">
                      <KeyRound className="size-[18px] text-[#1FA155]" />
                      <input
                        type="text"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="Contoh: 482910"
                        className="bg-transparent text-[14px] tracking-widest font-semibold w-full focus:outline-none"
                      />
                    </div>
                  </div>
                )}
                <button
                  type="submit"
                  className="bg-[#1FA155] hover:bg-[#15803D] h-[52px] rounded-[26px] text-white font-semibold text-[15px] cursor-pointer"
                >
                  {otpSent ? 'Verifikasi & Masuk' : 'Kirim Kode OTP'}
                </button>
              </form>
            )}

            {/* FORGOT FORM */}
            {mode === 'forgot' && (
              <form onSubmit={handleForgotSubmit} className="flex flex-col gap-[16px]">
                <div className="flex flex-col gap-[8px]">
                  <label className="font-medium text-[13px] text-[#3A4A40]">
                    Email atau nomor ponsel terdaftar
                  </label>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="nama@email.com"
                    className="bg-[#F4F7F5] border border-[#E3E9E5] h-[52px] px-[16px] rounded-[16px] text-[14px] focus:outline-none focus:border-[#1FA155]"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#1FA155] hover:bg-[#15803D] h-[52px] rounded-[26px] text-white font-semibold text-[15px] cursor-pointer"
                >
                  Kirim Tautan Pemulihan
                </button>
              </form>
            )}

            {/* REGISTER FORM */}
            {mode === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-[14px]">
                <input
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Nama lengkap petani"
                  className="bg-[#F4F7F5] border border-[#E3E9E5] h-[48px] px-4 rounded-[14px] text-[13px] focus:outline-none focus:border-[#1FA155]"
                />
                <input
                  type="text"
                  value={regIdentifier}
                  onChange={(e) => setRegIdentifier(e.target.value)}
                  placeholder="Email atau nomor ponsel"
                  className="bg-[#F4F7F5] border border-[#E3E9E5] h-[48px] px-4 rounded-[14px] text-[13px] focus:outline-none focus:border-[#1FA155]"
                />
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Buat kata sandi"
                  className="bg-[#F4F7F5] border border-[#E3E9E5] h-[48px] px-4 rounded-[14px] text-[13px] focus:outline-none focus:border-[#1FA155]"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={regLandName}
                    onChange={(e) => setRegLandName(e.target.value)}
                    placeholder="Nama lahan pertama"
                    className="col-span-2 bg-[#F4F7F5] border border-[#E3E9E5] h-[48px] px-4 rounded-[14px] text-[13px] focus:outline-none focus:border-[#1FA155]"
                  />
                  <input
                    type="number"
                    step="0.1"
                    value={regAreaHa}
                    onChange={(e) => setRegAreaHa(e.target.value)}
                    placeholder="Ha"
                    className="bg-[#F4F7F5] border border-[#E3E9E5] h-[48px] px-3 rounded-[14px] text-[13px] focus:outline-none focus:border-[#1FA155]"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#1FA155] hover:bg-[#15803D] h-[52px] rounded-[26px] text-white font-semibold text-[15px] flex items-center justify-center gap-2 cursor-pointer mt-1"
                >
                  <UserPlus className="size-4" /> Buat Akun & Masuk
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
