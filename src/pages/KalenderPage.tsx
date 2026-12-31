import React, { useMemo, useState } from 'react';
import { CalendarDays, Check, Plus, Sprout, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TaskItem } from '../types/srimukti';

const NOVEMBER_DAYS = Array.from({ length: 30 }, (_, i) => i + 1);
const CATEGORY_TONES: Record<TaskItem['category'], string> = {
  Irigasi: 'bg-[#DDEBF7] text-[#1D4ED8]',
  Pemupukan: 'bg-[#E3F4E9] text-[#15803D]',
  Hama: 'bg-[#FDF3DC] text-[#A06A16]',
  IoT: 'bg-[#E8EEE9] text-[#3A4A40]',
  Panen: 'bg-[#F3E9DA] text-[#854D0E]',
};

export const KalenderPage: React.FC = () => {
  const { activeLand, tasks, toggleTask, addTask, deleteTask } = useApp();

  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [filterCategory, setFilterCategory] = useState<'Semua' | TaskItem['category']>('Semua');
  const [title, setTitle] = useState('');
  const [timeRange, setTimeRange] = useState('07.00–08.30');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TaskItem['category']>('Pemupukan');

  const landTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (t.landId !== activeLand.id) return false;
      if (filterCategory !== 'Semua' && t.category !== filterCategory) return false;
      return true;
    });
  }, [tasks, activeLand.id, filterCategory]);

  const completedCount = landTasks.filter((t) => t.done).length;
  const pct = landTasks.length ? Math.round((completedCount / landTasks.length) * 100) : 0;

  const selectedDateStr = `2026-11-${String(selectedDay).padStart(2, '0')}`;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({
      landId: activeLand.id,
      title: title.trim(),
      timeRange: timeRange.trim() || '08.00–09.00',
      description: description.trim() || `Kegiatan ${category.toLowerCase()} di ${activeLand.shortName}`,
      done: false,
      date: selectedDateStr,
      category,
    });
    setTitle('');
    setDescription('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-[20px] items-start w-full">
      {/* Left: Monthly Planting Calendar & Season Info */}
      <div className="lg:col-span-5 flex flex-col gap-[20px]">
        {/* Season Banner */}
        <div className="bg-gradient-brand rounded-[24px] p-[22px] text-white shadow-card space-y-3">
          <div className="flex items-center justify-between">
            <span className="bg-white/20 px-3 py-1 rounded-full text-[11px] font-semibold">
              Fase Vegetatif · HST {activeLand.dayAfterPlanting}
            </span>
            <Sprout className="size-5 text-white/90" />
          </div>
          <div>
            <h2 className="text-[20px] font-semibold">{activeLand.name}</h2>
            <p className="text-[12px] text-white/85">
              Varietas {activeLand.variety} · Tanam {activeLand.plantingDate} · Luas {activeLand.areaHa} ha
            </p>
          </div>
          <div className="bg-white/15 rounded-[16px] p-3 text-[12px]">
            <span className="font-semibold">Pengingat Musim:</span> {activeLand.advice}
          </div>
        </div>

        {/* Mini Calendar Grid */}
        <div className="bg-white rounded-[24px] shadow-card p-[20px] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-4 text-[#1FA155]" />
              <h3 className="font-semibold text-[16px] text-[#17211B]">November 2026</h3>
            </div>
            <span className="text-[11px] text-[#77837C]">Pilih tanggal untuk jadwal</span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-[#77837C]">
            {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d) => (
              <span key={d} className="py-1">
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {NOVEMBER_DAYS.map((day) => {
              const dateKey = `2026-11-${String(day).padStart(2, '0')}`;
              const hasTasks = tasks.some(
                (t) => t.landId === activeLand.id && t.date === dateKey
              );
              const isSelected = selectedDay === day;
              const isRecommendedFertilize = day === 6;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`relative h-[38px] rounded-[12px] text-[12px] font-medium flex flex-col items-center justify-center transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#1FA155] text-white font-semibold'
                      : isRecommendedFertilize
                        ? 'bg-[#E3F4E9] text-[#15803D] hover:bg-[#d1eedc]'
                        : 'bg-[#F4F7F5] text-[#17211B] hover:bg-[#E8EEE9]'
                  }`}
                >
                  <span>{day}</span>
                  {(hasTasks || isRecommendedFertilize) && (
                    <span
                      className={`size-1.5 rounded-full mt-0.5 ${
                        isSelected ? 'bg-white' : 'bg-[#1FA155]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4 text-[11px] text-[#77837C] pt-1">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-[#1FA155]" /> Ada jadwal kegiatan
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-[#E3F4E9] border border-[#1FA155]" /> Rekomendasi pupuk (6 Nov)
            </span>
          </div>
        </div>
      </div>

      {/* Right: Activity List & Add Activity Form */}
      <div className="lg:col-span-7 flex flex-col gap-[20px]">
        {/* Add New Activity */}
        <form
          onSubmit={handleAdd}
          className="bg-white rounded-[24px] shadow-card p-[20px] space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-[16px] text-[#17211B]">
              Tambah Kegiatan · {selectedDay} November 2026
            </h3>
            <span className="text-[11px] font-medium text-[#15803D] bg-[#E3F4E9] px-2.5 py-0.5 rounded-full">
              Tersinkron ke Beranda
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nama kegiatan (mis. Pemupukan NPK)"
              className="sm:col-span-2 bg-[#F4F7F5] border border-[#E3E9E5] rounded-[14px] px-3.5 py-2.5 text-[13px] focus:outline-none focus:border-[#1FA155]"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as TaskItem['category'])}
              className="bg-[#F4F7F5] border border-[#E3E9E5] rounded-[14px] px-3 py-2.5 text-[13px]"
            >
              <option value="Irigasi">Irigasi</option>
              <option value="Pemupukan">Pemupukan</option>
              <option value="Hama">Hama</option>
              <option value="IoT">IoT</option>
              <option value="Panen">Panen</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              placeholder="Jam (07.00–08.30)"
              className="bg-[#F4F7F5] border border-[#E3E9E5] rounded-[14px] px-3.5 py-2.5 text-[13px] focus:outline-none"
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Catatan pelaksanaan..."
              className="sm:col-span-2 bg-[#F4F7F5] border border-[#E3E9E5] rounded-[14px] px-3.5 py-2.5 text-[13px] focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-[#1FA155] hover:bg-[#15803D] text-white text-[13px] font-semibold px-5 py-2.5 rounded-full cursor-pointer"
            >
              <Plus className="size-4" /> Tambah ke Jadwal
            </button>
          </div>
        </form>

        {/* Task List */}
        <div className="bg-white rounded-[24px] shadow-card p-[20px] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-semibold text-[16px] text-[#17211B]">
                Daftar Kegiatan ({completedCount}/{landTasks.length} selesai · {pct}%)
              </h3>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['Semua', 'Irigasi', 'Pemupukan', 'Hama', 'IoT'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCategory(cat)}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium cursor-pointer transition ${
                    filterCategory === cat
                      ? 'bg-[#1FA155] text-white'
                      : 'bg-[#F4F7F5] text-[#3A4A40] hover:bg-[#E8EEE9]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {landTasks.map((task) => (
              <div
                key={task.id}
                className="bg-[#F4F7F5] rounded-[16px] px-4 py-3 flex items-center gap-3"
              >
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  className={`size-[22px] rounded-[11px] flex items-center justify-center shrink-0 cursor-pointer ${
                    task.done
                      ? 'bg-[#1FA155] text-white'
                      : 'border-[1.5px] border-[#C5D0C8] bg-white'
                  }`}
                >
                  {task.done && <Check className="size-3 stroke-[3]" />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`font-semibold text-[13px] ${
                        task.done ? 'line-through text-[#77837C]' : 'text-[#17211B]'
                      }`}
                    >
                      {task.title}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        CATEGORY_TONES[task.category]
                      }`}
                    >
                      {task.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#77837C] mt-0.5">
                    {task.date} · {task.timeRange} · {task.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteTask(task.id)}
                  aria-label="Hapus kegiatan"
                  className="text-[#77837C] hover:text-[#B42318] p-1.5 cursor-pointer"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
