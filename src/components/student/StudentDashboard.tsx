import React, { useState, useEffect } from 'react';
import { useAuth } from '../../lib/auth-context';
import { api } from '../../lib/api';
import { ExamPlayer } from './ExamPlayer';
import { Course, Exam, Homework } from '../../types';
import {
  BookOpen,
  PlayCircle,
  FileText,
  Award,
  FileCheck,
  CheckCircle2,
  Lock,
  Clock,
  KeyRound,
  Download,
  Send,
  Sparkles,
  AlertCircle,
  HelpCircle,
  ExternalLink,
  ChevronLeft,
} from 'lucide-react';

interface StudentDashboardProps {
  onOpenRedeem: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ onOpenRedeem }) => {
  const { user, tenant } = useAuth();
  const [activeTab, setActiveTab] = useState<'courses' | 'grades' | 'homework'>('courses');
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeLesson, setActiveLesson] = useState<any>(null);
  const [courseDetails, setCourseDetails] = useState<any>(null);
  const [activeExamId, setActiveExamId] = useState<string | null>(null);
  const [myGrades, setMyGrades] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Homework state
  const [activeHomework, setActiveHomework] = useState<Homework | null>(null);
  const [homeworkContent, setHomeworkContent] = useState('');
  const [isSubmittingHw, setIsSubmittingHw] = useState(false);
  const [hwSuccessMsg, setHwSuccessMsg] = useState<string | null>(null);

  const loadStudentData = async () => {
    setIsLoading(true);
    try {
      const [coursesRes, gradesRes] = await Promise.all([
        api.student.getCourses(),
        api.student.getMyGrades(),
      ]);

      if (coursesRes.success) {
        setCourses(coursesRes.courses);
        if (coursesRes.courses.length > 0 && !selectedCourse) {
          handleSelectCourse(coursesRes.courses[0].id);
        }
      }

      if (gradesRes.success) {
        setMyGrades(gradesRes);
      }
    } catch (err) {
      console.error('Error loading student data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectCourse = async (courseId: string) => {
    try {
      const res = await api.student.getCourseDetails(courseId);
      if (res.success) {
        setSelectedCourse(res.course);
        setCourseDetails(res);
        // Default to first lesson
        if (res.sections && res.sections[0]?.lessons[0]) {
          setActiveLesson(res.sections[0].lessons[0]);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadStudentData();
  }, [user]);

  const handleMarkLessonComplete = async (lessonId: string) => {
    if (!selectedCourse) return;
    try {
      await api.student.updateLessonProgress(lessonId, {
        courseId: selectedCourse.id,
        completed: true,
      });
      // refresh grades/progress
      const gradesRes = await api.student.getMyGrades();
      if (gradesRes.success) setMyGrades(gradesRes);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeHomework || !homeworkContent.trim()) return;

    setIsSubmittingHw(true);
    setHwSuccessMsg(null);

    try {
      const res = await api.student.submitHomework(activeHomework.id, {
        content: homeworkContent,
      });
      if (res.success) {
        setHwSuccessMsg('تم تسليم الواجب بنجاح! سيتم إخطارك فور انتهاء المدرس من تصحيحه.');
        setHomeworkContent('');
        await loadStudentData();
      }
    } catch (err: any) {
      alert(err.message || 'فشل تسليم الواجب');
    } finally {
      setIsSubmittingHw(false);
    }
  };

  // If in active exam mode
  if (activeExamId) {
    return (
      <ExamPlayer
        examId={activeExamId}
        onFinish={() => {
          setActiveExamId(null);
          loadStudentData();
        }}
      />
    );
  }

  const hasSubscription = myGrades?.subscription?.hasAccess;
  const daysRemaining = myGrades?.subscription?.daysRemaining || 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Student Welcome & Subscription Status Hero */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/70 to-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white">
                أهلاً بك، {user?.name || 'طالبنا العزيز'} 🎓
              </h2>
              <span className="text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full font-medium">
                {tenant?.subject || 'الرياضيات'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              متابعة شروحات {tenant?.teacherName || 'مستر أحمد'}، تحميل المذكرات، ودخول الامتحانات الدورية.
            </p>
          </div>
        </div>

        {/* Subscription Indicator */}
        <div className="flex items-center gap-3">
          {hasSubscription ? (
            <div className="bg-emerald-950/80 border border-emerald-700/60 p-3 rounded-xl flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="text-right text-xs">
                <div className="font-bold text-white">اشتراكك نشط بالكامل</div>
                <div className="text-emerald-300 font-mono font-semibold">متبقي {daysRemaining} يوم</div>
              </div>
            </div>
          ) : (
            <div className="bg-amber-950/60 border border-amber-700/60 p-3 rounded-xl flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
              <div className="text-right text-xs">
                <div className="font-bold text-amber-200">الاشتراك غير مفعّل</div>
                <button
                  onClick={onOpenRedeem}
                  className="text-amber-400 hover:underline font-bold mt-0.5 block"
                >
                  تفعيل كود الاشتراك الآن ←
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('courses')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
            activeTab === 'courses' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>المحاضرات والشروحات</span>
        </button>
        <button
          onClick={() => setActiveTab('grades')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
            activeTab === 'grades' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>سجل درجاتي وإنجازاتي</span>
        </button>
        <button
          onClick={() => setActiveTab('homework')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
            activeTab === 'homework' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          <span>تسليم الواجبات والتصحيح</span>
        </button>
      </div>

      {/* Tab: Courses & Video Player */}
      {activeTab === 'courses' && (
        <div className="space-y-6 animate-in fade-in">
          {/* If no active subscription warning */}
          {!hasSubscription && (
            <div className="bg-amber-950/40 border border-amber-600/50 p-4 rounded-xl flex items-center justify-between gap-3 text-xs text-amber-200">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
                <span>
                  لم يتم تفعيل الاشتراك بعد. المحتوى مقفل، يرجى إدخال كود الاشتراك لبدء المشاهدة وحل الامتحانات.
                </span>
              </div>
              <button
                onClick={onOpenRedeem}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-3 py-1.5 rounded-lg shrink-0 shadow"
              >
                تفعيل الكود
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Video & Content Viewer */}
            <div className="lg:col-span-2 space-y-4">
              {activeLesson ? (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl space-y-4 p-5">
                  {/* Video Player Box */}
                  <div className="relative aspect-video bg-black rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
                    {hasSubscription ? (
                      <video
                        key={activeLesson.id}
                        controls
                        className="w-full h-full object-contain"
                        poster="https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=1200&q=80"
                      >
                        <source src={activeLesson.videoUrl} type="video/mp4" />
                        متصفحك لا يدعم تشغيل الفيديو.
                      </video>
                    ) : (
                      <div className="text-center p-6 space-y-2">
                        <Lock className="w-10 h-10 text-amber-400 mx-auto" />
                        <h4 className="font-bold text-white text-sm">المحاضرة مقفلة</h4>
                        <p className="text-xs text-slate-400 max-w-xs mx-auto">
                          يلزم تفعيل كود الاشتراك لمشاهدة الفيديو عالي الجودة وتحميل المذكرات المرفقة.
                        </p>
                        <button
                          onClick={onOpenRedeem}
                          className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs shadow-md mt-2"
                        >
                          تفعيل الكود الآن
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Lesson Meta */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                    <div>
                      <h3 className="text-base font-bold text-white">{activeLesson.title}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">{activeLesson.description}</p>
                    </div>

                    {hasSubscription && (
                      <button
                        onClick={() => handleMarkLessonComplete(activeLesson.id)}
                        className="bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>تمييز كمكتمل</span>
                      </button>
                    )}
                  </div>

                  {/* Attachments (PDFs) */}
                  {activeLesson.files && activeLesson.files.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-indigo-400" />
                        <span>المذكرات وملفات الشرح المرفقة (PDF):</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {activeLesson.files.map((f: any) => (
                          <a
                            key={f.id}
                            href={f.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-slate-950/70 hover:bg-slate-850 border border-slate-800 p-2.5 rounded-xl text-xs text-slate-300 flex items-center justify-between group transition-colors"
                          >
                            <span className="truncate">{f.name}</span>
                            <Download className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Linked Exam / Quiz Card */}
                  {activeLesson.examId && (
                    <div className="bg-gradient-to-r from-indigo-950/60 to-purple-950/60 border border-indigo-700/50 p-4 rounded-xl flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold text-white">امتحان إلكتروني مرتبط بالمحاضرة</div>
                        <p className="text-[11px] text-indigo-300">
                          اختبر فهمك للشرح واحصل على تقييم فوري بنموذج الإجابة.
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveExamId(activeLesson.examId)}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-md shrink-0 flex items-center gap-1.5"
                      >
                        <Award className="w-4 h-4" />
                        <span>دخول الامتحان الآن</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-xs">
                  اختر محاضرة من القائمة الجانبية للبدء.
                </div>
              )}
            </div>

            {/* Course Syllabus / Curriculum Accordion */}
            <div className="space-y-3">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3">
                <div className="font-bold text-white text-xs border-b border-slate-800 pb-2">
                  منهج كورس: {selectedCourse?.title || 'الرياضيات'}
                </div>

                <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                  {courseDetails?.sections?.map((sec: any) => (
                    <div key={sec.id} className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3 space-y-2">
                      <span className="text-xs font-bold text-indigo-300 block">{sec.title}</span>

                      <div className="space-y-1.5">
                        {sec.lessons.map((lsn: any) => {
                          const isCurrent = activeLesson?.id === lsn.id;

                          return (
                            <button
                              key={lsn.id}
                              onClick={() => setActiveLesson(lsn)}
                              className={`w-full text-right p-2.5 rounded-lg text-xs flex items-center justify-between transition-all ${
                                isCurrent
                                  ? 'bg-indigo-600 text-white font-bold shadow'
                                  : 'bg-slate-900 hover:bg-slate-850 text-slate-300'
                              }`}
                            >
                              <div className="flex items-center gap-2 truncate">
                                <PlayCircle className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{lsn.title}</span>
                              </div>
                              {hasSubscription ? (
                                <span className="text-[10px] opacity-75">متاح</span>
                              ) : (
                                <Lock className="w-3 h-3 text-amber-400" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Grades & Transcript */}
      {activeTab === 'grades' && (
        <div className="space-y-6 animate-in fade-in max-w-4xl mx-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-400" />
                  <span>السجل الأكاديمي الدائم وشهادات الإنجاز</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  سجل الطالب الأكاديمي محفوظ دائماً في قاعدة البيانات ولا يتم حذفه عند انتهاء الاشتراك.
                </p>
              </div>
            </div>

            {/* Exam Submissions History */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-300">امتحانات تم اجتيازها وتصحيحها:</h4>
              {myGrades?.submissions && myGrades.submissions.length > 0 ? (
                <div className="space-y-2.5">
                  {myGrades.submissions.map((sub: any) => (
                    <div
                      key={sub.id}
                      className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="font-bold text-white text-sm">{sub.examTitle}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          تاريخ التسليم: {new Date(sub.submittedAt).toLocaleDateString('ar-EG')}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="text-xs text-slate-400">الدرجة المحققة</div>
                          <div className="font-bold text-white font-mono text-sm">
                            {sub.score} / {sub.totalPoints} ({sub.percentage}%)
                          </div>
                        </div>

                        <span
                          className={`px-3 py-1 rounded-lg text-xs font-bold ${
                            sub.passed
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : 'bg-rose-950 text-rose-300 border border-rose-800'
                          }`}
                        >
                          {sub.passed ? 'ناجح ✓' : 'لم يجتز ✗'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500 text-xs bg-slate-950 rounded-xl border border-slate-850">
                  لم تقم بتسليم أي امتحانات بعد. توجه للمحاضرات وابدأ الاختبار الأول.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Homework */}
      {activeTab === 'homework' && (
        <div className="space-y-6 animate-in fade-in max-w-4xl mx-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-indigo-400" />
              <span>تسليم الواجبات والتصحيح النموذجي</span>
            </h3>

            {/* List of active homework */}
            {courseDetails?.homeworks && courseDetails.homeworks.length > 0 ? (
              <div className="space-y-4">
                {courseDetails.homeworks.map((hw: any) => (
                  <div key={hw.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-white text-sm">{hw.title}</h4>
                        <p className="text-xs text-slate-400 mt-1">{hw.instructions}</p>
                      </div>
                      <span className="text-[11px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                        آخر موعد: {hw.dueDate ? new Date(hw.dueDate).toLocaleDateString('ar-EG') : 'مفتوح'}
                      </span>
                    </div>

                    <button
                      onClick={() => setActiveHomework(hw)}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>تقديم إجابة الواجب</span>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500 text-xs">
                لا توجد واجبات مفتوحة للتسليم حالياً.
              </div>
            )}

            {/* Homework submission box */}
            {activeHomework && (
              <form onSubmit={handleSubmitHomework} className="bg-slate-950 p-4 rounded-xl border border-indigo-900 space-y-3 mt-4">
                <h4 className="font-bold text-white text-xs">
                  تسليم إجابة: {activeHomework.title}
                </h4>
                <textarea
                  value={homeworkContent}
                  onChange={(e) => setHomeworkContent(e.target.value)}
                  placeholder="اكتب خطوات الحل أو الصق رابط الملف/الحل هنا..."
                  rows={4}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-white outline-none focus:border-indigo-500"
                />

                {hwSuccessMsg && (
                  <div className="p-2.5 rounded-xl bg-emerald-950 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{hwSuccessMsg}</span>
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveHomework(null)}
                    className="px-4 py-2 text-xs text-slate-400"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingHw}
                    className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold px-5 py-2 rounded-xl text-xs shadow-md"
                  >
                    {isSubmittingHw ? 'جاري التسليم...' : 'تأكيد التسليم للمدرس'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
