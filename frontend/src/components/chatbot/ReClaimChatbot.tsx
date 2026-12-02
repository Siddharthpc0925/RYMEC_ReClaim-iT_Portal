import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Bot, Bell, QrCode, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';

interface ChatMessage {
  sender: 'bot' | 'user' | 'alert';
  text: string;
  timestamp?: string;
}

export const ReClaimChatbot: React.FC = () => {
  const { user, unreadCount } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [liveBadge, setLiveBadge] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'bot',
      text: 'Namaskara! I am your RYMEC ReClaim-iT Business Chat & Notification Bot. Registered students receive live Lost, Found, Resolved, and Handover QR updates here and via email.'
    }
  ]);
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  // Listen to live portal events (Lost, Found, Resolved, Handover)
  useEffect(() => {
    const onPortalNotification = (e: Event) => {
      const custom = e as CustomEvent<{ message?: string }>;
      const msgText = custom.detail?.message;
      if (!msgText) return;
      setMessages(prev => [
        ...prev,
        {
          sender: 'alert',
          text: msgText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      if (!isOpen) {
        setLiveBadge(b => b + 1);
      }
    };

    window.addEventListener('rymec:notification', onPortalNotification);
    return () => window.removeEventListener('rymec:notification', onPortalNotification);
  }, [isOpen]);

  // Sync notifications & greet registered user when opened
  useEffect(() => {
    if (!isOpen || !user) return;
    setLiveBadge(0);

    let active = true;
    (async () => {
      try {
        const res = await api.getNotifications();
        const notifs = res.notifications || [];
        if (!active || notifs.length === 0) return;

        setMessages(prev => {
          const existingTexts = new Set(prev.map(m => m.text));
          const fresh = notifs
            .slice(0, 5)
            .filter((n: any) => !existingTexts.has(n.message))
            .map((n: any) => ({
              sender: 'alert' as const,
              text: n.message,
              timestamp: new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }));
          return fresh.length > 0 ? [...prev, ...fresh] : prev;
        });
      } catch {}
    })();

    return () => {
      active = false;
    };
  }, [isOpen, user]);

  const handleQuickAction = async (topic: 'reports' | 'alerts' | 'handover') => {
    if (topic === 'reports') {
      setMessages(prev => [...prev, { sender: 'user', text: 'Show my Lost / Found / Resolved reports' }]);
      if (!user) {
        setMessages(prev => [...prev, { sender: 'bot', text: 'Please sign in with your RYMEC account to view your personal reports and handover codes.' }]);
        return;
      }
      try {
        const res = await api.getItems({ my_items: 'true' });
        const list = res.items || [];
        if (list.length === 0) {
          setMessages(prev => [...prev, { sender: 'bot', text: `Hi ${user.name}, you have no reported items yet. Use Report Lost or Report Found to register one.` }]);
        } else {
          const summary = list
            .slice(0, 5)
            .map((i: any) => `• [${i.type}] ${i.title} — ${i.status}${i.handover_code ? ` (Code: ${i.handover_code})` : ''}`)
            .join('\n');
          setMessages(prev => [
            ...prev,
            { sender: 'bot', text: `Your recent reports (${list.length} total):\n${summary}` }
          ]);
        }
      } catch {
        setMessages(prev => [...prev, { sender: 'bot', text: 'Unable to fetch your reports right now. Please try again.' }]);
      }
      return;
    }

    if (topic === 'alerts') {
      setMessages(prev => [...prev, { sender: 'user', text: 'Check my notifications' }]);
      if (!user) {
        setMessages(prev => [...prev, { sender: 'bot', text: 'Sign in to view your live email & portal alerts.' }]);
        return;
      }
      try {
        const res = await api.getNotifications();
        const notifs = res.notifications || [];
        if (notifs.length === 0) {
          setMessages(prev => [...prev, { sender: 'bot', text: 'No new alerts yet. Every Lost, Found, and Resolved action sends an email & bot alert here.' }]);
        } else {
          const summary = notifs.slice(0, 5).map((n: any) => `• ${n.message}`).join('\n');
          setMessages(prev => [...prev, { sender: 'bot', text: `Latest Notifications:\n${summary}` }]);
        }
      } catch {
        setMessages(prev => [...prev, { sender: 'bot', text: 'Could not load notifications right now.' }]);
      }
      return;
    }

    if (topic === 'handover') {
      setMessages(prev => [
        ...prev,
        { sender: 'user', text: 'How do Handover QR & 6-char codes work?' },
        {
          sender: 'bot',
          text: 'Visit /handover to see the QR Code & 6-character case-sensitive code (e.g. Ab3Kp9) for every Lost/Found report and approved claim. Entering or scanning that exact case-sensitive code marks the case RETURNED and sends confirmation emails!'
        }
      ]);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userText = input.trim();
    const lower = userText.toLowerCase();
    setInput('');

    setMessages(prev => [...prev, { sender: 'user', text: userText }]);

    if (lower.includes('my report') || lower.includes('status') || lower.includes('resolved') || lower.includes('lost') || lower.includes('found')) {
      if (user) {
        try {
          const res = await api.getItems({ my_items: 'true' });
          const list = res.items || [];
          if (list.length > 0) {
            const summary = list
              .slice(0, 4)
              .map((i: any) => `• [${i.type}] ${i.title} — ${i.status}${i.handover_code ? ` (Code: ${i.handover_code})` : ''}`)
              .join('\n');
            setMessages(prev => [
              ...prev,
              { sender: 'bot', text: `Hi ${user.name}, here are your reports:\n${summary}\n\nAll updates are also sent to ${user.email}.` }
            ]);
            return;
          }
        } catch {}
      }
    }

    if (lower.includes('notif') || lower.includes('alert') || lower.includes('mail') || lower.includes('email')) {
      await handleQuickAction('alerts');
      return;
    }

    setTimeout(() => {
      let botResponse = 'I can check your Lost/Found/Resolved reports, show live notifications, or guide you to the Handover Desk QR pass (/handover).';

      if (lower.includes('id') || lower.includes('roll') || lower.includes('card')) {
        botResponse = 'Student ID cards reported found are kept private! An instant email and bot alert are sent directly to the student.';
      } else if (lower.includes('handover') || lower.includes('code') || lower.includes('qr')) {
        botResponse = 'Each Lost/Found item and approved claim gets a unique 6-character case-sensitive code & QR code on /handover. Verifying it marks the case RETURNED and emails both parties.';
      } else if (lower.includes('where') || lower.includes('library') || lower.includes('canteen') || lower.includes('location')) {
        botResponse = 'We cover 10 major campus zones including Central Library, Canteen, CS & IT Labs, Mechanical Block, Electrical Block, and Main Security Arch Gate.';
      } else if (lower.includes('point') || lower.includes('badge') || lower.includes('certificate')) {
        botResponse = 'Finders earn +20 Trust Points for every verified return! Completing a return unlocks the RYMEC Good Samaritan Certificate.';
      } else if (lower.includes('contact') || lower.includes('phone') || lower.includes('security')) {
        botResponse = 'Campus Security Desk is at RYMEC Main Gate. Official Gateway: rymec.ismart12@gmail.com | Phone: +91 94480 12345.';
      }

      setMessages(prev => [...prev, { sender: 'bot', text: botResponse }]);
    }, 300);
  };

  const totalBadge = liveBadge + (unreadCount || 0);

  return (
    <div className="fixed bottom-6 right-6 z-50 no-print">
      {/* Floating Trigger Button */}
      {!isOpen && (
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setIsOpen(true)}
          className="ios-glass-btn-primary p-4 rounded-full shadow-2xl flex items-center justify-center text-white cursor-pointer group relative"
          title="Open RYMEC Business Chat Bot"
        >
          <Bot className="w-6 h-6 group-hover:rotate-12 transition-transform" />
          {totalBadge > 0 ? (
            <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-navy-950">
              {totalBadge}
            </span>
          ) : (
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-navy-950 animate-pulse" />
          )}
        </motion.button>
      )}

      {/* Floating Chat Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="w-80 sm:w-96 rounded-3xl ios-glass-card shadow-2xl border border-white/25 flex flex-col h-[490px] overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/15 bg-navy-950/70 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-brand-royal text-white flex items-center justify-center shadow-md">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-white">ReClaim-iT Business Bot</h4>
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    {user ? `${user.name} (${user.roll_no || user.role})` : 'Online • Guest Guide'}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Action Pills */}
            <div className="px-3 py-2 border-b border-white/10 bg-navy-950/40 flex items-center gap-1.5 overflow-x-auto">
              <button
                type="button"
                onClick={() => handleQuickAction('reports')}
                className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-semibold text-white flex items-center gap-1 whitespace-nowrap"
              >
                <FileText className="w-3 h-3 text-indigo-300" />
                My Reports
              </button>
              <button
                type="button"
                onClick={() => handleQuickAction('alerts')}
                className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-semibold text-white flex items-center gap-1 whitespace-nowrap"
              >
                <Bell className="w-3 h-3 text-amber-300" />
                Live Alerts
              </button>
              <button
                type="button"
                onClick={() => handleQuickAction('handover')}
                className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-semibold text-white flex items-center gap-1 whitespace-nowrap"
              >
                <QrCode className="w-3 h-3 text-emerald-300" />
                Handover QR
              </button>
              <a
                href={`https://wa.me/14155238886?text=${encodeURIComponent(user?.roll_no ? `STATUS ${user.roll_no}` : 'MY REPORTS')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-[10px] font-semibold text-emerald-300 flex items-center gap-1 whitespace-nowrap"
              >
                WhatsApp Bot
              </a>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed shadow-sm whitespace-pre-line ${
                      m.sender === 'user'
                        ? 'bg-brand-royal text-white rounded-tr-sm'
                        : m.sender === 'alert'
                        ? 'bg-emerald-500/15 text-emerald-200 border border-emerald-400/30 rounded-tl-sm'
                        : 'bg-white/10 text-slate-200 border border-white/10 rounded-tl-sm'
                    }`}
                  >
                    {m.sender === 'alert' && (
                      <div className="text-[10px] font-bold text-emerald-400 mb-0.5 flex items-center justify-between gap-2">
                        <span>LIVE NOTIFICATION</span>
                        {m.timestamp && <span className="text-slate-400 font-normal">{m.timestamp}</span>}
                      </div>
                    )}
                    {m.text}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSend} className="p-3 border-t border-white/10 bg-navy-950/60 flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about reports, alerts, QR code..."
                className="flex-1 glass-input px-3.5 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="p-2.5 rounded-xl bg-brand-royal hover:bg-blue-600 text-white shadow-md active:scale-95 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
