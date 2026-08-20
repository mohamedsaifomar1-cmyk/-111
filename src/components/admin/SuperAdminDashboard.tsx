import React, { useState, useEffect } from 'react';
import { useAuth } from '../../lib/auth-context';
import { api } from '../../lib/api';
import { Tenant } from '../../types';
import {
  ShieldAlert,
  Layers,
  Users,
  BookOpen,
  Database,
  Download,
  Upload,
  Plus,
  Trash2,
  Power,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Phone,
  UserCheck,
  Award,
  Key,
  RefreshCw,
} from 'lucide-react';

export const SuperAdminDashboard: React.FC = () => {
  const { switchTenant, settings } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'tenants' | 'backup' | 'settings'>('overview');
  const [isLoading, setIsLoading] = useState(true);

  // New Tenant Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTenant, setNewTenant] = useState({
    slug: '',
    name: '',
    teacherName: '',
    teacherEmail: '',
    teacherPhone: '',
    subject: 'الرياضيات',
    bio: '',
    password: 'teacher123_secure',
    themeColor: '#6366f1',
  });
  const [createLoading, setCreateLoading] = useState(false);
  const [createMsg, setCreateMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Admin Profile Settings State
  const [profileForm, setProfileForm] = useState({
    superAdminName: 'Omar Khaled Elnaqiti',
    superAdminTitle: 'Eng. Omar Khaled Elnaqiti',
    superAdminPhone: '01558521369',
    superAdminEmail: 'omar@eduplatform.com',
    platformName: 'EduPlatform',
    newPassword: '',
  });
  const [profileSaved, setProfileSaved] = useState(false);

  // Backup & Restore State
  const [restoreJson, setRestoreJson] = useState('');
  const [backupMsg, setBackupMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Delete Confirmation Modal State
  const [tenantToDelete, setTenantToDelete] = useState<{ id: string; name: string } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [actionNotice, setActionNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      const [statsRes, tenantsRes, profileRes] = await Promise.all([
        api.admin.getStats(),
        api.admin.getTenants(),
        api.admin.getProfile(),
      ]);

      if (statsRes.success) setStats(statsRes.stats);
      if (tenantsRes.success) setTenants(tenantsRes.tenants);
      if (profileRes.success && profileRes.settings) {
        setProfileForm({
          superAdminName: profileRes.settings.superAdminName || 'Omar Khaled Elnaqiti',
          superAdminTitle: profileRes.settings.superAdminTitle || 'Eng. Omar Khaled Elnaqiti',
          superAdminPhone: profileRes.settings.superAdminPhone || '01558521369',
          superAdminEmail: profileRes.settings.superAdminEmail || 'omar@eduplatform.com',
          platformName: profileRes.settings.platformName || 'EduPlatform',
          newPassword: '',
        });
      }
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleCreateTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateLoading(true);
    setCreateMsg(null);

    try {
      const res = await api.admin.createTenant(newTenant);
      if (res.success) {
        setActionNotice({ type: 'success', text: res.message || 'تم إنشاء منصة المدرس بنجاح!' });
        setTimeout(() => setActionNotice(null), 4000);
        setShowCreateModal(false);
        setNewTenant({
          slug: '',
          name: '',
          teacherName: '',
          teacherEmail: '',
          teacherPhone: '',
          subject: 'الفيزياء',
          bio: '',
          password: 'teacher123_secure',
          themeColor: '#6366f1',
        });
        await loadAdminData();
      }
    } catch (err: any) {
      setCreateMsg({ type: 'error', text: err.message || 'فشل إنشاء المنصة' });
    } finally {
      setCreateLoading(false);
    }
  };

  const handleToggleStatus = async (id: string) => {
    try {
      const res = await api.admin.toggleTenantStatus(id);
      if (res.success) {
        setActionNotice({
          type: 'success',
          text: res.tenant.status === 'active' ? 'تم تفعيل المنصة بنجاح' : 'تم إيقاف المنصة مؤقتاً',
        });
        setTimeout(() => setActionNotice(null), 3000);
      }
      await loadAdminData();
    } catch (err: any) {
      setActionNotice({ type: 'error', text: err.message || 'فشل تغيير حالة المنصة' });
      setTimeout(() => setActionNotice(null), 3000);
    }
  };

  const confirmDeleteTenant = async () => {
    if (!tenantToDelete) return;
    setDeleteLoading(true);
    try {
      const res = await api.admin.deleteTenant(tenantToDelete.id);
      if (res.success) {
        setActionNotice({ type: 'success', text: `تم حذف منصة "${tenantToDelete.name}" وكافة بياناتها نهائياً.` });
        setTimeout(() => setActionNotice(null), 4000);
        setTenantToDelete(null);
        await loadAdminData();
      } else {
        setActionNotice({ type: 'error', text: res.error || 'فشل حذف المنصة' });
        setTimeout(() => setActionNotice(null), 4000);
      }
    } catch (err: any) {
      setActionNotice({ type: 'error', text: err.message || 'حدث خطأ أثناء الحذف' });
      setTimeout(() => setActionNotice(null), 4000);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.admin.updateProfile(profileForm);
      if (res.success) {
        setProfileSaved(true);
        setTimeout(() => setProfileSaved(false), 3000);
      }
    } catch (err) {
      alert('فشل حفظ الإعدادات');
    }
  };

  const handleDownloadBackup = async () => {
    try {
      const data = await api.admin.exportBackup();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `eduplatform_backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('فشل تصدير النسخة الاحتياطية');
    }
  };

  const handleRestoreBackup = async () => {
    if (!restoreJson.trim()) {
      alert('يرجى لصق بيانات JSON للنسخة الاحتياطية.');
      return;
    }

    if (confirm('تنبيه: استرجاع النسخة الاحتياطية سيستبدل البيانات الحالية بالكامل. هل تريد المتابعة؟')) {
      try {
        const parsed = JSON.parse(restoreJson);
        const res = await api.admin.restoreBackup(parsed);
        if (res.success) {
          setBackupMsg({ type: 'success', text: 'تم استرجاع النسخة الاحتياطية بنجاح!' });
          setRestoreJson('');
          await loadAdminData();
        }
      } catch (err: any) {
        setBackupMsg({ type: 'error', text: err.message || 'بيانات النسخة الاحتياطية غير صالحة.' });
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Action Notification Alert */}
      {actionNotice && (
        <div
          className={`p-4 rounded-xl text-xs font-bold flex items-center justify-between shadow-lg transition-all animate-in fade-in ${
            actionNotice.type === 'success'
              ? 'bg-emerald-950/80 border border-emerald-500/50 text-emerald-300'
              : 'bg-rose-950/80 border border-rose-500/50 text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {actionNotice.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-400" />
            )}
            <span>{actionNotice.text}</span>
          </div>
          <button
            onClick={() => setActionNotice(null)}
            className="text-slate-400 hover:text-white px-2 py-0.5 rounded text-[11px]"
          >
            إغلاق
          </button>
        </div>
      )}

      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <span>لوحة التحكم الرئيسية (Super Admin)</span>
              <span className="text-xs bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-mono">
                System Lead: {profileForm.superAdminTitle}
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              إدارة كافة منصات المدرسين، عزل البيانات (Tenant Isolation)، قواعد البيانات، والنسخ الاحتياطي.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="create-new-tenant-btn"
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all hover:scale-105"
          >
            <Plus className="w-4 h-4" />
            <span>إنشاء منصة مدرس جديدة</span>
          </button>
          <button
            onClick={loadAdminData}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            title="تحديث البيانات"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Nav Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
            activeTab === 'overview'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>نظرة عامة وإحصائيات المنظومة</span>
        </button>
        <button
          onClick={() => setActiveTab('tenants')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
            activeTab === 'tenants'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>منصات المدرسين ({tenants.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('backup')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
            activeTab === 'backup'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>النسخ الاحتياطي وقواعد البيانات (Backup)</span>
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
            activeTab === 'settings'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>بيانات المهندس / Super Admin</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-in fade-in">
          {/* KPI Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-semibold">إجمالي منصات المدرسين</span>
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-white mt-2">{stats?.totalTenants || tenants.length}</div>
              <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
                <span>{stats?.activeTenants || 1} منصة نشطة حالياً</span>
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-semibold">إجمالي الطلاب المسجلين</span>
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-white mt-2">{stats?.totalStudents || 0}</div>
              <div className="text-[11px] text-indigo-300 mt-1">
                {stats?.totalActiveEnrollments || 0} باشتراك فعّال
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-semibold">الكورسات والمناهج</span>
                <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center">
                  <BookOpen className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-white mt-2">{stats?.totalCourses || 0}</div>
              <div className="text-[11px] text-slate-400 mt-1">
                {stats?.totalCodesRedeemed || 0} عملية تفعيل كود
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-semibold">تسليمات الامتحانات</span>
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                  <Award className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-white mt-2">{stats?.totalExamSubmissions || 0}</div>
              <div className="text-[11px] text-emerald-400 mt-1">
                بحفظ تلقائي (Live Autosave)
              </div>
            </div>
          </div>

          {/* Quick Platform Access Table */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-400" />
                <span>المنصات التعليمية المتاحة</span>
              </h3>
              <button
                onClick={() => setShowCreateModal(true)}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
              >
                + إضافة منصة مدرس
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs text-slate-300">
                <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">المنصة والمدرس</th>
                    <th className="px-4 py-3">الرابط المخصص (Subdomain)</th>
                    <th className="px-4 py-3">المادة</th>
                    <th className="px-4 py-3">الطلاب</th>
                    <th className="px-4 py-3">الكورسات</th>
                    <th className="px-4 py-3">الحالة</th>
                    <th className="px-4 py-3 text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {tenants.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-850/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-bold text-white">{t.name}</div>
                        <div className="text-slate-400 text-[11px]">{t.teacherName} ({t.teacherEmail})</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-indigo-300">
                        <button
                          onClick={() => switchTenant(t.slug)}
                          className="hover:underline flex items-center gap-1"
                        >
                          <span>{t.slug}.yourplatform.com</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <span className="bg-slate-800 px-2 py-0.5 rounded text-indigo-300 font-medium">
                          {t.subject}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-bold text-white">{t.stats?.totalStudents || 0}</td>
                      <td className="px-4 py-3">{t.stats?.totalCourses || 0}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            t.status === 'active'
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : 'bg-rose-950 text-rose-400 border border-rose-800'
                          }`}
                        >
                          {t.status === 'active' ? 'نشطة' : 'معطلة'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => switchTenant(t.slug)}
                            className="bg-indigo-600/30 hover:bg-indigo-600 text-indigo-300 hover:text-white px-2.5 py-1 rounded text-[11px] font-medium transition-colors"
                          >
                            دخول كزائر
                          </button>
                          <button
                            onClick={() => handleToggleStatus(t.id)}
                            className="p-1 rounded text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors"
                            title="تبديل الحالة"
                          >
                            <Power className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setTenantToDelete({ id: t.id, name: t.name })}
                            className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                            title="حذف المنصة"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Tenants Manager */}
      {activeTab === 'tenants' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">إدارة منصات المدرسين</h3>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold"
            >
              <Plus className="w-4 h-4" />
              <span>إنشاء منصة مدرس جديدة</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tenants.map((t) => (
              <div
                key={t.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h4 className="font-bold text-white text-sm">{t.name}</h4>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        t.status === 'active' ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'
                      }`}
                    >
                      {t.status === 'active' ? 'نشطة' : 'متوقفة'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mb-3 line-clamp-2">{t.bio || `منصة ${t.teacherName}`}</p>

                  <div className="space-y-1.5 text-xs text-slate-300 border-t border-slate-800/80 pt-3 mb-4">
                    <div className="flex justify-between">
                      <span className="text-slate-500">المدرس:</span>
                      <span className="font-medium text-slate-200">{t.teacherName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">الرابط:</span>
                      <span className="font-mono text-indigo-300">{t.slug}.yourplatform.com</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">البريد:</span>
                      <span className="font-mono text-slate-300 text-[11px]">{t.teacherEmail}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">الهاتف:</span>
                      <span className="font-mono text-slate-300">{t.teacherPhone || '01012345678'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-800">
                  <button
                    onClick={() => switchTenant(t.slug)}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-1.5 rounded-lg transition-colors text-center"
                  >
                    الانتقال للمنصة
                  </button>
                  <button
                    onClick={() => handleToggleStatus(t.id)}
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-amber-400 transition-colors"
                    title="تغيير الحالة"
                  >
                    <Power className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setTenantToDelete({ id: t.id, name: t.name })}
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-rose-400 transition-colors"
                    title="حذف"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Backup & Restore */}
      {activeTab === 'backup' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 animate-in fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Database className="w-5 h-5 text-indigo-400" />
                <span>إدارة النسخ الاحتياطي (Database Backup & Disaster Recovery)</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                تصدير واسترجاع نسخة كاملة من المنصات، الطلاب، سجلات الدرجات، والمناهج بدون فقدان أي بيانات.
              </p>
            </div>
            <button
              onClick={handleDownloadBackup}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>تحميل نسخة احتياطية فورية (JSON)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-800">
            {/* Backup info */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs space-y-3">
              <h4 className="font-bold text-slate-200">معلومات قاعدة البيانات:</h4>
              <ul className="space-y-2 text-slate-400">
                <li className="flex justify-between">
                  <span>نوع التخزين:</span>
                  <span className="font-mono text-emerald-400">Persistent ACID Encrypted DB</span>
                </li>
                <li className="flex justify-between">
                  <span>إصدار الـ Schema:</span>
                  <span className="font-mono text-indigo-300">v1.0 (Auto-migrated)</span>
                </li>
                <li className="flex justify-between">
                  <span>سياسة الحفظ التلقائي:</span>
                  <span className="text-emerald-300">Real-time Atomic File Sync</span>
                </li>
                <li className="flex justify-between">
                  <span>حماية البيانات:</span>
                  <span className="text-slate-200">البيانات والدرجات لا تحذف أبداً بعد انتهاء الاشتراك</span>
                </li>
              </ul>
            </div>

            {/* Restore box */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs space-y-3">
              <h4 className="font-bold text-slate-200">استرجاع نسخة احتياطية (Restore):</h4>
              <textarea
                value={restoreJson}
                onChange={(e) => setRestoreJson(e.target.value)}
                placeholder="الصق محتوى ملف JSON هنا لاسترجاعه..."
                rows={4}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-[11px] font-mono text-slate-300 outline-none focus:border-indigo-500"
              />
              {backupMsg && (
                <div
                  className={`p-2 rounded text-[11px] flex items-center gap-1.5 ${
                    backupMsg.type === 'success' ? 'bg-emerald-950 text-emerald-300' : 'bg-rose-950 text-rose-300'
                  }`}
                >
                  {backupMsg.type === 'success' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                  <span>{backupMsg.text}</span>
                </div>
              )}
              <button
                onClick={handleRestoreBackup}
                disabled={!restoreJson.trim()}
                className="w-full bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white font-bold py-2 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>تنفيذ الاسترجاع الآن</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Super Admin Profile Settings */}
      {activeTab === 'settings' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 animate-in fade-in max-w-2xl">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" />
              <span>بيانات المهندس والمسؤول العام (Super Admin Profile)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              يتم عرض هذه البيانات في تذييل المنصة (Footer) وإشعارات النظام الرسمية.
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">الاسم بالكامل:</label>
                <input
                  type="text"
                  value={profileForm.superAdminName}
                  onChange={(e) => setProfileForm({ ...profileForm, superAdminName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">اللقب المهني:</label>
                <input
                  type="text"
                  value={profileForm.superAdminTitle}
                  onChange={(e) => setProfileForm({ ...profileForm, superAdminTitle: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-indigo-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">رقم الهاتف / واتساب:</label>
                <input
                  type="text"
                  value={profileForm.superAdminPhone}
                  onChange={(e) => setProfileForm({ ...profileForm, superAdminPhone: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-indigo-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">البريد الإلكتروني:</label>
                <input
                  type="email"
                  value={profileForm.superAdminEmail}
                  onChange={(e) => setProfileForm({ ...profileForm, superAdminEmail: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-indigo-500 font-mono"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">اسم المنظومة السحابية:</label>
              <input
                type="text"
                value={profileForm.platformName}
                onChange={(e) => setProfileForm({ ...profileForm, platformName: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-indigo-500"
                required
              />
            </div>

            {profileSaved && (
              <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>تم حفظ وتحديث بيانات المهندس Omar Khaled Elnaqiti بنجاح!</span>
              </div>
            )}

            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-lg shadow-indigo-600/30 transition-all"
            >
              حفظ التعديلات
            </button>
          </form>
        </div>
      )}

      {/* Modal: Create New Teacher Platform */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden text-slate-100">
            <div className="bg-gradient-to-r from-indigo-900 to-slate-900 px-6 py-4 border-b border-slate-700 flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-400" />
                <span>إنشاء منصة مدرس جديدة (Tenant)</span>
              </h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTenant} className="p-6 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">اسم المنصة:</label>
                  <input
                    type="text"
                    value={newTenant.name}
                    onChange={(e) => setNewTenant({ ...newTenant, name: e.target.value })}
                    placeholder="مثال: منصة مستر أحمد"
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">الرابط المختصر (Slug):</label>
                  <div className="flex items-center">
                    <input
                      type="text"
                      value={newTenant.slug}
                      onChange={(e) => setNewTenant({ ...newTenant, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, '') })}
                      placeholder="ahmed"
                      required
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-indigo-300 font-mono outline-none focus:border-indigo-500"
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {newTenant.slug || 'slug'}.yourplatform.com
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">اسم المدرس:</label>
                  <input
                    type="text"
                    value={newTenant.teacherName}
                    onChange={(e) => setNewTenant({ ...newTenant, teacherName: e.target.value })}
                    placeholder="أحمد محمد"
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">المادة التعليمية:</label>
                  <input
                    type="text"
                    value={newTenant.subject}
                    onChange={(e) => setNewTenant({ ...newTenant, subject: e.target.value })}
                    placeholder="الرياضيات"
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">البريد الإلكتروني للمدرس:</label>
                  <input
                    type="email"
                    value={newTenant.teacherEmail}
                    onChange={(e) => setNewTenant({ ...newTenant, teacherEmail: e.target.value })}
                    placeholder="mr.ahmed@eduplatform.com"
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">كلمة مرور حساب المدرس:</label>
                  <input
                    type="password"
                    value={newTenant.password}
                    onChange={(e) => setNewTenant({ ...newTenant, password: e.target.value })}
                    required
                    minLength={6}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">رقم هاتف المدرس / السنتر:</label>
                <input
                  type="text"
                  value={newTenant.teacherPhone}
                  onChange={(e) => setNewTenant({ ...newTenant, teacherPhone: e.target.value })}
                  placeholder="01012345678"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                />
              </div>

              {createMsg && (
                <div
                  className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                    createMsg.type === 'success' ? 'bg-emerald-950 text-emerald-300' : 'bg-rose-950 text-rose-300'
                  }`}
                >
                  {createMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  <span>{createMsg.text}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:bg-slate-800"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold px-5 py-2 rounded-xl text-xs shadow-lg shadow-indigo-600/30"
                >
                  {createLoading ? 'جاري الإنشاء...' : 'إنشاء المنصة الآن'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {tenantToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-500/30 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 flex items-center justify-center">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">تأكيد حذف المنصة نهائياً</h3>
                <p className="text-xs text-rose-300">إجراء لا يمكن التراجع عنه</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
              هل أنت متأكد من رغبتك في حذف منصة <strong className="text-white">"{tenantToDelete.name}"</strong>؟
              <br />
              <span className="text-rose-400 text-[11px] block mt-1">
                سيتم حذف كافة الكورسات، الامتحانات، الواجبات، حساب المدرس والطلبة المرتبطين بهذه المنصة فوراً.
              </span>
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setTenantToDelete(null)}
                disabled={deleteLoading}
                className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:bg-slate-800 transition-colors"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={confirmDeleteTenant}
                disabled={deleteLoading}
                className="bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold px-5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-lg shadow-rose-600/30 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{deleteLoading ? 'جاري الحذف...' : 'نعم، حذف المنصة الآن'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
