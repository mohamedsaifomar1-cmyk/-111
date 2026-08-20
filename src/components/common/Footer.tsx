import React from 'react';
import { useAuth } from '../../lib/auth-context';
import { ShieldCheck, Phone, Mail, Award, Lock, Server, Cpu } from 'lucide-react';

interface FooterProps {
  isMainPlatform?: boolean;
}

export const Footer: React.FC<FooterProps> = ({ isMainPlatform = false }) => {
  const { tenant, settings } = useAuth();

  const developerName = settings?.superAdminName || 'Omar Khaled Elnaqiti';
  const developerTitle = settings?.superAdminTitle || 'Eng. Omar Khaled Elnaqiti';
  const developerPhone = settings?.superAdminPhone || '01558521369';

  return (
    <footer className="bg-slate-950 border-t border-slate-850 text-slate-400 py-10 mt-auto relative overflow-hidden">
      {/* Decorative gradient blur */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 bg-indigo-600/10 blur-3xl pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 pb-8 border-b border-slate-800/80">
          {/* Column 1: System Info & Tenant */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <Award className="w-4 h-4" />
              </div>
              <span className="font-bold text-white text-base">
                {tenant?.name || 'منصة مستر أحمد التعليمية'}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              منظومة تعليمية سحابية متقدمة تدعم الفصول الافتراضية، بث الفيديوهات المشفرة عبر CDN، بنك الأسئلة الذكي، وتصحيح الامتحانات التفاعلية بحفظ تلقائي فوري.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span>نظام حماية البيانات وعزل المنصات (Strict Tenant Isolation)</span>
            </div>
          </div>

          {/* Column 2: System Architectures & Speed */}
          <div>
            <h4 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
              <Server className="w-4 h-4 text-indigo-400" />
              <span>مواصفات الاستقرار والأداء العالي</span>
            </h4>
            <ul className="text-xs space-y-2 text-slate-400">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>حفظ مستمر لإجابات الامتحانات (Live Autosave Engine)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                <span>تفعيل الأكواد الذري لمنع التزامن (Race Condition Proof)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                <span>حماية متقدمة من تكرار التسليم (Idempotency Key Guard)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>الاحتفاظ الدائم بسجلات الطلاب ودرجاتهم (Never Lose Data)</span>
              </li>
            </ul>
          </div>

          {/* Column 3: Lead Developer & Admin Profile */}
          <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/80">
            <h4 className="text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-2">
              تطوير وإشراف هندسي (System Lead)
            </h4>
            <div className="text-base font-bold text-white mb-1">{developerTitle}</div>
            <div className="text-xs text-slate-400 mb-3">{developerName}</div>
            
            <div className="space-y-1.5 text-xs text-slate-300 font-mono">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-indigo-400" />
                <a href={`tel:${developerPhone}`} className="hover:text-indigo-300 transition-colors">
                  {developerPhone}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-indigo-400" />
                <span>omar@eduplatform.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Exact prompt required branding format */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div>
            © {new Date().getFullYear()} EduPlatform. جميع الحقوق محفوظة.
          </div>

          {/* Prompt specified footer text */}
          <div className="text-center sm:text-left flex items-center gap-2 font-medium text-slate-300">
            <span>Powered by <strong className="text-indigo-400">EduPlatform</strong></span>
            <span>•</span>
            <span className="text-white font-semibold">{developerName}</span>
            <span>•</span>
            <span className="font-mono text-indigo-300">{developerPhone}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
