import React, { useState, useEffect } from 'react';
import { useAuth } from '../../lib/auth-context';
import { api } from '../../lib/api';
import { Course, Announcement, Tenant } from '../../types';
import { Educational3DCanvas } from '../common/Educational3DCanvas';
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  KeyRound,
  Users,
  Award,
  Video,
  CheckCircle2,
  Phone,
  MessageCircle,
  Clock,
  ArrowLeft,
  Play,
  HelpCircle,
  ChevronDown,
  Star,
  ShieldCheck,
  Send,
  ExternalLink,
  Layers,
  FileText,
  Mail,
  MapPin,
  Calendar,
  Lock,
} from 'lucide-react';

interface PublicTeacherPlatformProps {
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onOpenRedeem: () => void;
  onSelectCourse?: (courseId: string) => void;
}

export const PublicTeacherPlatform: React.FC<PublicTeacherPlatformProps> = ({
  onOpenAuth,
  onOpenRedeem,
  onSelectCourse,
}) => {
  const { tenant, tenantSlug } = useAuth();
  const [activeTab, setActiveTab] = useState<'home' | 'courses' | 'about' | 'contact'>('home');
  const [courses, setCourses] = useState<Course[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq_1');
  const [enable3D, setEnable3D] = useState<boolean>(tenant?.enable3DHero ?? true);
  const [previewVideoModal, setPreviewVideoModal] = useState<{ title: string; url: string } | null>(null);

  // Dynamic Theme Colors
  const themeColor = tenant?.themeColor || tenant?.primaryColor || '#6366f1';
  const teacherName = tenant?.teacherName || 'أحمد محمد';
  const teacherTitle = tenant?.teacherTitle || 'كبير معلمي الرياضيات للثانوية العامة';
  const platformName = tenant?.name || 'منصة مستر أحمد التعليمية';

  useEffect(() => {
    loadPublicData();
  }, [tenantSlug]);

  const loadPublicData = async () => {
    try {
      const [coursesRes, annRes] = await Promise.all([
        api.student.getCourses(),
        api.student.getAnnouncements().catch(() => ({ announcements: [] })),
      ]);
      if (coursesRes.courses) setCourses(coursesRes.courses);
      if (annRes.announcements) setAnnouncements(annRes.announcements);
    } catch (e) {
      console.error('Failed to load public data:', e);
    }
  };

  const filteredCourses =
    selectedGrade === 'all'
      ? courses
      : courses.filter((c) => c.gradeLevel.includes(selectedGrade));

  const defaultFaqs = tenant?.faqItems && tenant.faqItems.length > 0 ? tenant.faqItems : [
    {
      id: 'faq_1',
      question: 'كيف يمكنني الاشتراك وتفعيل الكورسات على المنصة؟',
      answer: 'يمكنك الحصول على كود الاشتراك المطبوع من السنتر أو المدرس أو عبر الواتساب، ثم الضغط على زر "تفعيل كود الاشتراك" وكتابة الكود للدخول فوراً لجميع المحاضرات والامتحانات.',
    },
    {
      id: 'faq_2',
      question: 'هل يمكنني حضور المحاضرات وحل الامتحانات من الهاتف المحمول؟',
      answer: 'نعم! المنصة مصممة بأحدث التقنيات لتعمل بسلاسة تامة وسرعة فائقة على جميع الهواتف الذكية وأجهزة التابلت والكمبيوتر.',
    },
    {
      id: 'faq_3',
      question: 'ماذا يحدث إذا انقطع الاتصال بالإنترنت أثناء حل الامتحان؟',
      answer: 'المنصة مزودة بنظام حفظ تلقائي فوري (Autosave Engine)، حيث يتم حفظ كل إجابة تختارها فوراً، ويمكنك استكمال الامتحان في أي وقت دون فقدان أي إجابة.',
    },
    {
      id: 'faq_4',
      question: 'هل يتم الاحتفاظ بدرجاتي وواجباتي السابقة بعد انتهاء الاشتراك؟',
      answer: 'نعم بالتأكيد. سجل إنجازاتك ودرجات الامتحانات والواجبات والملاحظات محفوظة في حسابك بشكل دائم للأبد.',
    },
  ];

  const defaultTestimonials = tenant?.testimonials && tenant.testimonials.length > 0 ? tenant.testimonials : [
    {
      id: 't_1',
      studentName: 'محمود طارق',
      grade: 'المركز الأول على الإدارة (مجموع 98.5%)',
      score: 'درجة نهائية في الرياضيات',
      text: 'طريقة الشرح والحل بالخطوات النموذجية وبنك الأسئلة المتدرج ساعدوني جداً على فهم أدق تفاصيل مادة التفاضل والتكامل والجبر.',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80',
    },
    {
      id: 't_2',
      studentName: 'سارة علي خليل',
      grade: 'الصف الثالث الثانوي (علمي رياضة)',
      score: '99% في الامتحانات الشاملة',
      text: 'المنصة ممتازة وسريعة جداً، وميزة الامتحان الإلكتروني والمؤقت الزمني والتصحيح الفوري مع الشرح بتخليك تتعلم من أخطائك فوراً.',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80',
    },
    {
      id: 't_3',
      studentName: 'عمر ياسر مصطفى',
      grade: 'طالب هندسة القاهرة (دفعة 2025)',
      score: 'الدرجة النهائية',
      text: 'بفضل الله ثم متابعة مستر أحمد المستمرة والتزامه بأعلى معايير الشرح، استطعت تقفيل المادة ودخول كلية أحلامي.',
      avatarUrl: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=120&auto=format&fit=crop&q=80',
    },
  ];

  return (
    <div className="space-y-16 animate-in fade-in pb-12">
      {/* Inactive Platform Notice Banner */}
      {tenant?.status === 'inactive' && (
        <div className="max-w-7xl mx-auto px-4 pt-4">
          <div className="bg-amber-950/80 border-2 border-amber-600/80 rounded-2xl p-4 sm:p-5 flex items-center gap-4 text-amber-200 shadow-xl">
            <div className="w-10 h-10 rounded-xl bg-amber-600/30 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-amber-400" />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-sm font-bold text-amber-300">المنصة التعليمية موقوفة مؤقتاً من قِبل إدارة النظام</h4>
              <p className="text-xs text-amber-200/80">
                تم إيقاف تفعيل المنصة مؤقتاً ولا يمكن تسجيل حسابات جديدة أو تسجيل دخول الطلاب حالياً. يمكنك التواصل مع إدارة المنصة أو المعلم لإعادة التنشيط.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Sub-Bar */}
      <div className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-16 z-30 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between py-2.5">
          <div className="flex items-center gap-2 overflow-x-auto">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'home'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              الرئيسية
            </button>
            <button
              onClick={() => setActiveTab('courses')}
              className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'courses'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              الكورسات والمناهج ({courses.length})
            </button>
            <button
              onClick={() => setActiveTab('about')}
              className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'about'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              عن الأستاذ والمنهج
            </button>
            <button
              onClick={() => setActiveTab('contact')}
              className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'contact'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              التواصل والدعم
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <button
              onClick={onOpenRedeem}
              className="bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-300 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>تفعيل كود</span>
            </button>
            <button
              onClick={() => onOpenAuth('login')}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg shadow-sm transition-all"
            >
              دخول الطالب
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
        {/* TAB 1: HOME PAGE */}
        {activeTab === 'home' && (
          <>
            {/* Announcements Ticker */}
            {announcements.length > 0 && (
              <div className="bg-gradient-to-r from-amber-500/10 via-slate-900 to-indigo-950/40 border border-amber-500/30 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-lg">
                <div className="flex items-center gap-3">
                  <span className="bg-amber-500 text-slate-950 font-black text-xs px-2.5 py-1 rounded-md shrink-0 animate-pulse">
                    {announcements[0].badge || 'تنبيه هام'}
                  </span>
                  <p className="text-xs sm:text-sm text-slate-200 font-medium">
                    <strong className="text-amber-300 ml-1">{announcements[0].title}:</strong>
                    {announcements[0].content}
                  </p>
                </div>
                <span className="text-[11px] text-slate-400 font-mono shrink-0 hidden md:inline">
                  {new Date(announcements[0].createdAt).toLocaleDateString('ar-EG')}
                </span>
              </div>
            )}

            {/* HERO SECTION */}
            <div className="relative rounded-3xl bg-gradient-to-b from-indigo-950/50 via-slate-900/90 to-slate-950 border border-indigo-900/30 p-8 sm:p-14 overflow-hidden shadow-2xl">
              {/* Background glows */}
              <div className="absolute -right-24 -top-24 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -left-24 -bottom-24 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
                {/* Text Content */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 px-3.5 py-1.5 rounded-full text-xs font-semibold text-indigo-300 shadow-sm">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                    <span>{tenant?.heroBadgeText || 'المنظومة التعليمية الرقمية المعتمدة لعام 2026'}</span>
                  </div>

                  <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.2]">
                    {tenant?.heroTitle || platformName}
                  </h1>

                  <p className="text-sm sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                    {tenant?.heroSubtitle ||
                      tenant?.bio ||
                      'أقوى منصة تفاعلية لشرح المنهج بأحدث أساليب الفهم والتطبيق، مع امتحانات تفاعلية فورية ومتابعة دقيقة لكل طالب.'}
                  </p>

                  <div className="flex flex-wrap items-center gap-3.5 pt-2">
                    <button
                      onClick={onOpenRedeem}
                      className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black px-7 py-3.5 rounded-xl text-sm shadow-xl shadow-amber-500/20 transition-all hover:scale-105 active:scale-95 flex items-center gap-2.5"
                    >
                      <KeyRound className="w-4 h-4" />
                      <span>{tenant?.heroButtonText || 'تفعيل كود الاشتراك (Redeem Code)'}</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('courses')}
                      className="bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-white font-bold px-6 py-3.5 rounded-xl text-sm transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
                    >
                      <BookOpen className="w-4 h-4 text-indigo-400" />
                      <span>استعراض الكورسات</span>
                    </button>
                  </div>
                </div>

                {/* 3D / Interactive Canvas or Teacher Media Card */}
                <div className="lg:col-span-5 relative">
                  <div className="relative rounded-2xl bg-slate-900/90 border border-indigo-500/20 p-2 overflow-hidden shadow-2xl group">
                    {enable3D ? (
                      <div className="h-80 sm:h-96 w-full rounded-xl overflow-hidden bg-slate-950/80 relative">
                        <Educational3DCanvas
                          primaryColor={themeColor}
                          styleType={tenant?.hero3DStyle || 'geometry3d'}
                          className="w-full h-full"
                        />
                      </div>
                    ) : (
                      <div className="h-80 sm:h-96 w-full rounded-xl overflow-hidden relative">
                        <img
                          src={
                            tenant?.heroImageUrl ||
                            tenant?.bannerUrl ||
                            'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1000&auto=format&fit=crop&q=80'
                          }
                          alt={platformName}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                      </div>
                    )}

                    {/* Teacher Float Badge */}
                    <div className="absolute bottom-4 right-4 left-4 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 p-3.5 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            tenant?.avatarUrl ||
                            'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80'
                          }
                          alt={teacherName}
                          className="w-11 h-11 rounded-full object-cover border-2 border-indigo-500"
                        />
                        <div>
                          <h4 className="text-sm font-bold text-white leading-snug">{teacherName}</h4>
                          <p className="text-[11px] text-indigo-300">{teacherTitle}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => setEnable3D(!enable3D)}
                        className="text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-md border border-slate-700 transition-colors"
                      >
                        {enable3D ? 'عرض الصورة' : 'عرض 3D'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* LIVE PLATFORM METRICS */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl text-center space-y-1">
                <div className="text-2xl sm:text-4xl font-black text-indigo-400 font-mono">
                  {tenant?.customStats?.studentsCount || '+5,000'}
                </div>
                <div className="text-xs text-slate-400 font-semibold">طالب مسجل ومتفوق</div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl text-center space-y-1">
                <div className="text-2xl sm:text-4xl font-black text-emerald-400 font-mono">
                  {tenant?.customStats?.lecturesCount || '+150'}
                </div>
                <div className="text-xs text-slate-400 font-semibold">محاضرة وفيديو عالي الدقة</div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl text-center space-y-1">
                <div className="text-2xl sm:text-4xl font-black text-amber-400 font-mono">
                  {tenant?.customStats?.coursesCount || `${courses.length}`}
                </div>
                <div className="text-xs text-slate-400 font-semibold">كورسات ومناهج دراسية متكاملة</div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl text-center space-y-1">
                <div className="text-2xl sm:text-4xl font-black text-purple-400 font-mono">
                  {tenant?.customStats?.experienceYears || `${tenant?.experienceYears || 15}+ سنة`}
                </div>
                <div className="text-xs text-slate-400 font-semibold">خبرة في إعداد أوائل الثانوية</div>
              </div>
            </div>

            {/* FEATURED COURSES SECTION */}
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-white">المناهج والكورسات الدراسية</h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    اختر المرحلة الدراسية وابدأ المشاهدة والحل فوراً
                  </p>
                </div>

                {/* Grade Filter Tabs */}
                <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800 self-start">
                  <button
                    onClick={() => setSelectedGrade('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      selectedGrade === 'all'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    الكل ({courses.length})
                  </button>
                  <button
                    onClick={() => setSelectedGrade('الثالث')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      selectedGrade === 'الثالث'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    3 ثانوى
                  </button>
                  <button
                    onClick={() => setSelectedGrade('الثاني')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      selectedGrade === 'الثاني'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    2 ثانوى
                  </button>
                  <button
                    onClick={() => setSelectedGrade('الأول')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      selectedGrade === 'الأول'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    1 ثانوى
                  </button>
                </div>
              </div>

              {/* Courses Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCourses.map((course) => (
                  <div
                    key={course.id}
                    className="bg-slate-900/90 border border-slate-800 hover:border-indigo-500/50 rounded-2xl overflow-hidden flex flex-col justify-between transition-all hover:-translate-y-1 shadow-lg hover:shadow-indigo-500/10 group"
                  >
                    <div>
                      {/* Thumbnail */}
                      <div className="relative h-48 w-full overflow-hidden bg-slate-950">
                        <img
                          src={
                            course.thumbnailUrl ||
                            'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600&auto=format&fit=crop&q=80'
                          }
                          alt={course.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] font-bold text-indigo-300 border border-slate-700">
                          {course.gradeLevel}
                        </div>
                      </div>

                      {/* Info */}
                      <div className="p-5 space-y-3">
                        <h3 className="text-lg font-bold text-white line-clamp-2 leading-snug group-hover:text-indigo-400 transition-colors">
                          {course.title}
                        </h3>
                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                          {course.description}
                        </p>

                        <div className="flex items-center gap-4 text-xs text-slate-400 pt-2 border-t border-slate-800">
                          <span className="flex items-center gap-1">
                            <Layers className="w-3.5 h-3.5 text-indigo-400" />
                            {course.sectionsCount || 2} وحدات
                          </span>
                          <span className="flex items-center gap-1">
                            <Video className="w-3.5 h-3.5 text-emerald-400" />
                            {course.lessonsCount || 8} محاضرات
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action */}
                    <div className="p-5 pt-0 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1">
                            <span className="text-[11px] text-slate-400">سعر المقرر (استرشادي):</span>
                          </div>
                          <div className="text-base font-black text-amber-400">
                            {course.price ? `${course.price} ج.م` : 'شامل كود الاشتراك'}
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            if (onSelectCourse) onSelectCourse(course.id);
                            else onOpenRedeem();
                          }}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-1.5 shrink-0"
                        >
                          <span>دخول وتفعيل الكورس</span>
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-[11px] text-indigo-300/90 bg-indigo-950/40 border border-indigo-800/40 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                        <KeyRound className="w-3 h-3 text-amber-400 shrink-0" />
                        <span>التفعيل المباشر يتم عبر كود الاشتراك المستلم من السنتر أو المدرس</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* SAMPLE FREE LECTURES PREVIEW */}
            <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-white">محاضرات ونماذج شرح مجانية</h2>
                  <p className="text-xs text-slate-400 mt-0.5">شاهد نماذج من شرح المستر وطريقة الحل المبسطة</p>
                </div>
                <button
                  onClick={() => setActiveTab('courses')}
                  className="text-xs text-indigo-400 hover:underline font-bold flex items-center gap-1"
                >
                  <span>عرض جميع المحاضرات</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex gap-4 items-center group hover:border-indigo-500/40 transition-all">
                  <div className="relative w-28 h-20 rounded-xl overflow-hidden bg-slate-900 shrink-0">
                    <img
                      src="https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=300&auto=format&fit=crop&q=80"
                      alt="Sample lecture"
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() =>
                        setPreviewVideoModal({
                          title: 'مقدمة في قواعد الاشتقاق وسلوك الدوال',
                          url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
                        })
                      }
                      className="absolute inset-0 bg-slate-950/50 flex items-center justify-center text-white group-hover:bg-indigo-600/70 transition-colors"
                    >
                      <Play className="w-6 h-6 fill-white" />
                    </button>
                  </div>
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold px-2 py-0.5 rounded">
                      معاينة مجانية
                    </span>
                    <h4 className="text-sm font-bold text-white truncate">مقدمة في قواعد الاشتقاق وسلوك الدوال</h4>
                    <p className="text-xs text-slate-400 line-clamp-1">شرح مفصل ومسائل تطبيقية مع ملف المذكرة</p>
                  </div>
                </div>

                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex gap-4 items-center group hover:border-indigo-500/40 transition-all">
                  <div className="relative w-28 h-20 rounded-xl overflow-hidden bg-slate-900 shrink-0">
                    <img
                      src="https://images.unsplash.com/photo-1509228468518-180dd4864904?w=300&auto=format&fit=crop&q=80"
                      alt="Sample lecture 2"
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() =>
                        setPreviewVideoModal({
                          title: 'حل نماذج الامتحانات الوزارية والتريكات',
                          url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
                        })
                      }
                      className="absolute inset-0 bg-slate-950/50 flex items-center justify-center text-white group-hover:bg-indigo-600/70 transition-colors"
                    >
                      <Play className="w-6 h-6 fill-white" />
                    </button>
                  </div>
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold px-2 py-0.5 rounded">
                      معاينة مجانية
                    </span>
                    <h4 className="text-sm font-bold text-white truncate">حل نماذج الامتحانات الوزارية والتريكات</h4>
                    <p className="text-xs text-slate-400 line-clamp-1">كيفية التفكير في أسئلة المستويات العليا</p>
                  </div>
                </div>
              </div>
            </div>

            {/* WHY LEARN WITH US - 4 PILLARS */}
            <div className="space-y-6">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-white">لماذا منصتنا هي اختيارك الأفضل للثانوية العامة؟</h2>
                <p className="text-xs sm:text-sm text-slate-400">
                  منظومة متكاملة تضمن لك أعلى الدرجات من خلال المتابعة اليومية والامتحانات الشاملة
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3 hover:border-indigo-500/30 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                    <Video className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-white">شرح تفاعلي وبجودة فائقة</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    فيديوهات مسجلة بأعلى معايير الصوت والصورة، مع إمكانية تسريع الفيديو وتتبع وقت المشاهدة.
                  </p>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3 hover:border-emerald-500/30 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <Clock className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-white">امتحانات بوقت وحفظ تلقائي</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    اختبر مستواك مع مؤقت زمني دقيق، ونظام حفظ الإجابات تلقائياً والتصحيح الفوري مع توضيح الحل.
                  </p>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3 hover:border-amber-500/30 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-white">تصحيح الواجبات والملاحظات</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    ارفع إجابات واجباتك وتلقَّ تصحيحاً تفصيلياً مع درجات وملاحظات الأستاذ مباشرة على حسابك.
                  </p>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3 hover:border-purple-500/30 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                    <Award className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-white">سجل إنجازات محفوظ للأبد</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    بياناتك ودرجاتك ومستواك لا تُحذف أبداً وتبقى محفوظة في سجلك الأكاديمي الدائم.
                  </p>
                </div>
              </div>
            </div>

            {/* TESTIMONIALS / HALL OF FAME */}
            <div className="space-y-6">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <div className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-bold bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span>لوحة شرف أوائل الطلاب</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white">ماذا يقول طلابنا المتفوقون؟</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {defaultTestimonials.map((test) => (
                  <div
                    key={test.id}
                    className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl space-y-4 relative flex flex-col justify-between"
                  >
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed italic">
                      "{test.text}"
                    </p>

                    <div className="flex items-center gap-3 pt-3 border-t border-slate-800">
                      <img
                        src={test.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                        alt={test.studentName}
                        className="w-10 h-10 rounded-full object-cover border border-indigo-500"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-white">{test.studentName}</h4>
                        <p className="text-[11px] text-indigo-300">{test.grade}</p>
                        {test.score && <span className="text-[10px] text-emerald-400 font-semibold">{test.score}</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* FAQ ACCORDION */}
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-white">الأسئلة الشائعة</h2>
                <p className="text-xs sm:text-sm text-slate-400">إليك إجابات لأكثر الأسئلة التي يطرحها الطلاب وأولياء الأمور</p>
              </div>

              <div className="space-y-3">
                {defaultFaqs.map((faq) => (
                  <div
                    key={faq.id}
                    className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden transition-colors"
                  >
                    <button
                      onClick={() => setOpenFaqId(openFaqId === faq.id ? null : faq.id)}
                      className="w-full p-4 sm:p-5 flex items-center justify-between text-right gap-4 hover:bg-slate-800/50 transition-colors"
                    >
                      <span className="text-sm sm:text-base font-bold text-white">{faq.question}</span>
                      <ChevronDown
                        className={`w-5 h-5 text-indigo-400 transition-transform ${
                          openFaqId === faq.id ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {openFaqId === faq.id && (
                      <div className="px-5 pb-5 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/80 pt-3 animate-in fade-in">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* TAB 2: COURSES CATALOG */}
        {activeTab === 'courses' && (
          <div className="space-y-8 animate-in fade-in">
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-white">دليل الكورسات والمناهج التعليمية</h2>
              <p className="text-sm text-slate-400">
                استعرض جميع الكورسات المتاحة، الوحدات الدراسية، المحاضرات، ونماذج الامتحانات
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between shadow-xl"
                >
                  <div>
                    <div className="h-48 w-full bg-slate-950 relative">
                      <img
                        src={
                          course.thumbnailUrl ||
                          'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600&auto=format&fit=crop&q=80'
                        }
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-md text-xs font-bold text-indigo-300">
                        {course.gradeLevel}
                      </div>
                    </div>

                    <div className="p-6 space-y-4">
                      <h3 className="text-lg font-bold text-white leading-snug">{course.title}</h3>
                      <p className="text-xs text-slate-300 leading-relaxed">{course.description}</p>

                      <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 flex items-center justify-around text-xs text-slate-400">
                        <span>{course.sectionsCount || 2} وحدات</span>
                        <span>•</span>
                        <span>{course.lessonsCount || 8} محاضرات</span>
                        <span>•</span>
                        <span>امتحانات دورية</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 pt-0 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400">سعر الكورس</span>
                      <span className="text-lg font-black text-amber-400">
                        {course.price ? `${course.price} ج.م` : 'شامل كود الاشتراك'}
                      </span>
                    </div>

                    <button
                      onClick={onOpenRedeem}
                      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2"
                    >
                      <KeyRound className="w-4 h-4" />
                      <span>تفعيل الكود ودخول الكورس</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: ABOUT TEACHER */}
        {activeTab === 'about' && (
          <div className="space-y-8 animate-in fade-in max-w-4xl mx-auto">
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 sm:p-12 space-y-8 shadow-2xl">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                <img
                  src={
                    tenant?.avatarUrl ||
                    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80'
                  }
                  alt={teacherName}
                  className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl object-cover border-4 border-indigo-500 shadow-xl"
                />

                <div className="space-y-2 text-center sm:text-right flex-1">
                  <h2 className="text-2xl sm:text-4xl font-black text-white">{teacherName}</h2>
                  <p className="text-sm font-semibold text-indigo-400">{teacherTitle}</p>
                  <p className="text-xs text-slate-400 font-mono">
                    خبرة أكثر من {tenant?.experienceYears || 15} عاماً في تدريس مادة {tenant?.subject || 'الرياضيات'}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-2 justify-center sm:justify-start">
                    <span className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs px-3 py-1 rounded-full font-medium">
                      مُعد أوائل الجمهورية
                    </span>
                    <span className="bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-xs px-3 py-1 rounded-full font-medium">
                      شرح وتدريب على النظام الحديث
                    </span>
                  </div>
                </div>
              </div>

              {/* Bio & Philosophy */}
              <div className="space-y-4 border-t border-slate-800 pt-6">
                <h3 className="text-lg font-bold text-white">رسالة الأستاذ لطلابه:</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {tenant?.teacherMessage ||
                    'أبنائي وبناتي طلاب الثانوية العامة، طريق التفوق يبدأ بالفهم العميق وتطبيق كل فكرة خطوة بخطوة. صممنا هذه المنصة لتكون دليلك المتكامل نحو الدرجة النهائية، بلا تعقيد وبأحدث أدوات المتابعة والامتحانات.'}
                </p>

                <h3 className="text-lg font-bold text-white pt-4">المنهجية وأسلوب التدريس:</h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>تأسيس قوي في القوانين الأساسية والمفاهيم الرياضية قبل البدء في حل المسائل.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>التدريب على التفكير المنطقي وكيفية استبعاد الإجابات الخاطئة في أسئلة الاختيار من متعدد.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>امتحانات دورية إلكترونية بنظام المؤقت والحفظ التلقائي مع نموذج إجابة وشرح لكل مسألة.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CONTACT & SUPPORT */}
        {activeTab === 'contact' && (
          <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-black text-white">تواصل معنا واستفسر عن الاشتراكات</h2>
              <p className="text-xs sm:text-sm text-slate-400">
                فريق الدعم الفني والمساعدين متاحون يومياً للرد على كافة أسئلة الطلاب وأولياء الأمور
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Contact Cards */}
              <div className="space-y-4">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-xs text-slate-400 font-semibold">المحادثة المباشرة عبر واتساب</h4>
                    <p className="text-base font-bold text-white mt-0.5">
                      {tenant?.contactInfo?.whatsapp || tenant?.teacherPhone || '01012345678'}
                    </p>
                    <a
                      href={`https://wa.me/20${(tenant?.contactInfo?.whatsapp || tenant?.teacherPhone || '01012345678').replace(/^0+/, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-emerald-400 font-bold hover:underline inline-block mt-1"
                    >
                      فتح محادثة واتساب الآن ←
                    </a>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-xs text-slate-400 font-semibold">الاتصال الهاتفي المباشر</h4>
                    <p className="text-base font-bold text-white mt-0.5" dir="ltr">
                      {tenant?.teacherPhone || '01012345678'}
                    </p>
                    <span className="text-[11px] text-slate-400">متاح من 10 صباحاً حتى 10 مساءً</span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-xs text-slate-400 font-semibold">البريد الإلكتروني للدعم</h4>
                    <p className="text-sm font-bold text-white mt-0.5">
                      {tenant?.teacherEmail || 'support@eduplatform.com'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Message Form */}
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
                <h3 className="text-base font-bold text-white">إرسال استفسار مباشر</h3>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="اسمك الكريم"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                  <input
                    type="tel"
                    placeholder="رقم الهاتف أو الواتساب"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                  <textarea
                    rows={4}
                    placeholder="اكتب استفسارك أو طلب الحصول على كود الاشتراك هنا..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={() => alert('تم إرسال رسالتك بنجاح! سيتواصل معك المساعد عبر الواتساب في أقرب وقت.')}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>إرسال الرسالة الآن</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* FLOATING DIRECT WHATSAPP ACTION BUTTON */}
      <a
        href={`https://wa.me/20${(tenant?.contactInfo?.whatsapp || tenant?.teacherPhone || '01012345678').replace(/^0+/, '')}`}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-6 left-6 z-40 bg-emerald-600 hover:bg-emerald-500 text-white p-3.5 sm:px-5 sm:py-3.5 rounded-full shadow-2xl shadow-emerald-600/40 transition-all hover:scale-110 flex items-center gap-2.5 group"
      >
        <MessageCircle className="w-6 h-6 fill-white" />
        <span className="hidden sm:inline text-xs font-black">محادثة واتساب مباشرة</span>
      </a>

      {/* Video Sample Modal */}
      {previewVideoModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">{previewVideoModal.title}</h3>
              <button
                onClick={() => setPreviewVideoModal(null)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1 bg-slate-800 rounded-md"
              >
                إغلاق ✕
              </button>
            </div>
            <div className="aspect-video bg-black">
              <video src={previewVideoModal.url} controls autoPlay className="w-full h-full" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
