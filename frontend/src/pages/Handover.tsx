import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { QrCode, ShieldCheck, CheckCircle2, ArrowRight, Award, Copy, Check, KeyRound } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { Item, Claim } from '../types';

interface HandoverProps {
  navigate: (route: string) => void;
}

export const Handover: React.FC<HandoverProps> = ({ navigate }) => {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState<any>(null);
  const [myItems, setMyItems] = useState<Item[]>([]);
  const [myClaims, setMyClaims] = useState<Claim[]>([]);
  const [loadingPasses, setLoadingPasses] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadPasses = async () => {
    if (!user) return;
    setLoadingPasses(true);
    try {
      const [itemsRes, claimsRes] = await Promise.all([
        api.getItems({ my_items: 'true' }).catch(() => ({ items: [] })),
        api.getMyClaims().catch(() => ({ claims: [] })),
      ]);
      setMyItems((itemsRes.items || []).filter((i: Item) => i.status !== 'REMOVED'));
      setMyClaims((claimsRes.claims || []).filter((c: Claim) => c.status === 'APPROVED' && c.handover_code));
    } finally {
      setLoadingPasses(false);
    }
  };

  useEffect(() => {
    loadPasses();
  }, [user]);

  const handleCodeChange = (raw: string) => {
    // Support scanning QR payload format: RYMEC-HANDOVER:Ab3Kp9:item-123
    const trimmed = raw.trim();
    if (trimmed.startsWith('RYMEC-HANDOVER:')) {
      const parts = trimmed.split(':');
      if (parts[1]) {
        setCode(parts[1].slice(0, 6));
        return;
      }
    }
    // Preserve exact uppercase & lowercase letters and digits (case-sensitive)
    setCode(raw.replace(/[^A-Za-z0-9]/g, '').slice(0, 6));
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedId(id);
    toast(`Copied case-sensitive code: ${text}`, 'success');
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || code.trim().length < 6) {
      toast('Please enter the complete 6-character case-sensitive handover code.', 'error');
      return;
    }

    if (!user) {
      toast('Please sign in to verify a handover.', 'error');
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const res = await api.verifyHandover(code.trim());
      setSuccessData(res);
      toast('Handover verified! Item marked as RETURNED (Resolved).', 'success');

      window.dispatchEvent(
        new CustomEvent('rymec:notification', {
          detail: {
            message: `🎉 Case Resolved via Handover Desk: "${res.item?.title || 'Item'}" marked as RETURNED.`,
          },
        })
      );

      try {
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (err) {}

      await refreshUser();
      await loadPasses();
    } catch (err: any) {
      toast(err.message || 'Invalid or expired case-sensitive handover code.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-400/30 text-violet-400 text-xs font-semibold">
          <QrCode className="w-3.5 h-3.5" />
          <span>U3 Handover &amp; Custody Verification Terminal</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          Handover Desk &amp; QR Passes
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Display your Lost/Found QR code or verify the 6-character unique case-sensitive handover code.
        </p>
      </div>

      {/* Verification Card */}
      <div className="glass rounded-[32px] p-6 sm:p-10 border border-white/20 shadow-2xl space-y-6">
        {!successData ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2 text-center">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                6-Character Case-Sensitive Handover Code
              </label>

              <input
                type="text"
                maxLength={64}
                value={code}
                onChange={(e) => handleCodeChange(e.target.value)}
                placeholder="Ab3Kp9"
                autoComplete="off"
                spellCheck={false}
                className="w-full text-center text-3xl sm:text-4xl font-mono font-black tracking-[0.35em] py-4 rounded-2xl glass-input text-indigo-400 focus:outline-none shadow-inner"
              />

              <p className="text-[11px] text-slate-400 pt-1">
                Strictly <span className="text-amber-400 font-semibold">case-sensitive</span> (e.g., <code className="text-indigo-300">Ab3Kp9</code>). Supports typing or scanning the QR payload.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || code.length < 6}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 transition-all active:scale-[0.98] disabled:opacity-40 flex items-center justify-center gap-2"
            >
              {loading ? (
                'Verifying Code with Security Core...'
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  <span>Verify Handover &amp; Mark Resolved</span>
                </>
              )}
            </button>
          </form>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-6 py-4"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30 shadow-lg">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-2xl font-black text-white">Item Successfully Returned!</h3>
              <p className="text-xs text-slate-300 mt-1 max-w-md mx-auto">
                Handover verified by case-sensitive SHA-256 hash. Custody audit timeline has been permanently updated to RETURNED.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950 to-violet-950 border border-indigo-400/30 text-xs space-y-1">
              <div className="font-bold text-indigo-300 flex items-center justify-center gap-1.5">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Good Samaritan Points Awarded (U12)</span>
              </div>
              <div className="text-slate-200">
                Finder Earned: <span className="font-bold text-emerald-400">+20 Trust Points</span> • Claimant Earned: <span className="font-bold text-emerald-400">+2 Points</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  setSuccessData(null);
                  setCode('');
                }}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold"
              >
                Verify Another Handover
              </button>
              <button
                onClick={() => navigate(`/items/${successData.item.id}`)}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md flex items-center gap-1.5"
              >
                <span>View Item Custody Log</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Active Lost & Found QR Passes Section */}
      {user && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-emerald-400" />
              <span>Your Lost &amp; Found QR Passes (6-Char Case-Sensitive)</span>
            </h2>
            {loadingPasses && <span className="text-xs text-slate-400">Syncing passes...</span>}
          </div>

          {myItems.length === 0 && myClaims.length === 0 ? (
            <div className="glass p-6 rounded-2xl border border-white/15 text-xs text-slate-400 text-center">
              You have no active Lost/Found reports or approved claims yet. Report an item to generate its unique QR code &amp; 6-character case-sensitive pass.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myItems.map((item) => {
                const passCode = (item as any).handover_code || 'RymEc1';
                const qrValue = `RYMEC-HANDOVER:${passCode}:${item.id}`;
                const isResolved = item.status === 'RETURNED';
                return (
                  <div
                    key={item.id}
                    className="glass rounded-2xl p-5 border border-white/20 flex items-center gap-4 justify-between"
                  >
                    <div className="bg-white p-2.5 rounded-xl shadow-md flex-shrink-0">
                      <QRCodeSVG value={qrValue} size={92} level="M" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.type === 'LOST' ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
                          {item.type}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isResolved ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>
                          {item.status}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-white truncate">{item.title}</h3>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-base font-black tracking-widest text-indigo-300 bg-indigo-950/60 px-2.5 py-1 rounded-lg border border-indigo-400/30">
                          {passCode}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(passCode, item.id)}
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200"
                          title="Copy case-sensitive code"
                        >
                          {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        {!isResolved && (
                          <button
                            type="button"
                            onClick={() => setCode(passCode)}
                            className="text-[11px] font-semibold text-indigo-300 hover:text-indigo-200 underline"
                          >
                            Fill code to verify
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => navigate(`/items/${item.id}`)}
                          className="text-[11px] font-semibold text-slate-400 hover:text-white"
                        >
                          View item
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {myClaims.map((claim) => {
                const passCode = claim.handover_code || '';
                const qrValue = `RYMEC-HANDOVER:${passCode}:${claim.item_id}`;
                return (
                  <div
                    key={claim.id}
                    className="glass rounded-2xl p-5 border border-emerald-400/30 flex items-center gap-4 justify-between"
                  >
                    <div className="bg-white p-2.5 rounded-xl shadow-md flex-shrink-0">
                      <QRCodeSVG value={qrValue} size={92} level="M" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                        APPROVED CLAIM PASS
                      </span>
                      <h3 className="text-sm font-bold text-white truncate">{claim.item_title || 'Approved Claim'}</h3>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-base font-black tracking-widest text-emerald-300 bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-400/30">
                          {passCode}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(passCode, claim.id)}
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200"
                          title="Copy case-sensitive code"
                        >
                          {copiedId === claim.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCode(passCode)}
                        className="text-[11px] font-semibold text-emerald-300 hover:text-emerald-200 underline"
                      >
                        Fill code to verify
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Info Card on Handover Protocol */}
      <div className="glass p-5 rounded-2xl border border-white/15 text-xs text-slate-400 space-y-2">
        <div className="font-bold text-slate-200 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-indigo-400" />
          <span>RYMEC Handover Security Protocol</span>
        </div>
        <p className="text-[11px] leading-relaxed">
          1. Every Lost/Found report and Approved Claim generates a unique 6-character case-sensitive code and QR pass.<br />
          2. Both parties meet at the Campus Security Desk or designated campus location.<br />
          3. Scan the QR code or enter the exact 6-character case-sensitive code above to mark the case RETURNED and award trust points.
        </p>
      </div>
    </div>
  );
};
