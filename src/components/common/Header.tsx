import React, { useState, useEffect } from 'react';
import { useAuth } from '../../lib/auth-context';
import { api } from '../../lib/api';
import {
  GraduationCap,
  ShieldAlert,
  UserCheck,
  Sparkles,
  KeyRound,
  LogOut,
  LogIn,
  Layers,
  ChevronDown,
  Clock,
  CheckCircle2,
  ExternalLink,
  PlusCircle,
} from 'lucide-react';

interface HeaderProps {
  onOpenAuth: () => void;
  onOpenRedeem: () => void;
  currentTab: string;
  onSelectTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenAuth,
  onOpenRedeem,
  currentTab,
  onSelectTab,
}) => {
  const { user, tenant, tenantSlug, switchTenant, logout, settings } = useAuth();
  const [tenantsList, setTenantsList] = useState<any[]>([]);
  const [showTenantMenu, setShowTenantMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [studentSubscription, setStudentSubscription] = useState<any>(null);

  useEffect(() => {
    // Fetch available tenants for switcher
    api.student.getTenantInfo().then(() => {
      // Also get list if available
    }).catch(() => {});

    // If super_admin or user, get list of platforms
    if (user?.role === 'super_admin') {
      api.admin.getTenants().then((res) => {
        if (res.success) setTenantsList(res.tenants);
      }).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    if (user?.role === 'student') {
      api.student.getMyGrades().then((res) => {
        if (res.success && res.subscription) {
          setStudentSubscription(res.subscription);
        }
      }).catch(() => {});
    }
  }, [user, tenantSlug]);

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-slate-100 shadow-xl">
      {/* Main Header Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        {/* Brand & Platform Identity */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 ring-1 ring-white/20 overflow-hidden shrink-0">
            {tenant?.logoUrl ? (
              <img src={tenant.logoUrl} alt={tenant.name} className="w-full h-full object-cover" />
            ) : (
              <GraduationCap className="w-6 h-6" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-white">
                {tenant?.name || 'منصة الأستاذ التعليمية'}
              </h1>
              <span className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full font-bold">
                {tenant?.subject || 'الرياضيات'}
              </span>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
              <span>الأستاذ: <strong className="text-slate-200">{tenant?.teacherName || 'مستر أحمد محمد'}</strong></span>
              <span className="text-slate-600">•</span>
              <span className="text-indigo-400 font-medium">المنصة التعليمية الذكية</span>
            </p>
          </div>
        </div>

        {/* Action Controls & User Account */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* If Super Admin is viewing a specific tenant, show quick return button */}
          {user?.role === 'super_admin' && (
            <button
              onClick={() => onSelectTab('admin_overview')}
              className="flex items-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
              title="العودة إلى لوحة تحكم Super Admin"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">لوحة Super Admin</span>
            </button>
          )}

          {/* Subscription Status Pill for Students */}
          {user?.role === 'student' && (
            <div className="flex items-center gap-2">
              {studentSubscription?.hasAccess ? (
                <div className="hidden sm:flex items-center gap-1.5 bg-emerald-950/60 border border-emerald-700/50 text-emerald-300 px-3 py-1.5 rounded-lg text-xs font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>اشتراكك مفعّل: <strong>{studentSubscription.daysRemaining} يوم متبقي</strong></span>
                </div>
              ) : (
                <button
                  id="redeem-code-header-btn"
                  onClick={onOpenRedeem}
                  className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 px-3.5 py-1.5 rounded-lg text-xs font-bold shadow-md shadow-amber-500/20 transition-all hover:scale-105 active:scale-95"
                >
                  <KeyRound className="w-3.5 h-3.5 text-slate-950" />
                  <span>تفعيل كود الاشتراك</span>
                </button>
              )}
            </div>
          )}

          {/* User Profile / Login Button */}
          {user ? (
            <div className="relative">
              <button
                id="user-profile-menu-btn"
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700/80 border border-slate-700 px-3 py-1.5 rounded-lg transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold overflow-hidden">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    user.name.charAt(0)
                  )}
                </div>
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-bold text-white leading-tight">{user.name}</div>
                  <div className="text-[10px] text-indigo-300">
                    {user.role === 'super_admin' ? 'Super Admin' : user.role === 'teacher' ? 'مدرس المنصة' : 'طالب'}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {showUserMenu && (
                <div className="absolute left-0 mt-2 w-56 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 z-50">
                  <div className="px-3 py-2 border-b border-slate-800 text-xs">
                    <div className="font-bold text-white">{user.name}</div>
                    <div className="text-slate-400 font-mono text-[11px] truncate">{user.email}</div>
                    {user.phone && <div className="text-slate-500 text-[10px] mt-0.5">{user.phone}</div>}
                  </div>

                  <div className="py-1">
                    {user.role === 'super_admin' && (
                      <button
                        onClick={() => {
                          onSelectTab('admin_overview');
                          setShowUserMenu(false);
                        }}
                        className="w-full text-right px-3 py-1.5 text-xs text-amber-300 hover:bg-slate-800 rounded-md flex items-center gap-2"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        <span>لوحة Super Admin</span>
                      </button>
                    )}
                    {user.role === 'teacher' && (
                      <button
                        onClick={() => {
                          onSelectTab('teacher_courses');
                          setShowUserMenu(false);
                        }}
                        className="w-full text-right px-3 py-1.5 text-xs text-indigo-300 hover:bg-slate-800 rounded-md flex items-center gap-2"
                      >
                        <GraduationCap className="w-4 h-4" />
                        <span>لوحة تحكم المدرس</span>
                      </button>
                    )}
                    {user.role === 'student' && (
                      <button
                        onClick={() => {
                          onSelectTab('student_grades');
                          setShowUserMenu(false);
                        }}
                        className="w-full text-right px-3 py-1.5 text-xs text-emerald-300 hover:bg-slate-800 rounded-md flex items-center gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>سجل درجاتي وشهادتي</span>
                      </button>
                    )}
                  </div>

                  <div className="pt-1 border-t border-slate-800">
                    <button
                      id="logout-btn"
                      onClick={() => {
                        logout();
                        setShowUserMenu(false);
                      }}
                      className="w-full text-right px-3 py-1.5 text-xs text-rose-400 hover:bg-rose-950/50 rounded-md flex items-center gap-2 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>تسجيل الخروج</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              id="open-auth-btn"
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-1.5 rounded-lg text-xs font-bold shadow-md shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>تسجيل الدخول / إنشاء حساب</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
