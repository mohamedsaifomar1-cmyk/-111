import React, { useState } from 'react';
import { useAuth } from '../../lib/auth-context';
import { api } from '../../lib/api';
import confetti from 'canvas-confetti';
import { KeyRound, CheckCircle2, AlertCircle, Sparkles, X, ShieldCheck, HelpCircle } from 'lucide-react';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { user, tenant, refreshUser } = useAuth();
  const [code, setCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultMessage, setResultMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setIsSubmitting(true);
    setResultMessage(null);

    try {
      const res = await api.student.redeemCode(code.trim());
      if (res.success) {
        // Trigger celebratory confetti
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });

        setResultMessage({
          type: 'success',
          text: res.message || `تم تفعيل الاشتراك بنجاح حتى ${new Date(res.expiresAt).toLocaleDateString('ar-EG')}!`,
        });

        await refreshUser();
        if (onSuccess) onSuccess();

        setTimeout(() => {
          // Keep success message visible briefly before closing
        }, 2000);
      }
    } catch (err: any) {
      setResultMessage({
        type: 'error',
        text: err.message || 'فشل تفعيل الكود، يرجى التأكد من صحة الكود والمحاولة مجدداً.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillPresetCode = (preset: string) => {
    setCode(preset);
    setResultMessage(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden text-slate-100 relative">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-900/80 to-slate-900 px-6 py-4 border-b border-slate-700/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">تفعيل كود الاشتراك</h3>
              <p className="text-xs text-slate-400">منصة {tenant?.name || 'مستر أحمد'}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <p className="text-xs text-slate-300 leading-relaxed">
            أدخل كود الاشتراك المطبوع على كارت الحصة أو المستلم من السنتر لفتح المحاضرات، بنك الأسئلة، والامتحانات فوراً.
          </p>

          <form onSubmit={handleRedeem} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                كود الاشتراك (Subscription Code):
              </label>
              <div className="relative">
                <input
                  id="subscription-code-input"
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="مثال: MATH-SEC3-2026"
                  className="w-full bg-slate-950 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-3 text-sm font-mono tracking-wider text-amber-300 placeholder:text-slate-600 outline-none uppercase"
                  required
                  autoFocus
                />
                <KeyRound className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Subscription Info Card */}
            <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1.5">
              <div className="text-[11px] font-bold text-amber-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>كيف أحصل على كود الاشتراك؟</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                يتم تسليم كروت الاشتراك الذكية المطبوعة في السنتر أو عبر منسق المادة، ويحتوي كل كود على مدة محددة يتم تفعيلها لحسابك فور إدخاله هنا.
              </p>
            </div>

            {/* Error or Success Message */}
            {resultMessage && (
              <div
                className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 animate-in fade-in ${
                  resultMessage.type === 'success'
                    ? 'bg-emerald-950/60 border-emerald-700/60 text-emerald-200'
                    : 'bg-rose-950/60 border-rose-700/60 text-rose-200'
                }`}
              >
                {resultMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
                )}
                <div className="leading-relaxed">{resultMessage.text}</div>
              </div>
            )}

            <button
              id="submit-redeem-code-btn"
              type="submit"
              disabled={isSubmitting || !code.trim()}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 disabled:opacity-50 text-slate-950 font-bold py-3 rounded-xl shadow-lg shadow-amber-500/20 text-sm transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 mt-2"
            >
              {isSubmitting ? (
                <span>جاري التحقق والتفعيل الذري...</span>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>تأكيد وتفعيل الاشتراك الآن</span>
                </>
              )}
            </button>
          </form>

          {/* Safety badge */}
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-2 border-t border-slate-800">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>معاملة مشفرة ضد التكرار وحماية بياناتك بالكامل</span>
          </div>
        </div>
      </div>
    </div>
  );
};
