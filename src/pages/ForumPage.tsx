import React, { useMemo, useState } from 'react';
import { MessageSquare, Plus, Send, ThumbsUp, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ForumTopic } from '../types/srimukti';

const FORUM_CATEGORIES: Array<'Semua' | ForumTopic['category']> = [
  'Semua',
  'Pemupukan',
  'Hama & Penyakit',
  'Cuaca & Irigasi',
  'Perangkat IoT',
];

export const ForumPage: React.FC = () => {
  const { forumTopics, addForumTopic, toggleLikeTopic, addForumReply, globalSearch } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<'Semua' | ForumTopic['category']>('Semua');
  const [activeTopicId, setActiveTopicId] = useState<string>(forumTopics[0]?.id ?? '');
  const [replyText, setReplyText] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCat, setNewCat] = useState<ForumTopic['category']>('Pemupukan');
  const [newExcerpt, setNewExcerpt] = useState('');

  const filteredTopics = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return forumTopics.filter((t) => {
      if (selectedCategory !== 'Semua' && t.category !== selectedCategory) return false;
      if (q && !t.title.toLowerCase().includes(q) && !t.excerpt.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [forumTopics, selectedCategory, globalSearch]);

  const activeTopic =
    filteredTopics.find((t) => t.id === activeTopicId) ?? filteredTopics[0] ?? null;

  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newExcerpt.trim()) return;
    addForumTopic({
      title: newTitle.trim(),
      category: newCat,
      excerpt: newExcerpt.trim(),
    });
    setNewTitle('');
    setNewExcerpt('');
    setShowCreateModal(false);
  };

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTopic || !replyText.trim()) return;
    addForumReply(activeTopic.id, replyText);
    setReplyText('');
  };

  return (
    <div className="flex flex-col gap-[20px] w-full">
      {/* Top Category & Create Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {FORUM_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-[14px] py-[8px] rounded-[16px] text-[12px] font-medium transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#1FA155] text-white'
                  : 'bg-white text-[#17211B] shadow-card hover:bg-[#F4F7F5]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="bg-[#1FA155] hover:bg-[#15803D] text-white text-[13px] font-semibold px-5 py-2.5 rounded-full flex items-center gap-2 shadow-card cursor-pointer"
        >
          <Plus className="size-4" /> Buat Topik Diskusi
        </button>
      </div>

      {/* Main Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-[20px] items-start">
        {/* Topic List */}
        <div className="lg:col-span-5 flex flex-col gap-[12px]">
          {filteredTopics.map((topic) => {
            const selected = activeTopic?.id === topic.id;
            return (
              <div
                key={topic.id}
                onClick={() => setActiveTopicId(topic.id)}
                className={`bg-white rounded-[22px] p-[18px] shadow-card cursor-pointer transition border-2 ${
                  selected ? 'border-[#1FA155]' : 'border-transparent hover:border-[#E3E9E5]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold text-[#15803D] bg-[#E3F4E9] px-2.5 py-0.5 rounded-full">
                    {topic.category}
                  </span>
                  <span className="text-[11px] text-[#77837C]">{topic.timeAgo}</span>
                </div>
                <h3 className="font-semibold text-[14px] text-[#17211B] mt-2 leading-snug">
                  {topic.title}
                </h3>
                <p className="text-[12px] text-[#77837C] mt-1.5 line-clamp-2">{topic.excerpt}</p>
                <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#E3E9E5] text-[11px] text-[#77837C]">
                  <span>
                    {topic.author} · {topic.region}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <ThumbsUp className="size-3.5" /> {topic.likes}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="size-3.5" /> {topic.replies.length}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Topic Detail & Replies */}
        <div className="lg:col-span-7 bg-white rounded-[24px] shadow-card p-[24px] space-y-5">
          {activeTopic ? (
            <>
              <div className="space-y-2 border-b border-[#E3E9E5] pb-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#15803D] bg-[#E3F4E9] px-3 py-1 rounded-full">
                    {activeTopic.category}
                  </span>
                  <span className="text-[12px] text-[#77837C]">{activeTopic.timeAgo}</span>
                </div>
                <h2 className="text-[19px] font-semibold text-[#17211B] leading-snug pt-1">
                  {activeTopic.title}
                </h2>
                <p className="text-[12px] text-[#77837C]">
                  Oleh <strong className="text-[#17211B]">{activeTopic.author}</strong> ·{' '}
                  {activeTopic.region}
                </p>
                <p className="text-[13px] leading-[21px] text-[#3A4A40] pt-2">
                  {activeTopic.excerpt}
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => toggleLikeTopic(activeTopic.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer transition ${
                      activeTopic.likedByMe
                        ? 'bg-[#1FA155] text-white'
                        : 'bg-[#F4F7F5] text-[#3A4A40] hover:bg-[#E8EEE9]'
                    }`}
                  >
                    <ThumbsUp className="size-3.5" /> Bermanfaat ({activeTopic.likes})
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-[14px] text-[#17211B]">
                  Balasan ({activeTopic.replies.length})
                </h4>
                {activeTopic.replies.length === 0 ? (
                  <p className="text-[12px] text-[#77837C] bg-[#F4F7F5] p-4 rounded-[16px]">
                    Belum ada balasan. Jadilah petani pertama yang berbagi pengalaman!
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                    {activeTopic.replies.map((rep) => (
                      <div key={rep.id} className="bg-[#F4F7F5] rounded-[16px] p-3.5 space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-[#17211B]">
                            {rep.author}{' '}
                            <span className="font-normal text-[#15803D]">· {rep.role}</span>
                          </span>
                          <span className="text-[#77837C]">{rep.timeAgo}</span>
                        </div>
                        <p className="text-[13px] text-[#3A4A40] leading-relaxed">{rep.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form onSubmit={handleReplySubmit} className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Tulis tanggapan atau saran Anda..."
                  className="flex-1 bg-[#F4F7F5] border border-[#E3E9E5] rounded-full px-4 py-2.5 text-[13px] focus:outline-none focus:border-[#1FA155]"
                />
                <button
                  type="submit"
                  className="bg-[#1FA155] hover:bg-[#15803D] text-white px-5 py-2.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="size-3.5" /> Kirim
                </button>
              </form>
            </>
          ) : (
            <p className="text-[13px] text-[#77837C]">Pilih topik untuk melihat diskusi.</p>
          )}
        </div>
      </div>

      {/* Create Topic Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17211B]/40 backdrop-blur-[2px]">
          <div className="bg-white w-full max-w-[480px] rounded-[24px] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-semibold text-[#17211B]">Buat Topik Diskusi Baru</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="size-8 rounded-full bg-[#F4F7F5] flex items-center justify-center cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <form onSubmit={handleCreateTopic} className="space-y-3">
              <div>
                <label className="text-[12px] font-medium text-[#3A4A40] block mb-1">Judul</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Tulis pertanyaan atau pengalaman Anda"
                  className="w-full bg-[#F4F7F5] border border-[#E3E9E5] rounded-[14px] px-3.5 py-2.5 text-[13px] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[12px] font-medium text-[#3A4A40] block mb-1">Kategori</label>
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value as ForumTopic['category'])}
                  className="w-full bg-[#F4F7F5] border border-[#E3E9E5] rounded-[14px] px-3.5 py-2.5 text-[13px]"
                >
                  <option value="Pemupukan">Pemupukan</option>
                  <option value="Hama & Penyakit">Hama & Penyakit</option>
                  <option value="Cuaca & Irigasi">Cuaca & Irigasi</option>
                  <option value="Perangkat IoT">Perangkat IoT</option>
                </select>
              </div>
              <div>
                <label className="text-[12px] font-medium text-[#3A4A40] block mb-1">
                  Detail diskusi
                </label>
                <textarea
                  rows={3}
                  required
                  value={newExcerpt}
                  onChange={(e) => setNewExcerpt(e.target.value)}
                  placeholder="Jelaskan kondisi lahan atau pertanyaan Anda..."
                  className="w-full bg-[#F4F7F5] border border-[#E3E9E5] rounded-[14px] px-3.5 py-2.5 text-[13px] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#1FA155] hover:bg-[#15803D] text-white text-[13px] font-semibold cursor-pointer"
              >
                Publikasikan Topik
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
