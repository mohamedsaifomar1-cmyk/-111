import React, { useState, useEffect } from 'react';
import { useAuth } from '../../lib/auth-context';
import { api } from '../../lib/api';
import { Tenant, TestimonialItem, FaqItem } from '../../types';
import {
  Palette,
  Layout,
  Image as ImageIcon,
  User,
  Sparkles,
  Save,
  CheckCircle2,
  AlertCircle,
  Eye,
  Plus,
  Trash2,
  Upload,
  Globe,
  Phone,
  MessageCircle,
  HelpCircle,
  Star,
  Layers,
  Sliders,
  RefreshCw,
} from 'lucide-react';

interface PlatformCustomizerProps {
  onPreviewLive?: () => void;
}

export const PlatformCustomizer: React.FC<PlatformCustomizerProps> = ({ onPreviewLive }) => {
  const { tenant, refreshUser } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState<'basic' | 'branding' | 'hero' | 'colors' | 'about' | 'social' | 'testimonials' | 'faqs'>('basic');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Form State initialized with tenant data
  const [formData, setFormData] = useState<Partial<Tenant>>({
    name: tenant?.name || '',
    teacherName: tenant?.teacherName || '',
    teacherTitle: tenant?.teacherTitle || 'كبير معلمي الرياضيات للثانوية العامة',
    subject: tenant?.subject || 'الرياضيات',
    bio: tenant?.bio || '',
    teacherMessage: tenant?.teacherMessage || '',
    experienceYears: tenant?.experienceYears || 15,
    specialization: tenant?.specialization || 'التفاضل والتكامل والجبر والهندسة الفراغية',
    teacherPhone: tenant?.teacherPhone || '01012345678',
    teacherEmail: tenant?.teacherEmail || 'teacher@eduplatform.com',
    customDomain: tenant?.customDomain || '',

    // Media
    logoUrl: tenant?.logoUrl || '',
    avatarUrl: tenant?.avatarUrl || '',
    coverPhotoUrl: tenant?.coverPhotoUrl || '',
    bannerUrl: tenant?.bannerUrl || '',
    heroImageUrl: tenant?.heroImageUrl || '',

    // Colors
    themeColor: tenant?.themeColor || '#6366f1',
    primaryColor: tenant?.primaryColor || '#6366f1',
    secondaryColor: tenant?.secondaryColor || '#8b5cf6',
    accentColor: tenant?.accentColor || '#f59e0b',
    textColor: tenant?.textColor || '#f8fafc',
    backgroundColor: tenant?.backgroundColor || '#020617',

    // Hero
    heroTitle: tenant?.heroTitle || '',
    heroSubtitle: tenant?.heroSubtitle || '',
    heroBadgeText: tenant?.heroBadgeText || 'المنظومة التعليمية الرقمية المعتمدة لعام 2026',
    heroButtonText: tenant?.heroButtonText || 'تفعيل كود الاشتراك (Redeem Code)',
    enable3DHero: tenant?.enable3DHero ?? true,
    hero3DStyle: tenant?.hero3DStyle || 'geometry3d',

    // About & Stats
    aboutTitle: tenant?.aboutTitle || '',
    aboutDescription: tenant?.aboutDescription || '',
    customStats: tenant?.customStats || {
      studentsCount: '+5,000',
      lecturesCount: '+150',
      coursesCount: '+12',
      experienceYears: '15+ سنة',
    },

    // Social & Contact
    contactInfo: tenant?.contactInfo || {
      phone: tenant?.teacherPhone || '01012345678',
      whatsapp: '01012345678',
      facebook: '',
      instagram: '',
      youtube: '',
      telegram: '',
      email: tenant?.teacherEmail || '',
      address: 'القاهرة - مصر',
    },

    testimonials: tenant?.testimonials || [],
    faqItems: tenant?.faqItems || [],
  });

  useEffect(() => {
    if (tenant) {
      setFormData((prev) => ({
        ...prev,
        ...tenant,
        customStats: tenant.customStats || prev.customStats,
        contactInfo: tenant.contactInfo || prev.contactInfo,
        testimonials: tenant.testimonials || prev.testimonials,
        faqItems: tenant.faqItems || prev.faqItems,
      }));
    }
  }, [tenant]);

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleNestedChange = (parent: 'customStats' | 'contactInfo', field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [parent]: {
        ...(prev[parent] as any),
        [field]: value,
      },
    }));
  };

  // Image Upload Handler (Real client-side file reading + server media library sync)
  const handleFileUpload = async (field: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      handleChange(field, dataUrl);
      try {
        await api.teacher.uploadMedia({
          name: file.name,
          url: dataUrl,
          fileType: 'image',
          sizeBytes: file.size,
        });
      } catch (err) {
        console.error('Failed to sync uploaded file to media library:', err);
      }
    };
    reader.readAsDataURL(file);
  };

  // Save changes to backend
  const handleSave = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    setSaveError(null);
    try {
      await api.teacher.updatePlatform(formData);
      await refreshUser();
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err: any) {
      setSaveError(err.message || 'فشل حفظ الإعدادات، يرجى المحاولة مرة أخرى.');
    } finally {
      setIsSaving(false);
    }
  };

  // Testimonial helpers
  const addTestimonial = () => {
    const newTestimonial: TestimonialItem = {
      id: `t_${Date.now()}`,
      studentName: 'اسم الطالب المتفوق',
      grade: 'الصف الثالث الثانوي',
      score: 'درجة نهائية',
      text: 'اكتب رأي الطالب هنا...',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
    };
    handleChange('testimonials', [...(formData.testimonials || []), newTestimonial]);
  };

  const removeTestimonial = (id: string) => {
    handleChange(
      'testimonials',
      (formData.testimonials || []).filter((t) => t.id !== id)
    );
  };

  const updateTestimonial = (id: string, field: keyof TestimonialItem, val: string) => {
    handleChange(
      'testimonials',
      (formData.testimonials || []).map((t) => (t.id === id ? { ...t, [field]: val } : t))
    );
  };

  // FAQ helpers
  const addFaq = () => {
    const newFaq: FaqItem = {
      id: `faq_${Date.now()}`,
      question: 'السؤال الشائع الجديد...',
      answer: 'الإجابة التوضيحية للطالب...',
    };
    handleChange('faqItems', [...(formData.faqItems || []), newFaq]);
  };

  const removeFaq = (id: string) => {
    handleChange(
      'faqItems',
      (formData.faqItems || []).filter((f) => f.id !== id)
    );
  };

  const updateFaq = (id: string, field: keyof FaqItem, val: string) => {
    handleChange(
      'faqItems',
      (formData.faqItems || []).map((f) => (f.id === id ? { ...f, [field]: val } : f))
    );
  };

  const colorPresets = [
    { label: 'نيلي ملكي (Indigo)', primary: '#6366f1', secondary: '#8b5cf6' },
    { label: 'أزرق محيطي (Ocean)', primary: '#2563eb', secondary: '#06b6d4' },
    { label: 'زمردي فاخر (Emerald)', primary: '#10b981', secondary: '#059669' },
    { label: 'عنبري دافئ (Amber)', primary: '#f59e0b', secondary: '#d97706' },
    { label: 'بنفسجي داكن (Purple)', primary: '#9333ea', secondary: '#c026d3' },
    { label: 'ياقوتي أحمر (Crimson)', primary: '#e11d48', secondary: '#be123c' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header & Save / Preview Action Bar */}
      <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
            <Sliders className="w-3.5 h-3.5" />
            <span>أداة تخصيص المنصة والموقع الإلكتروني (Platform Customizer)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1">تخصيص الهوية البصرية والموقع العام</h2>
          <p className="text-xs text-slate-400">
            تحكم كامل في الألوان، الصور، بنية الصفحة الرئيسية، رسالة الأستاذ، الأسئلة الشائعة ولوحة الشرف.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={onPreviewLive}
            className="flex-1 sm:flex-none bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <Eye className="w-4 h-4 text-indigo-400" />
            <span>معاينة الموقع العام</span>
          </button>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs px-6 py-2.5 rounded-xl shadow-lg shadow-emerald-600/30 transition-all hover:scale-105 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{isSaving ? 'جارٍ الحفظ...' : 'حفظ التعديلات'}</span>
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 p-4 rounded-xl text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>تم حفظ جميع التعديلات والتخصيصات بنجاح وتحديث الموقع المباشر!</span>
        </div>
      )}

      {saveError && (
        <div className="bg-rose-950/60 border border-rose-500/40 text-rose-300 p-4 rounded-xl text-xs flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {/* Sub Tabs Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto bg-slate-900/60 p-1.5 rounded-2xl border border-slate-800">
        <button
          onClick={() => setActiveSubTab('basic')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'basic' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>البيانات الأساسية</span>
        </button>

        <button
          onClick={() => setActiveSubTab('branding')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'branding' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>الصور واللوجو</span>
        </button>

        <button
          onClick={() => setActiveSubTab('colors')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'colors' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          <span>الألوان والسمة</span>
        </button>

        <button
          onClick={() => setActiveSubTab('hero')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'hero' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>واجهة الهيرو و3D</span>
        </button>

        <button
          onClick={() => setActiveSubTab('about')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'about' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Layout className="w-3.5 h-3.5" />
          <span>عن الأستاذ والإحصائيات</span>
        </button>

        <button
          onClick={() => setActiveSubTab('social')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'social' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Phone className="w-3.5 h-3.5" />
          <span>التواصل والواتساب</span>
        </button>

        <button
          onClick={() => setActiveSubTab('testimonials')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'testimonials' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Star className="w-3.5 h-3.5" />
          <span>لوحة الشرف والآراء</span>
        </button>

        <button
          onClick={() => setActiveSubTab('faqs')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'faqs' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>الأسئلة الشائعة</span>
        </button>
      </div>

      {/* TAB CONTENT PANELS */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
        {/* 1. BASIC INFO */}
        {activeSubTab === 'basic' && (
          <div className="space-y-5 animate-in fade-in">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">
              البيانات الشخصية والتعريفية للأستاذ
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">اسم المنصة التعليمية</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  placeholder="مثال: منصة مستر أحمد التعليمية"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">اسم المدرس ثلاثي</label>
                <input
                  type="text"
                  value={formData.teacherName || ''}
                  onChange={(e) => handleChange('teacherName', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  placeholder="مثال: أحمد محمد علي"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">اللقب والوصف الوظيفي</label>
                <input
                  type="text"
                  value={formData.teacherTitle || ''}
                  onChange={(e) => handleChange('teacherTitle', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  placeholder="مثال: كبير معلمي الرياضيات للثانوية العامة"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">المادة التخصصية</label>
                <input
                  type="text"
                  value={formData.subject || ''}
                  onChange={(e) => handleChange('subject', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  placeholder="مثال: الرياضيات"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">سنوات الخبرة</label>
                <input
                  type="number"
                  value={formData.experienceYears || 15}
                  onChange={(e) => handleChange('experienceYears', Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">التخصص التفصيلي والمراحل</label>
                <input
                  type="text"
                  value={formData.specialization || ''}
                  onChange={(e) => handleChange('specialization', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  placeholder="مثال: منهج الثانوية العامة واللغات"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">النبذة التعريفية (Bio)</label>
              <textarea
                rows={3}
                value={formData.bio || ''}
                onChange={(e) => handleChange('bio', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                placeholder="نبذة شاملة عن مسيرتك التعليمية وخبرتك..."
              />
            </div>
          </div>
        )}

        {/* 2. PHOTOS & MEDIA */}
        {activeSubTab === 'branding' && (
          <div className="space-y-6 animate-in fade-in">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">
              إدارة الصور، اللوجو، وغلاف المنصة
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Profile Photo */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white">صورة الأستاذ الشخصية (Avatar)</label>
                  <span className="text-[10px] text-slate-400 font-mono">1:1 Square</span>
                </div>

                <div className="flex items-center gap-4">
                  <img
                    src={formData.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'}
                    alt="Teacher"
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-indigo-500"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={formData.avatarUrl || ''}
                      onChange={(e) => handleChange('avatarUrl', e.target.value)}
                      placeholder="رابط الصورة أو ارفع ملف..."
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                    <label className="inline-flex items-center gap-1.5 bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/30 border border-indigo-500/30 px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>رفع صورة من الجهاز</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload('avatarUrl', e)} />
                    </label>
                  </div>
                </div>
              </div>

              {/* Logo */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white">لوجو المنصة (Logo)</label>
                  <span className="text-[10px] text-slate-400 font-mono">PNG / SVG</span>
                </div>

                <div className="flex items-center gap-4">
                  <img
                    src={formData.logoUrl || 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=120&auto=format&fit=crop&q=80'}
                    alt="Logo"
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-700 bg-slate-900 p-1"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={formData.logoUrl || ''}
                      onChange={(e) => handleChange('logoUrl', e.target.value)}
                      placeholder="رابط اللوجو أو ارفع ملف..."
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                    <label className="inline-flex items-center gap-1.5 bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/30 border border-indigo-500/30 px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>رفع لوجو من الجهاز</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload('logoUrl', e)} />
                    </label>
                  </div>
                </div>
              </div>

              {/* Hero / Cover Banner */}
              <div className="sm:col-span-2 bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white">صورة وخلفية واجهة الهيرو (Hero Banner)</label>
                  <span className="text-[10px] text-slate-400 font-mono">16:9 Landscape</span>
                </div>

                <div className="space-y-3">
                  <div className="h-32 w-full rounded-xl overflow-hidden bg-slate-900 relative">
                    <img
                      src={
                        formData.heroImageUrl ||
                        formData.bannerUrl ||
                        'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1000&auto=format&fit=crop&q=80'
                      }
                      alt="Banner"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      value={formData.heroImageUrl || ''}
                      onChange={(e) => handleChange('heroImageUrl', e.target.value)}
                      placeholder="رابط الصورة أو ارفع ملف..."
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                    <label className="inline-flex items-center gap-1.5 bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/30 border border-indigo-500/30 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>رفع صورة</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload('heroImageUrl', e)} />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. COLORS & PALETTE */}
        {activeSubTab === 'colors' && (
          <div className="space-y-6 animate-in fade-in">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">
              تخصيص لوحة الألوان والسمة البصرية
            </h3>

            {/* Presets */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">نماذج ألوان جاهزة ومصممة بعناية:</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {colorPresets.map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => {
                      handleChange('themeColor', preset.primary);
                      handleChange('primaryColor', preset.primary);
                      handleChange('secondaryColor', preset.secondary);
                    }}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500/50 flex items-center justify-between text-right transition-all group"
                  >
                    <span className="text-xs font-semibold text-slate-200">{preset.label}</span>
                    <div className="flex items-center gap-1">
                      <span className="w-4 h-4 rounded-full" style={{ backgroundColor: preset.primary }} />
                      <span className="w-4 h-4 rounded-full" style={{ backgroundColor: preset.secondary }} />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Color Pickers */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <label className="text-xs font-bold text-white block">اللون الأساسي (Primary Color)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={formData.themeColor || '#6366f1'}
                    onChange={(e) => {
                      handleChange('themeColor', e.target.value);
                      handleChange('primaryColor', e.target.value);
                    }}
                    className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0"
                  />
                  <input
                    type="text"
                    value={formData.themeColor || '#6366f1'}
                    onChange={(e) => {
                      handleChange('themeColor', e.target.value);
                      handleChange('primaryColor', e.target.value);
                    }}
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <label className="text-xs font-bold text-white block">اللون الثانوي (Secondary)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={formData.secondaryColor || '#8b5cf6'}
                    onChange={(e) => handleChange('secondaryColor', e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0"
                  />
                  <input
                    type="text"
                    value={formData.secondaryColor || '#8b5cf6'}
                    onChange={(e) => handleChange('secondaryColor', e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <label className="text-xs font-bold text-white block">لون التمييز (Accent Amber)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={formData.accentColor || '#f59e0b'}
                    onChange={(e) => handleChange('accentColor', e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0"
                  />
                  <input
                    type="text"
                    value={formData.accentColor || '#f59e0b'}
                    onChange={(e) => handleChange('accentColor', e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1 text-xs text-white font-mono"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. HERO & 3D CANVAS */}
        {activeSubTab === 'hero' && (
          <div className="space-y-5 animate-in fade-in">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">
              تخصيص واجهة الهيرو والرسوم ثلاثية الأبعاد
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-300 mb-1.5">عنوان الهيرو الرئيسي</label>
                <input
                  type="text"
                  value={formData.heroTitle || ''}
                  onChange={(e) => handleChange('heroTitle', e.target.value)}
                  placeholder="مثال: منصة مستر أحمد التعليمية للثانوية العامة"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-300 mb-1.5">الوصف الفرعي للهيرو</label>
                <textarea
                  rows={2}
                  value={formData.heroSubtitle || ''}
                  onChange={(e) => handleChange('heroSubtitle', e.target.value)}
                  placeholder="الوصف الترويجي الجذاب الذي يظهر في مقدمة الموقع..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">شارة الهيرو العلوية (Badge)</label>
                <input
                  type="text"
                  value={formData.heroBadgeText || ''}
                  onChange={(e) => handleChange('heroBadgeText', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">نص زر الاشتراك الرئيسي</label>
                <input
                  type="text"
                  value={formData.heroButtonText || ''}
                  onChange={(e) => handleChange('heroButtonText', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white"
                />
              </div>
            </div>

            {/* 3D Hero Options */}
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white">الرسوم ثلاثية الأبعاد التفاعلية (3D Hero Canvas)</h4>
                  <p className="text-[11px] text-slate-400">تفعيل مجسمات رياضية وهندسية تفاعلية تدور مع حركة الماوس</p>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.enable3DHero}
                    onChange={(e) => handleChange('enable3DHero', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>

              {formData.enable3DHero && (
                <div className="grid grid-cols-3 gap-3 pt-2">
                  <button
                    onClick={() => handleChange('hero3DStyle', 'geometry3d')}
                    className={`p-3 rounded-xl text-center border text-xs font-bold transition-all ${
                      formData.hero3DStyle === 'geometry3d'
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    مجسمات هندسية دائرية
                  </button>

                  <button
                    onClick={() => handleChange('hero3DStyle', 'particles')}
                    className={`p-3 rounded-xl text-center border text-xs font-bold transition-all ${
                      formData.hero3DStyle === 'particles'
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    كوكبة جسيمات رياضية
                  </button>

                  <button
                    onClick={() => handleChange('hero3DStyle', 'math_matrix')}
                    className={`p-3 rounded-xl text-center border text-xs font-bold transition-all ${
                      formData.hero3DStyle === 'math_matrix'
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    مصفوفة دوال تفاضلية
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 5. ABOUT & STATS */}
        {activeSubTab === 'about' && (
          <div className="space-y-5 animate-in fade-in">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">
              قسم "عن الأستاذ" والعدادات الإحصائية
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">رسالة الأستاذ لطلابه</label>
              <textarea
                rows={3}
                value={formData.teacherMessage || ''}
                onChange={(e) => handleChange('teacherMessage', e.target.value)}
                placeholder="اكتب رسالتك ونصائحك للطلاب وأولياء الأمور..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">إحصائية عدد الطلاب</label>
                <input
                  type="text"
                  value={formData.customStats?.studentsCount || '+5,000'}
                  onChange={(e) => handleNestedChange('customStats', 'studentsCount', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white text-center font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">إحصائية عدد المحاضرات</label>
                <input
                  type="text"
                  value={formData.customStats?.lecturesCount || '+150'}
                  onChange={(e) => handleNestedChange('customStats', 'lecturesCount', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white text-center font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">إحصائية عدد الكورسات</label>
                <input
                  type="text"
                  value={formData.customStats?.coursesCount || '+12'}
                  onChange={(e) => handleNestedChange('customStats', 'coursesCount', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white text-center font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">إحصائية سنوات الخبرة</label>
                <input
                  type="text"
                  value={formData.customStats?.experienceYears || '15+ سنة'}
                  onChange={(e) => handleNestedChange('customStats', 'experienceYears', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white text-center font-mono font-bold"
                />
              </div>
            </div>
          </div>
        )}

        {/* 6. SOCIAL & CONTACT */}
        {activeSubTab === 'social' && (
          <div className="space-y-5 animate-in fade-in">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">
              أرقام التواصل وروابط السوشيال ميديا والواتساب
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">رقم الواتساب (المحادثات المباشرة)</label>
                <input
                  type="text"
                  value={formData.contactInfo?.whatsapp || ''}
                  onChange={(e) => handleNestedChange('contactInfo', 'whatsapp', e.target.value)}
                  placeholder="مثال: 01012345678"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">رقم الهاتف للاتصال</label>
                <input
                  type="text"
                  value={formData.contactInfo?.phone || ''}
                  onChange={(e) => handleNestedChange('contactInfo', 'phone', e.target.value)}
                  placeholder="مثال: 01012345678"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">رابط قناة تليجرام</label>
                <input
                  type="text"
                  value={formData.contactInfo?.telegram || ''}
                  onChange={(e) => handleNestedChange('contactInfo', 'telegram', e.target.value)}
                  placeholder="https://t.me/your_channel"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">رابط صفحة فيسبوك</label>
                <input
                  type="text"
                  value={formData.contactInfo?.facebook || ''}
                  onChange={(e) => handleNestedChange('contactInfo', 'facebook', e.target.value)}
                  placeholder="https://facebook.com/your_page"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">رابط قناة يوتيوب</label>
                <input
                  type="text"
                  value={formData.contactInfo?.youtube || ''}
                  onChange={(e) => handleNestedChange('contactInfo', 'youtube', e.target.value)}
                  placeholder="https://youtube.com/@your_channel"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">العنوان أو المقر الرئيسي</label>
                <input
                  type="text"
                  value={formData.contactInfo?.address || ''}
                  onChange={(e) => handleNestedChange('contactInfo', 'address', e.target.value)}
                  placeholder="مثال: القاهرة - مصر"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white"
                />
              </div>
            </div>
          </div>
        )}

        {/* 7. TESTIMONIALS */}
        {activeSubTab === 'testimonials' && (
          <div className="space-y-5 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">إدارة لوحة الشرف وآراء الطلاب المتفوقين</h3>
              <button
                onClick={addTestimonial}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة رأي طالب جديد</span>
              </button>
            </div>

            <div className="space-y-4">
              {(formData.testimonials || []).map((t) => (
                <div key={t.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-400">طالب متفوق</span>
                    <button
                      onClick={() => removeTestimonial(t.id)}
                      className="text-rose-400 hover:text-rose-300 text-xs flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={t.studentName}
                      onChange={(e) => updateTestimonial(t.id, 'studentName', e.target.value)}
                      placeholder="اسم الطالب"
                      className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={t.grade}
                      onChange={(e) => updateTestimonial(t.id, 'grade', e.target.value)}
                      placeholder="الصف الدراسي أو المركز"
                      className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={t.score || ''}
                      onChange={(e) => updateTestimonial(t.id, 'score', e.target.value)}
                      placeholder="الدرجة أو النتيجة"
                      className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                  </div>

                  <textarea
                    rows={2}
                    value={t.text}
                    onChange={(e) => updateTestimonial(t.id, 'text', e.target.value)}
                    placeholder="رأي الطالب وإشادته بطريقة الشرح..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 8. FAQS */}
        {activeSubTab === 'faqs' && (
          <div className="space-y-5 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">إدارة الأسئلة الشائعة (FAQ)</h3>
              <button
                onClick={addFaq}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة سؤال شائع جديد</span>
              </button>
            </div>

            <div className="space-y-4">
              {(formData.faqItems || []).map((faq) => (
                <div key={faq.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-400">سؤال وجواب</span>
                    <button
                      onClick={() => removeFaq(faq.id)}
                      className="text-rose-400 hover:text-rose-300 text-xs flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف</span>
                    </button>
                  </div>

                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) => updateFaq(faq.id, 'question', e.target.value)}
                    placeholder="نص السؤال..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-bold"
                  />

                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => updateFaq(faq.id, 'answer', e.target.value)}
                    placeholder="الإجابة التوضيحية..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
