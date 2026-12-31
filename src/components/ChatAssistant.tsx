import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

export const ChatAssistant: React.FC = () => {
  const { chatMessages, sendChatMessage, isChatOpen, setIsChatOpen, activeLand } = useApp();
  const [input, setInput] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [chatMessages, isChatOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendChatMessage(input);
    setInput('');
  };

  if (!isChatOpen) {
    return (
      <div className="bg-gradient-brand rounded-[24px] shadow-card p-[20px] flex items-center justify-between text-white">
        <div className="flex items-center gap-[10px]">
          <div className="bg-white rounded-[14px] size-[28px] flex items-center justify-center">
            <img
              src="/assets/figma/81d1ccee21ce59e5.svg"
              alt=""
              width={16}
              height={16}
              className="w-[16px] h-[16px]"
            />
          </div>
          <div>
            <p className="font-semibold text-[14px]">Asisten Srimukti</p>
            <p className="text-[11px] text-white/80">Siap bantu analisis {activeLand.shortName}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsChatOpen(true)}
          className="bg-white text-[#15803D] font-semibold text-[12px] px-4 py-2 rounded-full cursor-pointer hover:bg-[#F4F7F5]"
        >
          Buka chat
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gradient-brand flex flex-col gap-[12px] p-[20px] rounded-[24px] shadow-card w-full flex-1 min-h-[270px]">
      {/* Header */}
      <div className="flex items-center justify-between w-full">
        <div className="flex gap-[10px] items-center">
          <div className="bg-white flex items-center justify-center rounded-[14px] size-[28px]">
            <img
              src="/assets/figma/81d1ccee21ce59e5.svg"
              alt=""
              width={16}
              height={16}
              className="w-[16px] h-[16px]"
            />
          </div>
          <p className="font-semibold text-[14px] text-white">Asisten Srimukti</p>
          <img
            src="/assets/figma/fd45e7f22269bf89.svg"
            alt="Online"
            width={8}
            height={8}
            className="w-[8px] h-[8px]"
          />
        </div>
        <button
          type="button"
          onClick={() => setIsChatOpen(false)}
          aria-label="Minimalkan chat"
          className="opacity-85 hover:opacity-100 cursor-pointer"
        >
          <img
            src="/assets/figma/b3e24577a1b654cf.svg"
            alt=""
            width={18}
            height={18}
            className="w-[18px] h-[18px]"
          />
        </button>
      </div>

      {/* Quick prompts */}
      <div className="flex flex-wrap gap-1.5">
        {['Cek waktu memupuk', 'Risiko hama wereng', 'Status sensor IoT'].map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => sendChatMessage(prompt)}
            className="text-[11px] bg-white/15 hover:bg-white/25 text-white px-2.5 py-1 rounded-full transition cursor-pointer"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div
        ref={listRef}
        className="flex flex-col gap-[10px] flex-1 max-h-[210px] overflow-y-auto pr-1"
      >
        {chatMessages.map((msg) =>
          msg.sender === 'assistant' ? (
            <div key={msg.id} className="flex items-start w-full">
              <div className="bg-white/20 px-[14px] py-[10px] rounded-[18px] max-w-[88%]">
                <p className="text-[13px] leading-[18px] text-white">{msg.text}</p>
              </div>
            </div>
          ) : (
            <div key={msg.id} className="flex items-start justify-end w-full">
              <div className="bg-white px-[14px] py-[10px] rounded-[18px] max-w-[88%]">
                <p className="text-[13px] leading-[18px] text-[#15803D]">{msg.text}</p>
              </div>
            </div>
          )
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="bg-white/20 flex items-center justify-between pl-[18px] pr-[6px] py-[6px] rounded-[24px] w-full"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tulis pertanyaan…"
          className="bg-transparent text-[13px] text-white placeholder:text-white/75 w-full focus:outline-none pr-2"
        />
        <button
          type="submit"
          aria-label="Kirim pesan"
          className="bg-white flex items-center justify-center rounded-[16px] size-[32px] shrink-0 hover:scale-105 transition cursor-pointer"
        >
          <img
            src="/assets/figma/e1be7a06afb11821.svg"
            alt=""
            width={16}
            height={16}
            className="w-[16px] h-[16px]"
          />
        </button>
      </form>
    </div>
  );
};
