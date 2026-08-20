import React, { useState } from 'react';
import { api, setAuthToken } from '../../lib/api';
import { Shield, Lock, Mail, User, Phone, CheckCircle2, Sparkles, Building, AlertCircle } from 'lucide-react';

interface InitialSetupModalProps {
  onSetupComplete: (user: any) => void;
}

export const InitialSetupModal: React.FC<InitialSetupModalProps> = ({ onSetupComplete }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [title, setTitle] = useState('م. مالك المنصة');
  const [platformName, setPlatformName] = useState('EduPlatform');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await api.auth.initialSetup({
        name,
        email,
        password,
        phone,
        title,
        platformName,
      });

      if (res.success && res.token) {
        setAuthToken(res.token);
        onSetupComplete(res.user);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'فشل إكمال إعداد حساب مالك المنصة. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden text-slate-100 relative my-8 animate-in fade-in zoom-in-95">
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-amber-600 via-indigo-600 to-indigo-700 p-6 sm:p-8 text-white relative">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center shadow-lg">
              <Shield className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full inline-block mb-1">
                الإعداد الأولي الأول للنظام
              </span>
              <h2 className="text-xl sm:text-2xl font-black">تهيئة حساب مالك المنصة (Super Admin)</h2>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-indigo-100 mt-2 leading-relaxed">
            مرحباً بك! هذه الخطوة تظهر مرة واحدة فقط لإنشاء حساب المدير العام الأول للنظام وتعيين كلمة مرورك الخاصة بأمان تام.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
          {error && (
            <div className="p-3.5 bg-rose-950/60 border border-rose-800/80 rounded-xl text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              اسم مالك المنصة بالكامل <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <User className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: عمر خالد النقيطي"
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl pr-10 pl-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                البريد الإلكتروني الحقيقي <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl pr-10 pl-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                رقم الهاتف / الواتساب
              </label>
              <div className="relative">
                <Phone className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01558521369"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl pr-10 pl-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              كلمة مرور الحساب الإداري <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="اختر كلمة مرور قوية (6 خانات على الأقل)"
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl pr-10 pl-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                المسمى الإداري
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثال: المهندس / مدير المنصة"
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                اسم النظام العام
              </label>
              <div className="relative">
                <Building className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={platformName}
                  onChange={(e) => setPlatformName(e.target.value)}
                  placeholder="EduPlatform"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl pr-10 pl-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          <div className="pt-3">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-amber-200" />
                  <span>تأكيد وإنشاء حساب المالك الأول والدخول</span>
                </>
              )}
            </button>
          </div>

          <div className="text-center pt-2 text-[11px] text-slate-400">
            🔒 يتم تشفير كلمة المرور بـ bcrypt وحفظ البيانات في قاعدة البيانات بأمان تام.
          </div>
        </form>
      </div>
    </div>
  );
};
