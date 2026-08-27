import React, { useState, useEffect, useRef } from 'react';
import { Send, CheckCheck, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { ClassroomMessage, User } from '../../types';

interface ClassroomChatProps {
  sessionId: string;
  peerUser: User;
}

export const ClassroomChat: React.FC<ClassroomChatProps> = ({ sessionId, peerUser }) => {
  const { currentUser, openReportModal } = useApp();
  const [messages, setMessages] = useState<ClassroomMessage[]>([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadMessages = async () => {
    try {
      const res = await api.classes.getChat(sessionId);
      if (res.success && res.messages) {
        setMessages(res.messages);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 2000);
    return () => clearInterval(interval);
  }, [sessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || !currentUser) return;

    const textToSend = input.trim();
    setInput('');

    const res = await api.classes.sendChat(sessionId, textToSend);
    if (res.success && res.message) {
      setMessages((prev) => [...prev, res.message!]);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-3.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <img
              src={peerUser.avatar}
              alt={peerUser.name}
              className="w-8 h-8 rounded-full object-cover border border-slate-200"
            />
            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white absolute bottom-0 right-0" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900">{peerUser.name}</h4>
            <p className="text-[10px] text-slate-400">Classroom Live Chat</p>
          </div>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400">
            <p className="font-semibold text-slate-600">No messages yet</p>
            <p className="text-[11px] mt-0.5">Send a greeting to start your learning session!</p>
          </div>
        ) : (
          messages.map((m) => {
            const isMe = m.senderId === currentUser?.id;
            return (
              <div
                key={m.id}
                className={`flex flex-col group ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-1.5 max-w-[85%]">
                  {!isMe && (
                    <button
                      onClick={() =>
                        openReportModal({
                          targetType: 'CLASS_CHAT',
                          messageId: m.id,
                          messageSnippet: m.text,
                          messageSenderId: m.senderId,
                          messageSenderName: m.senderName || peerUser.name,
                          reportedUserId: m.senderId,
                          reportedUserName: m.senderName || peerUser.name,
                          classId: sessionId,
                          targetTitle: `Class Chat Message from ${m.senderName || peerUser.name}`,
                        })
                      }
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 transition-opacity cursor-pointer"
                      title="Report Chat Message"
                    >
                      <ShieldAlert className="w-3 h-3" />
                    </button>
                  )}
                  <div
                    className={`rounded-2xl px-3.5 py-2 text-xs leading-relaxed shadow-2xs ${
                      isMe
                        ? 'bg-indigo-600 text-white rounded-tr-xs'
                        : 'bg-slate-100 text-slate-800 rounded-tl-xs'
                    }`}
                  >
                    <p>{m.text}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1 px-1">
                  <span>{m.timestamp}</span>
                  {isMe && <CheckCheck className="w-3 h-3 text-indigo-500" />}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSend}
        className="p-3 bg-slate-50 border-t border-slate-100 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question or type code note..."
          className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs disabled:opacity-40 transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
