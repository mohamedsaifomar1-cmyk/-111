import React, { useState, useEffect } from 'react';
import { useAuth } from '../../lib/auth-context';
import { api } from '../../lib/api';
import {
  Course,
  SubscriptionCode,
  StudentListItem,
  Exam,
  Homework,
  HomeworkSubmission,
  ExamSubmission,
  Question,
} from '../../types';
import { PlatformCustomizer } from './PlatformCustomizer';
import { MediaLibraryManager } from './MediaLibraryManager';
import { AnnouncementsManager } from './AnnouncementsManager';
import { PublicTeacherPlatform } from '../public/PublicTeacherPlatform';
import { QuestionBuilder } from './QuestionBuilder';
import {
  BookOpen,
  KeyRound,
  Users,
  Award,
  FileCheck,
  Palette,
  Plus,
  Trash2,
  Edit,
  Video,
  FileText,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  Layers,
  ChevronDown,
  RefreshCw,
  Eye,
  Sliders,
  Image as ImageIcon,
  Megaphone,
  Check,
  Send,
  ExternalLink,
  ShieldCheck,
  Search,
  Play,
} from 'lucide-react';

export const TeacherDashboard: React.FC = () => {
  const { tenant } = useAuth();
  const [activeTab, setActiveTab] = useState<
    'courses' | 'customizer' | 'media' | 'codes' | 'students' | 'exams' | 'homework' | 'announcements' | 'analytics' | 'preview'
  >('courses');
  const [isLoading, setIsLoading] = useState(true);

  // Data states
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [courseStructure, setCourseStructure] = useState<any>(null);
  const [codes, setCodes] = useState<SubscriptionCode[]>([]);
  const [students, setStudents] = useState<StudentListItem[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [homeworks, setHomeworks] = useState<Homework[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);

  // Search & Filter states
  const [studentSearch, setStudentSearch] = useState('');
  const [codeSearch, setCodeSearch] = useState('');

  // Modals
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showEditCourseModal, setShowEditCourseModal] = useState(false);
  const [showSectionModal, setShowSectionModal] = useState(false);
  const [showEditSectionModal, setShowEditSectionModal] = useState(false);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [showEditLessonModal, setShowEditLessonModal] = useState(false);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [showBatchCodeModal, setShowBatchCodeModal] = useState(false);
  const [showExamModal, setShowExamModal] = useState(false);
  const [showEditExamModal, setShowEditExamModal] = useState(false);
  const [showHomeworkModal, setShowHomeworkModal] = useState(false);
  const [showEditHomeworkModal, setShowEditHomeworkModal] = useState(false);
  const [showGrantModal, setShowGrantModal] = useState(false);
  const [previewVideoUrl, setPreviewVideoUrl] = useState<string | null>(null);

  // Selected for editing / inspecting
  const [selectedStudentForGrant, setSelectedStudentForGrant] = useState<StudentListItem | null>(null);
  const [activeExamSubmissions, setActiveExamSubmissions] = useState<ExamSubmission[] | null>(null);
  const [activeHwSubmissions, setActiveHwSubmissions] = useState<HomeworkSubmission[] | null>(null);
  const [gradingSubmission, setGradingSubmission] = useState<HomeworkSubmission | null>(null);

  // Forms
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    gradeLevel: 'الصف الثالث الثانوي',
    thumbnailUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&auto=format&fit=crop&q=80',
    durationHours: 24,
    status: 'published' as 'published' | 'draft',
  });

  const [editCourseForm, setEditCourseForm] = useState({
    id: '',
    title: '',
    description: '',
    gradeLevel: 'الصف الثالث الثانوي',
    thumbnailUrl: '',
    durationHours: 24,
    status: 'published' as 'published' | 'draft',
  });

  const [sectionForm, setSectionForm] = useState({
    title: '',
    order: 1,
  });

  const [editSectionForm, setEditSectionForm] = useState({
    id: '',
    title: '',
    order: 1,
  });

  const [lessonForm, setLessonForm] = useState({
    sectionId: '',
    title: '',
    description: '',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    order: 1,
    isFreePreview: false,
    files: [
      {
        id: 'f_default',
        name: 'مذكرة_الشرح_والتمارين.pdf',
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileType: 'pdf',
      },
    ],
  });

  const [editLessonForm, setEditLessonForm] = useState({
    id: '',
    sectionId: '',
    title: '',
    description: '',
    videoUrl: '',
    order: 1,
    isFreePreview: false,
    files: [] as { id: string; name: string; fileUrl: string; fileType: string }[],
  });

  const [codeForm, setCodeForm] = useState({
    code: '',
    durationDays: 30,
    maxUses: 1,
    courseId: null as string | null,
    notes: '',
  });

  const [batchCodeForm, setBatchCodeForm] = useState({
    prefix: 'MATH-2026',
    count: 10,
    durationDays: 30,
    maxUses: 1,
    courseId: null as string | null,
  });

  const [examForm, setExamForm] = useState({
    title: '',
    courseId: '',
    description: '',
    durationMinutes: 45,
    passingScorePercentage: 60,
    questions: [
      {
        id: 'q_1',
        type: 'multiple_choice' as const,
        text: 'ما هي قيمة نهاية الدالة lim (x -> 0) [sin(3x) / x]؟',
        options: [
          { id: 'opt_1', text: '0' },
          { id: 'opt_2', text: '1' },
          { id: 'opt_3', text: '3' },
          { id: 'opt_4', text: 'غير معرفة' },
        ],
        correctAnswer: 'opt_3',
        explanation: 'وفقاً لقاعدة نهاية الدوال المثلثية: lim (x -> 0) sin(kx)/x = k، وبالتالي القيمة = 3.',
        points: 5,
      },
    ] as Question[],
  });

  const [editExamForm, setEditExamForm] = useState({
    id: '',
    title: '',
    courseId: '',
    description: '',
    durationMinutes: 45,
    passingScorePercentage: 60,
    questions: [] as Question[],
  });

  const [hwForm, setHwForm] = useState({
    title: '',
    courseId: '',
    instructions: '',
    dueDate: '2026-06-30',
    attachmentUrl: '',
  });

  const [editHwForm, setEditHwForm] = useState({
    id: '',
    title: '',
    courseId: '',
    instructions: '',
    dueDate: '2026-06-30',
    attachmentUrl: '',
  });

  const [grantDuration, setGrantDuration] = useState(30);
  const [gradeScore, setGradeScore] = useState(100);
  const [gradeFeedback, setGradeFeedback] = useState('إجابة نموذجية وممتازة، استمر في هذا المستوى!');

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [cRes, cdRes, stRes, exRes, hwRes, anRes] = await Promise.all([
        api.teacher.getCourses().catch(() => ({ courses: [] })),
        api.teacher.getCodes().catch(() => ({ codes: [] })),
        api.teacher.getStudents().catch(() => ({ students: [] })),
        api.teacher.getExams().catch(() => ({ exams: [] })),
        api.teacher.getHomework().catch(() => ({ homeworks: [] })),
        api.teacher.getAnalytics().catch(() => ({ analytics: null })),
      ]);

      if (cRes.courses) {
        setCourses(cRes.courses);
        if (cRes.courses.length > 0) {
          const defaultC = selectedCourse
            ? cRes.courses.find((c: Course) => c.id === selectedCourse.id) || cRes.courses[0]
            : cRes.courses[0];
          setSelectedCourse(defaultC);
          loadCourseStructure(defaultC.id);
        }
      }
      if (cdRes.codes) setCodes(cdRes.codes);
      if (stRes.students) setStudents(stRes.students);
      if (exRes.exams) setExams(exRes.exams);
      if (hwRes.homeworks) setHomeworks(hwRes.homeworks);
      if (anRes.analytics) setAnalytics(anRes.analytics);
    } catch (err) {
      console.error('Error loading teacher data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadCourseStructure = async (courseId: string) => {
    try {
      const res = await api.teacher.getCourseStructure(courseId);
      if (res.course) setCourseStructure(res.course);
    } catch (err) {
      console.error('Failed to load course structure:', err);
    }
  };

  // Course handlers
  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.teacher.createCourse(courseForm);
      if (res.course) {
        setCourses((prev) => [...prev, res.course]);
        setSelectedCourse(res.course);
        loadCourseStructure(res.course.id);
        setShowCourseModal(false);
        setCourseForm({
          title: '',
          description: '',
          gradeLevel: 'الصف الثالث الثانوي',
          price: 350,
          thumbnailUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&auto=format&fit=crop&q=80',
          durationHours: 24,
          status: 'published',
        });
      }
    } catch (err) {
      console.error(err);
      alert('حدث خطأ أثناء حفظ الكورس');
    }
  };

  const handleOpenEditCourse = (course: Course) => {
    setEditCourseForm({
      id: course.id,
      title: course.title,
      description: course.description || '',
      gradeLevel: course.gradeLevel,
      price: course.price || 0,
      thumbnailUrl: course.thumbnailUrl || '',
      durationHours: course.durationHours || 20,
      status: course.status || 'published',
    });
    setShowEditCourseModal(true);
  };

  const handleUpdateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editCourseForm.id) return;
    try {
      const res = await api.teacher.updateCourse(editCourseForm.id, editCourseForm);
      if (res.course) {
        setCourses((prev) => prev.map((c) => (c.id === res.course.id ? res.course : c)));
        if (selectedCourse?.id === res.course.id) {
          setSelectedCourse(res.course);
        }
        setShowEditCourseModal(false);
      }
    } catch (err) {
      console.error(err);
      alert('حدث خطأ أثناء تحديث بيانات الكورس');
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('هل أنت متأكد تماماً من حذف هذا الكورس وجميع وحداته ومحاضراته؟')) return;
    try {
      await api.teacher.deleteCourse(courseId);
      const remaining = courses.filter((c) => c.id !== courseId);
      setCourses(remaining);
      if (remaining.length > 0) {
        setSelectedCourse(remaining[0]);
        loadCourseStructure(remaining[0].id);
      } else {
        setSelectedCourse(null);
        setCourseStructure(null);
      }
    } catch (err) {
      console.error(err);
      alert('فشل حذف الكورس');
    }
  };

  // Section handlers
  const handleCreateSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;
    try {
      await api.teacher.createSection({
        courseId: selectedCourse.id,
        ...sectionForm,
      });
      loadCourseStructure(selectedCourse.id);
      setShowSectionModal(false);
      setSectionForm({ title: '', order: 1 });
    } catch (err) {
      console.error(err);
      alert('فشل إضافة الوحدة الدراسية');
    }
  };

  const handleOpenEditSection = (sec: any) => {
    setEditSectionForm({
      id: sec.id,
      title: sec.title,
      order: sec.order || 1,
    });
    setShowEditSectionModal(true);
  };

  const handleUpdateSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || !editSectionForm.id) return;
    try {
      await api.teacher.updateSection(editSectionForm.id, {
        title: editSectionForm.title,
        order: editSectionForm.order,
      });
      loadCourseStructure(selectedCourse.id);
      setShowEditSectionModal(false);
    } catch (err) {
      console.error(err);
      alert('فشل تعديل عنوان الوحدة');
    }
  };

  const handleDeleteSection = async (sectionId: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه الوحدة وجميع محاضراتها الملحقة؟')) return;
    if (!selectedCourse) return;
    try {
      await api.teacher.deleteSection(sectionId);
      loadCourseStructure(selectedCourse.id);
    } catch (err) {
      console.error(err);
      alert('فشل حذف الوحدة');
    }
  };

  // Lesson handlers
  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;
    try {
      await api.teacher.createLesson({
        courseId: selectedCourse.id,
        ...lessonForm,
      });
      loadCourseStructure(selectedCourse.id);
      setShowLessonModal(false);
      setLessonForm({
        sectionId: '',
        title: '',
        description: '',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        order: 1,
        isFreePreview: false,
        files: [],
      });
    } catch (err) {
      console.error(err);
      alert('فشل إضافة المحاضرة');
    }
  };

  const handleOpenEditLesson = (lesson: any) => {
    setEditLessonForm({
      id: lesson.id,
      sectionId: lesson.sectionId,
      title: lesson.title,
      description: lesson.description || '',
      videoUrl: lesson.videoUrl || '',
      order: lesson.order || 1,
      isFreePreview: !!lesson.isFreePreview,
      files: lesson.files || [],
    });
    setShowEditLessonModal(true);
  };

  const handleUpdateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || !editLessonForm.id) return;
    try {
      await api.teacher.updateLesson(editLessonForm.id, editLessonForm);
      loadCourseStructure(selectedCourse.id);
      setShowEditLessonModal(false);
    } catch (err) {
      console.error(err);
      alert('فشل حفظ تعديلات المحاضرة');
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه المحاضرة؟')) return;
    if (!selectedCourse) return;
    try {
      await api.teacher.deleteLesson(lessonId);
      loadCourseStructure(selectedCourse.id);
    } catch (err) {
      console.error(err);
      alert('فشل حذف المحاضرة');
    }
  };

  // Subscription Codes handlers
  const handleCreateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.teacher.createCode(codeForm);
      if (res.code) {
        setCodes([res.code, ...codes]);
        setShowCodeModal(false);
        setCodeForm({ code: '', durationDays: 30, maxUses: 1, courseId: null, notes: '' });
      }
    } catch (err) {
      console.error(err);
      alert('فشل إنشاء الكود');
    }
  };

  const handleBatchCodes = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.teacher.createBatchCodes(batchCodeForm);
      if (res.codes) {
        setCodes([...res.codes, ...codes]);
        setShowBatchCodeModal(false);
      }
    } catch (err) {
      console.error(err);
      alert('فشل توليد دفعة الأكواد');
    }
  };

  const handleToggleCodeStatus = async (code: SubscriptionCode) => {
    const newStatus = code.status === 'active' ? 'revoked' : 'active';
    try {
      const res = await api.teacher.updateCode(code.id, { status: newStatus });
      if (res.code) {
        setCodes((prev) => prev.map((c) => (c.id === code.id ? res.code : c)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Grant Subscription
  const handleGrantSubscription = async () => {
    if (!selectedStudentForGrant) return;
    try {
      await api.teacher.grantSubscription({
        studentId: selectedStudentForGrant.id,
        durationDays: grantDuration,
      });
      setShowGrantModal(false);
      const res = await api.teacher.getStudents();
      if (res.students) setStudents(res.students);
    } catch (err) {
      console.error(err);
      alert('فشل منح الاشتراك');
    }
  };

  // Exam handlers
  const handleOpenCreateExam = () => {
    setExamForm({
      title: '',
      courseId: courses[0]?.id || '',
      description: '',
      durationMinutes: 45,
      passingScorePercentage: 60,
      questions: [
        {
          id: `q_${Date.now()}_1`,
          type: 'multiple_choice',
          text: '',
          imageUrl: '',
          options: [
            { id: `opt_${Date.now()}_1`, text: '' },
            { id: `opt_${Date.now()}_2`, text: '' },
            { id: `opt_${Date.now()}_3`, text: '' },
            { id: `opt_${Date.now()}_4`, text: '' },
          ],
          correctAnswer: '',
          explanation: '',
          points: 1,
        },
      ],
    });
    setShowExamModal(true);
  };

  const handleOpenEditExam = (exam: Exam) => {
    setEditExamForm({
      id: exam.id,
      title: exam.title,
      courseId: exam.courseId,
      description: exam.description || '',
      durationMinutes: exam.durationMinutes || 45,
      passingScorePercentage: exam.passingScorePercentage || 60,
      questions: exam.questions ? JSON.parse(JSON.stringify(exam.questions)) : [],
    });
    setShowEditExamModal(true);
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const targetCourseId = examForm.courseId || courses[0]?.id;
      if (!targetCourseId) {
        alert('يرجى إنشاء كورس أولاً قبل إضافة امتحان');
        return;
      }
      const res = await api.teacher.createExam({
        ...examForm,
        courseId: targetCourseId,
      });
      if (res.exam) {
        setExams([res.exam, ...exams]);
        setShowExamModal(false);
      }
    } catch (err) {
      console.error(err);
      alert('فشل إنشاء الامتحان');
    }
  };

  const handleUpdateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.teacher.updateExam(editExamForm.id, editExamForm);
      if (res.exam) {
        setExams((prev) => prev.map((ex) => (ex.id === res.exam.id ? res.exam : ex)));
        setShowEditExamModal(false);
      }
    } catch (err) {
      console.error(err);
      alert('فشل تحديث الامتحان');
    }
  };

  const handleDeleteExam = async (examId: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الامتحان؟')) return;
    try {
      await api.teacher.deleteExam(examId);
      setExams((prev) => prev.filter((e) => e.id !== examId));
    } catch (err) {
      console.error(err);
      alert('فشل حذف الامتحان');
    }
  };

  const handleViewExamSubmissions = async (examId: string) => {
    try {
      const res = await api.teacher.getExamSubmissions(examId);
      if (res.submissions) setActiveExamSubmissions(res.submissions);
    } catch (err) {
      console.error(err);
    }
  };

  // Homework handlers
  const handleOpenCreateHomework = () => {
    setHwForm({
      title: '',
      courseId: courses[0]?.id || '',
      instructions: '',
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      attachmentUrl: '',
    });
    setShowHomeworkModal(true);
  };

  const handleOpenEditHomework = (hw: Homework) => {
    setEditHwForm({
      id: hw.id,
      title: hw.title,
      courseId: hw.courseId,
      instructions: hw.instructions,
      dueDate: hw.dueDate ? hw.dueDate.split('T')[0] : '',
      attachmentUrl: hw.attachmentUrl || '',
    });
    setShowEditHomeworkModal(true);
  };

  const handleCreateHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const targetCourseId = hwForm.courseId || courses[0]?.id;
      if (!targetCourseId) {
        alert('يرجى إنشاء كورس أولاً لربط الواجب به');
        return;
      }
      const res = await api.teacher.createHomework({
        ...hwForm,
        courseId: targetCourseId,
      });
      if (res.homework) {
        setHomeworks([res.homework, ...homeworks]);
        setShowHomeworkModal(false);
        setHwForm({ title: '', courseId: '', instructions: '', dueDate: '2026-06-30', attachmentUrl: '' });
      }
    } catch (err) {
      console.error(err);
      alert('فشل إنشاء الواجب');
    }
  };

  const handleUpdateHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.teacher.updateHomework(editHwForm.id, editHwForm);
      if (res.homework) {
        setHomeworks((prev) => prev.map((h) => (h.id === res.homework.id ? res.homework : h)));
        setShowEditHomeworkModal(false);
      }
    } catch (err) {
      console.error(err);
      alert('فشل تحديث الواجب');
    }
  };

  const handleDeleteHomework = async (hwId: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الواجب؟')) return;
    try {
      await api.teacher.deleteHomework(hwId);
      setHomeworks((prev) => prev.filter((h) => h.id !== hwId));
    } catch (err) {
      console.error(err);
      alert('فشل حذف الواجب');
    }
  };

  const handleViewHwSubmissions = async (hwId: string) => {
    try {
      const res = await api.teacher.getHomeworkSubmissions(hwId);
      if (res.submissions) setActiveHwSubmissions(res.submissions);
    } catch (err) {
      console.error(err);
    }
  };

  const handleGradeSubmission = async () => {
    if (!gradingSubmission) return;
    try {
      await api.teacher.gradeHomework({
        submissionId: gradingSubmission.id,
        grade: gradeScore,
        feedback: gradeFeedback,
      });
      setGradingSubmission(null);
      if (activeHwSubmissions) {
        setActiveHwSubmissions((prev) =>
          (prev || []).map((s) =>
            s.id === gradingSubmission.id
              ? { ...s, status: 'graded', grade: gradeScore, feedback: gradeFeedback }
              : s
          )
        );
      }
    } catch (err) {
      console.error(err);
      alert('فشل رصد الدرجة');
    }
  };

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.email.toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.phone && s.phone.includes(studentSearch))
  );

  const filteredCodes = codes.filter(
    (c) =>
      c.code.toLowerCase().includes(codeSearch.toLowerCase()) ||
      (c.notes && c.notes.toLowerCase().includes(codeSearch.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-in fade-in" dir="rtl">
      {/* Top Bar with Teacher Info & Navigation */}
      <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-indigo-500 shadow-md bg-slate-800 shrink-0">
            <img
              src={tenant?.avatarUrl || 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=300&auto=format&fit=crop&q=80'}
              alt="Teacher"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                لوحة تحكم الأستاذ (Teacher Portal)
              </span>
              <span className="text-xs text-slate-400 font-mono">@{tenant?.slug || 'ahmed'}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white mt-0.5">
              {tenant?.teacherName || 'مستر أحمد محمد'}
            </h1>
            <p className="text-xs text-slate-400 font-medium">
              {tenant?.name || 'منصة الأستاذ التعليمية'} • {tenant?.subject || 'الرياضيات'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-stretch sm:self-auto">
          <button
            onClick={() => setActiveTab(activeTab === 'preview' ? 'courses' : 'preview')}
            className={`text-xs font-bold px-4 py-2.5 rounded-xl border transition-all flex items-center justify-center gap-2 flex-1 sm:flex-none ${
              activeTab === 'preview'
                ? 'bg-indigo-600 border-indigo-500 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
          >
            <Eye className="w-4 h-4 text-indigo-400" />
            <span>{activeTab === 'preview' ? 'العودة للوحة التحكم' : 'معاينة المنصة كما يراها الطالب'}</span>
          </button>

          <button
            onClick={loadAllData}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors"
            title="تحديث البيانات"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-indigo-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      {activeTab !== 'preview' && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800/80 scrollbar-thin">
          {[
            { id: 'courses', label: 'المناهج والكورسات', icon: BookOpen },
            { id: 'codes', label: 'أكواد الاشتراكات والسناتر', icon: KeyRound },
            { id: 'students', label: 'الطلاب والاشتراكات', icon: Users },
            { id: 'exams', label: 'الامتحانات وبنك الأسئلة', icon: Award },
            { id: 'homework', label: 'الواجبات والتصحيح', icon: FileCheck },
            { id: 'media', label: 'مكتبة الوسائط والملفات', icon: ImageIcon },
            { id: 'customizer', label: 'تخصيص وهوية المنصة', icon: Palette },
            { id: 'announcements', label: 'لوحة الإعلانات والتنبيهات', icon: Megaphone },
            { id: 'analytics', label: 'الإحصائيات والتقارير', icon: BarChart3 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* VIEW: Public Platform Preview Mode */}
      {activeTab === 'preview' && (
        <div className="border border-indigo-500/30 rounded-3xl overflow-hidden shadow-2xl bg-slate-950 p-2 space-y-2">
          <div className="bg-indigo-950/60 text-indigo-200 px-4 py-2 rounded-xl text-xs flex items-center justify-between">
            <span className="flex items-center gap-2 font-bold">
              <Eye className="w-4 h-4 text-indigo-400" />
              وضع المعاينة الحية: هكذا تظهر منصتك للطلاب والزوار بالهوية والألوان التي اخترتها.
            </span>
            <button
              onClick={() => setActiveTab('courses')}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded-lg text-xs font-bold"
            >
              الرجوع للوحة التحكم
            </button>
          </div>
          <PublicTeacherPlatform
            onOpenAuth={() => alert('هذه معاينة حية للمنصة')}
            onOpenRedeem={() => alert('هذه معاينة حية للمنصة')}
            onSelectCourse={() => alert('هذه معاينة حية للمنصة')}
          />
        </div>
      )}

      {/* 1. COURSES & CURRICULUM TAB */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
            <div>
              <h2 className="text-lg font-black text-white">إدارة المناهج والكورسات (Curriculum Builder)</h2>
              <p className="text-xs text-slate-400">أنشئ الوحدات الدراسية، ارفع المحاضرات، واربط المذكرات والامتحانات.</p>
            </div>

            <button
              onClick={() => setShowCourseModal(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>إنشاء كورس جديد</span>
            </button>
          </div>

          {/* Courses Selector & Details */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Courses list */}
            <div className="lg:col-span-4 space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xs font-bold text-slate-400">الكورسات والمناهج ({courses.length}):</h3>
              </div>
              {courses.length === 0 ? (
                <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl space-y-3 text-slate-500 text-xs">
                  <BookOpen className="w-8 h-8 mx-auto text-slate-600" />
                  <p>لا توجد كورسات بعد. اضغط على "إنشاء كورس جديد" للبدء.</p>
                </div>
              ) : (
                courses.map((course) => (
                  <div
                    key={course.id}
                    onClick={() => {
                      setSelectedCourse(course);
                      loadCourseStructure(course.id);
                    }}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all relative group ${
                      selectedCourse?.id === course.id
                        ? 'bg-indigo-600/15 border-indigo-500 shadow-md ring-1 ring-indigo-500/30'
                        : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-indigo-400">{course.gradeLevel}</span>
                      <span className="text-[10px] text-emerald-400 font-mono font-bold bg-emerald-500/10 px-2 py-0.5 rounded">
                        {course.durationHours ? `${course.durationHours} ساعة` : 'منهج متكامل'}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white mt-1">{course.title}</h4>
                    <p className="text-xs text-slate-400 line-clamp-2 mt-1">{course.description}</p>
                    
                    <div className="flex items-center justify-between pt-2 mt-2 border-t border-slate-800/60 text-[10px] text-slate-400">
                      <span>{course.sections?.length || 0} وحدات دراسية</span>
                      <span className="text-emerald-400 font-medium">
                        {course.status === 'published' ? 'منشور للطلاب' : 'مسودة'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Right: Structure Tree & Course Editor */}
            <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
              {selectedCourse ? (
                <>
                  {/* Selected Course Header & Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-indigo-400 font-bold bg-indigo-500/10 px-2 py-0.5 rounded-md">
                          {selectedCourse.gradeLevel}
                        </span>
                        <span className="text-[10px] text-emerald-400 font-mono font-bold bg-emerald-500/10 px-2 py-0.5 rounded-md">
                          {selectedCourse.durationHours ? `${selectedCourse.durationHours} ساعة تدريبية` : 'منهج متكامل'}
                        </span>
                      </div>
                      <h3 className="text-xl font-black text-white">{selectedCourse.title}</h3>
                      <p className="text-xs text-slate-400 max-w-xl">{selectedCourse.description}</p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => handleOpenEditCourse(selectedCourse)}
                        className="bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>تعديل بيانات الكورس</span>
                      </button>

                      <button
                        onClick={() => handleDeleteCourse(selectedCourse.id)}
                        className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>حذف الكورس</span>
                      </button>

                      <button
                        onClick={() => setShowSectionModal(true)}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-3.5 py-2 rounded-xl border border-slate-700 flex items-center gap-1.5 transition-all"
                      >
                        <Plus className="w-4 h-4 text-indigo-400" />
                        <span>+ إضافة وحدة (Section)</span>
                      </button>
                    </div>
                  </div>

                  {/* Sections & Lessons */}
                  {courseStructure?.sections && courseStructure.sections.length > 0 ? (
                    <div className="space-y-4">
                      {courseStructure.sections.map((sec: any) => (
                        <div key={sec.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-md">
                          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
                            <div className="flex items-center gap-2">
                              <Layers className="w-4 h-4 text-indigo-400" />
                              <h4 className="text-xs sm:text-sm font-bold text-white">{sec.title}</h4>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleOpenEditSection(sec)}
                                className="text-slate-400 hover:text-indigo-300 p-1.5 rounded-lg hover:bg-slate-900 transition-colors"
                                title="تعديل اسم الوحدة"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => handleDeleteSection(sec.id)}
                                className="text-slate-400 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-900 transition-colors"
                                title="حذف الوحدة بالكامل"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => {
                                  setLessonForm((prev) => ({ ...prev, sectionId: sec.id }));
                                  setShowLessonModal(true);
                                }}
                                className="bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/30 border border-indigo-500/30 text-xs font-bold px-3 py-1 rounded-lg flex items-center gap-1 ml-1"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>إضافة محاضرة</span>
                              </button>
                            </div>
                          </div>

                          {/* Lessons in section */}
                          <div className="space-y-2 pt-1">
                            {sec.lessons && sec.lessons.length > 0 ? (
                              sec.lessons.map((lesson: any) => (
                                <div
                                  key={lesson.id}
                                  className="bg-slate-900/90 border border-slate-800/80 p-3 rounded-xl flex items-center justify-between gap-3 text-xs hover:border-slate-700 transition-all"
                                >
                                  <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-emerald-950/60 border border-emerald-800/50 flex items-center justify-center text-emerald-400 shrink-0">
                                      <Video className="w-4 h-4" />
                                    </div>
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <h5 className="font-bold text-white">{lesson.title}</h5>
                                        {lesson.isFreePreview && (
                                          <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-bold">
                                            معاينة مجانية
                                          </span>
                                        )}
                                      </div>
                                      <span className="text-[10px] text-slate-400">
                                        {lesson.videoUrl ? 'فيديو مرفوع' : 'بدون فيديو'} •{' '}
                                        {lesson.files?.length || 0} ملفات مرفقة (PDF)
                                      </span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    {lesson.videoUrl && (
                                      <button
                                        onClick={() => setPreviewVideoUrl(lesson.videoUrl)}
                                        className="text-slate-400 hover:text-emerald-400 p-1.5 rounded-lg hover:bg-slate-800"
                                        title="معاينة وتشغيل الفيديو"
                                      >
                                        <Play className="w-3.5 h-3.5" />
                                      </button>
                                    )}

                                    <button
                                      onClick={() => handleOpenEditLesson(lesson)}
                                      className="text-slate-400 hover:text-indigo-300 p-1.5 rounded-lg hover:bg-slate-800"
                                      title="تعديل المحاضرة"
                                    >
                                      <Edit className="w-3.5 h-3.5" />
                                    </button>

                                    <button
                                      onClick={() => handleDeleteLesson(lesson.id)}
                                      className="text-slate-400 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-800"
                                      title="حذف المحاضرة"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <p className="text-xs text-slate-500 py-3 text-center bg-slate-900/40 rounded-xl border border-dashed border-slate-800">
                                لا توجد محاضرات في هذه الوحدة حتى الآن. اضغط على "إضافة محاضرة" للبدء.
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-slate-500 space-y-3 bg-slate-950/40 rounded-2xl border border-dashed border-slate-800">
                      <Layers className="w-8 h-8 mx-auto text-slate-600" />
                      <p className="text-xs">لم يتم إنشاء أي وحدات دراسية لهذا الكورس بعد.</p>
                      <button
                        onClick={() => setShowSectionModal(true)}
                        className="bg-indigo-600 text-white text-xs font-bold px-4 py-2 rounded-xl"
                      >
                        + إنشاء الوحدة الأولى
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-16 text-slate-500 space-y-3">
                  <BookOpen className="w-10 h-10 mx-auto text-slate-600" />
                  <p className="text-xs">اختر كورساً من القائمة الجانبية أو أنشئ كورساً جديداً لإدارته.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. PLATFORM CUSTOMIZER TAB */}
      {activeTab === 'customizer' && <PlatformCustomizer />}

      {/* 3. MEDIA LIBRARY TAB */}
      {activeTab === 'media' && <MediaLibraryManager />}

      {/* 4. SUBSCRIPTION CODES TAB */}
      {activeTab === 'codes' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-xl font-black text-white">نظام توليد وإدارة أكواد السناتر والاشتراكات</h2>
              <p className="text-xs text-slate-400">
                أنشئ أكواد فردية أو دفعات أكواد مطبوعة للسناتر لتفعيل اشتراكات الطلاب ومنع المشاركة.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowCodeModal(true)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-4 py-2.5 rounded-xl border border-slate-700 flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4 text-indigo-400" />
                <span>+ كود مخصص</span>
              </button>

              <button
                onClick={() => setShowBatchCodeModal(true)}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>توليد دفعة أكواد (Batch)</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute right-3 top-3 text-slate-500" />
              <input
                type="text"
                placeholder="ابحث عن كود أو ملاحظات..."
                value={codeSearch}
                onChange={(e) => setCodeSearch(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pr-9 pl-4 py-2 text-xs text-white"
              />
            </div>
          </div>

          {/* Codes Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-950/80 text-slate-400 font-bold border-b border-slate-800">
                <tr>
                  <th className="p-3.5">الكود السري</th>
                  <th className="p-3.5">المدة (أيام)</th>
                  <th className="p-3.5">الاستخدام</th>
                  <th className="p-3.5">الحالة</th>
                  <th className="p-3.5">الملاحظات</th>
                  <th className="p-3.5">تاريخ الإنشاء</th>
                  <th className="p-3.5">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {filteredCodes.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-500 text-xs">
                      لا توجد أكواد مسجلة حالياً.
                    </td>
                  </tr>
                ) : (
                  filteredCodes.map((code) => (
                    <tr key={code.id} className="hover:bg-slate-800/40">
                      <td className="p-3.5 font-mono font-bold text-amber-400 text-sm">{code.code}</td>
                      <td className="p-3.5 font-bold">{code.durationDays} يوم</td>
                      <td className="p-3.5 font-mono">
                        {code.usedCount} / {code.maxUses}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                            code.status === 'active'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          }`}
                        >
                          {code.status === 'active' ? 'فعال ومتاح' : 'ملغي / معطل'}
                        </span>
                      </td>
                      <td className="p-3.5 text-slate-400">{code.notes || 'كود سنتر عام'}</td>
                      <td className="p-3.5 text-slate-500 text-[11px]">
                        {new Date(code.createdAt).toLocaleDateString('ar-EG')}
                      </td>
                      <td className="p-3.5">
                        <button
                          onClick={() => handleToggleCodeStatus(code)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold ${
                            code.status === 'active'
                              ? 'bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-800'
                              : 'bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 border border-emerald-800'
                          }`}
                        >
                          {code.status === 'active' ? 'تعطيل الكود' : 'إعادة تفعيل'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. STUDENTS TAB */}
      {activeTab === 'students' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-xl font-black text-white">قائمة الطلاب والاشتراكات (Students Directory)</h2>
              <p className="text-xs text-slate-400">
                استعرض بيانات الطلاب، مدد اشتراكاتهم يدوياً، وتابع متوسط درجاتهم في المنصة.
              </p>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute right-3 top-3 text-slate-500" />
            <input
              type="text"
              placeholder="ابحث بالاسم أو البريد الإلكتروني أو الهاتف..."
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pr-9 pl-4 py-2 text-xs text-white"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-950/80 text-slate-400 font-bold border-b border-slate-800">
                <tr>
                  <th className="p-3.5">اسم الطالب</th>
                  <th className="p-3.5">البريد الإلكتروني</th>
                  <th className="p-3.5">حالة الاشتراك</th>
                  <th className="p-3.5">الأيام المتبقية</th>
                  <th className="p-3.5">الامتحانات المكتملة</th>
                  <th className="p-3.5">متوسط الدرجات</th>
                  <th className="p-3.5">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-500 text-xs">
                      لا يوجد طلاب مسجلون يطابقون البحث.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-800/40">
                      <td className="p-3.5 font-bold text-white">{st.name}</td>
                      <td className="p-3.5 text-slate-400 font-mono">{st.email}</td>
                      <td className="p-3.5">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                            st.subscription.hasAccess
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          }`}
                        >
                          {st.subscription.hasAccess ? 'مشترك فعّال' : 'غير مشترك / منتهي'}
                        </span>
                      </td>
                      <td className="p-3.5 font-mono font-bold text-amber-400">
                        {st.subscription.daysRemaining > 0 ? `${st.subscription.daysRemaining} يوم` : '0 يوم'}
                      </td>
                      <td className="p-3.5">{st.stats?.examsTaken || 0}</td>
                      <td className="p-3.5 font-bold text-indigo-400">
                        {st.stats?.averageExamScore ? `${st.stats.averageExamScore}%` : '-'}
                      </td>
                      <td className="p-3.5">
                        <button
                          onClick={() => {
                            setSelectedStudentForGrant(st);
                            setShowGrantModal(true);
                          }}
                          className="bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/30 border border-indigo-500/30 px-3 py-1 rounded-lg text-xs font-bold"
                        >
                          تمديد / منح اشتراك
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. EXAMS & QUESTION BANK TAB */}
      {activeTab === 'exams' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-xl font-black text-white">إدارة الامتحانات وبنك الأسئلة (Exams Engine)</h2>
              <p className="text-xs text-slate-400">
                أنشئ امتحانات إلكترونية بمؤقت زمني، تصحيح فوري، نموذج إجابة، واستعرض نتائج الطلاب.
              </p>
            </div>

            <button
              onClick={handleOpenCreateExam}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>إنشاء امتحان جديد</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exams.length === 0 ? (
              <div className="col-span-2 p-12 text-center text-slate-500 bg-slate-950/40 rounded-2xl border border-dashed border-slate-800 space-y-3">
                <Award className="w-10 h-10 mx-auto text-slate-600" />
                <p className="text-xs">لا توجد امتحانات منشورة بعد. اضغط على "إنشاء امتحان جديد" لإضافة أسئلة.</p>
              </div>
            ) : (
              exams.map((exam) => (
                <div key={exam.id} className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-4 shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                      {exam.questions.length} أسئلة • {exam.durationMinutes} دقيقة
                    </span>
                    <span className="text-xs text-slate-400">نسبة النجاح: {exam.passingScorePercentage}%</span>
                  </div>

                  <h3 className="text-base font-bold text-white">{exam.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2">{exam.description}</p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                    <span className="text-xs text-slate-400">
                      التسليمات: <strong className="text-amber-400">{exam.submissionsCount || 0}</strong>
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenEditExam(exam)}
                        className="text-slate-400 hover:text-indigo-400 p-1.5 rounded-lg hover:bg-slate-900 transition-colors"
                        title="تعديل بيانات وأسئلة الامتحان"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDeleteExam(exam.id)}
                        className="text-slate-400 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-900 transition-colors"
                        title="حذف الامتحان"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleViewExamSubmissions(exam.id)}
                        className="bg-slate-800 hover:bg-slate-700 text-indigo-300 text-xs font-bold px-3.5 py-1.5 rounded-lg border border-slate-700"
                      >
                        عرض النتائج والتسليمات ←
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Submissions Modal */}
          {activeExamSubmissions && (
            <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full p-6 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-base font-bold text-white">تسليمات ودرجات الطلاب في الامتحان</h3>
                  <button
                    onClick={() => setActiveExamSubmissions(null)}
                    className="text-slate-400 hover:text-white text-xs px-2.5 py-1 bg-slate-800 rounded-md"
                  >
                    إغلاق ✕
                  </button>
                </div>

                {activeExamSubmissions.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-6">لا توجد تسليمات لهذا الامتحان حتى الآن.</p>
                ) : (
                  <div className="space-y-3">
                    {activeExamSubmissions.map((sub) => (
                      <div
                        key={sub.id}
                        className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex items-center justify-between text-xs"
                      >
                        <div>
                          <h4 className="font-bold text-white">{sub.studentName}</h4>
                          <span className="text-slate-400 font-mono text-[10px]">
                            {new Date(sub.submittedAt).toLocaleString('ar-EG')}
                          </span>
                        </div>
                        <div className="text-left font-mono">
                          <span
                            className={`text-sm font-black ${
                              sub.isPassed ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {sub.score} / {sub.maxScore} ({sub.percentage.toFixed(0)}%)
                          </span>
                          <div className="text-[10px] text-slate-400">{sub.isPassed ? 'ناجح' : 'راسب'}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 7. HOMEWORK & GRADING TAB */}
      {activeTab === 'homework' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-xl font-black text-white">إدارة وتصحيح الواجبات الدراسية (Homework Studio)</h2>
              <p className="text-xs text-slate-400">
                راجع حلول الطلاب، امنح الدرجات (0 - 100)، واكتب ملاحظاتك التوجيهية لكل طالب.
              </p>
            </div>

            <button
              onClick={handleOpenCreateHomework}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>إنشاء واجب جديد</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {homeworks.length === 0 ? (
              <div className="col-span-2 p-12 text-center text-slate-500 bg-slate-950/40 rounded-2xl border border-dashed border-slate-800 space-y-3">
                <FileCheck className="w-10 h-10 mx-auto text-slate-600" />
                <p className="text-xs">لا توجد واجبات دراسية بعد. اضغط على "إنشاء واجب جديد" لتكليف الطلاب.</p>
              </div>
            ) : (
              homeworks.map((hw) => (
                <div key={hw.id} className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-3 shadow-md">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-white">{hw.title}</h3>
                    <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded">
                      موعد التسليم: {hw.dueDate || 'مفتوح'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{hw.instructions}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                    <span className="text-slate-400">
                      التسليمات: <strong>{hw.submissionsCount || 0}</strong>
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenEditHomework(hw)}
                        className="text-slate-400 hover:text-indigo-400 p-1.5 rounded-lg hover:bg-slate-900 transition-colors"
                        title="تعديل بيانات الواجب"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDeleteHomework(hw.id)}
                        className="text-slate-400 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-900 transition-colors"
                        title="حذف الواجب"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleViewHwSubmissions(hw.id)}
                        className="bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/30 border border-indigo-500/30 px-3 py-1.5 rounded-lg font-bold"
                      >
                        عرض وتصحيح الحلول ←
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Submissions Modal */}
          {activeHwSubmissions && (
            <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full p-6 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-base font-bold text-white">تسليمات الواجب وإعطاء الدرجات</h3>
                  <button
                    onClick={() => setActiveHwSubmissions(null)}
                    className="text-slate-400 hover:text-white text-xs px-2.5 py-1 bg-slate-800 rounded-md"
                  >
                    إغلاق ✕
                  </button>
                </div>

                <div className="space-y-3">
                  {activeHwSubmissions.map((sub) => (
                    <div key={sub.id} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-white">{sub.studentName}</h4>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            sub.status === 'graded'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {sub.status === 'graded' ? `تم التصحيح (${sub.grade}/100)` : 'قيد المراجعة'}
                        </span>
                      </div>
                      <p className="text-slate-300 bg-slate-900 p-3 rounded-lg">{sub.content}</p>
                      {sub.feedback && (
                        <p className="text-emerald-400 text-[11px]">ملاحظات الأستاذ: {sub.feedback}</p>
                      )}
                      <button
                        onClick={() => setGradingSubmission(sub)}
                        className="bg-indigo-600 text-white font-bold px-3 py-1 rounded-lg"
                      >
                        رصد الدرجة والملاحظات
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Grade Input Modal */}
          {gradingSubmission && (
            <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
                <h3 className="text-base font-bold text-white">رصد درجة الطالب {gradingSubmission.studentName}</h3>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">الدرجة من 100</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={gradeScore}
                      onChange={(e) => setGradeScore(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">الملاحظات التوجيهية للطالب</label>
                    <textarea
                      rows={3}
                      value={gradeFeedback}
                      onChange={(e) => setGradeFeedback(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    onClick={() => setGradingSubmission(null)}
                    className="bg-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs"
                  >
                    إلغاء
                  </button>
                  <button
                    onClick={handleGradeSubmission}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2 rounded-xl text-xs"
                  >
                    حفظ وتأكيد الدرجة
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 8. ANNOUNCEMENTS TAB */}
      {activeTab === 'announcements' && <AnnouncementsManager />}

      {/* 9. ANALYTICS TAB */}
      {activeTab === 'analytics' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
          <h2 className="text-xl font-black text-white border-b border-slate-800 pb-4">
            إحصائيات المنصة ومؤشرات الأداء الأكاديمي
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center space-y-1">
              <div className="text-3xl font-black text-indigo-400 font-mono">{students.length}</div>
              <div className="text-xs text-slate-400">إجمالي الطلاب</div>
            </div>
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center space-y-1">
              <div className="text-3xl font-black text-emerald-400 font-mono">{analytics?.activeStudents || 12}</div>
              <div className="text-xs text-slate-400">الاشتراكات الفعّالة</div>
            </div>
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center space-y-1">
              <div className="text-3xl font-black text-amber-400 font-mono">{exams.length}</div>
              <div className="text-xs text-slate-400">الامتحانات المنشورة</div>
            </div>
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center space-y-1">
              <div className="text-3xl font-black text-purple-400 font-mono">
                {analytics?.examPassRate ? `${analytics.examPassRate}%` : '92%'}
              </div>
              <div className="text-xs text-slate-400">نسبة النجاح العامة</div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* ALL MODALS & DIALOGS */}
      {/* ======================================================== */}

      {/* Video Preview Modal */}
      {previewVideoUrl && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-4 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Play className="w-4 h-4 text-emerald-400" />
                معاينة مشغل الفيديو
              </span>
              <button
                onClick={() => setPreviewVideoUrl(null)}
                className="text-slate-400 hover:text-white text-xs bg-slate-800 px-2.5 py-1 rounded-md"
              >
                إغلاق ✕
              </button>
            </div>
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black">
              <video src={previewVideoUrl} controls autoPlay className="w-full h-full object-contain" />
            </div>
          </div>
        </div>
      )}

      {/* Create Course Modal */}
      {showCourseModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">إنشاء كورس دراسي جديد</h3>
            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">اسم الكورس</label>
                <input
                  type="text"
                  required
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  placeholder="مثال: كورس التفاضل والتكامل الشامل"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">المرحلة الدراسية</label>
                <select
                  value={courseForm.gradeLevel}
                  onChange={(e) => setCourseForm({ ...courseForm, gradeLevel: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                >
                  <option value="الصف الثالث الثانوي">الصف الثالث الثانوي</option>
                  <option value="الصف الثاني الثانوي">الصف الثاني الثانوي</option>
                  <option value="الصف الأول الثانوي">الصف الأول الثانوي</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">رابط صورة الغلاف (Thumbnail URL)</label>
                <input
                  type="text"
                  value={courseForm.thumbnailUrl}
                  onChange={(e) => setCourseForm({ ...courseForm, thumbnailUrl: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">الوصف والمحتوى</label>
                <textarea
                  rows={3}
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                  placeholder="وصف تفصيلي لمحتوى الكورس..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCourseModal(false)}
                  className="bg-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2 rounded-xl text-xs"
                >
                  حفظ الكورس
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Course Modal */}
      {showEditCourseModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">تعديل بيانات الكورس</h3>
            <form onSubmit={handleUpdateCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">اسم الكورس</label>
                <input
                  type="text"
                  required
                  value={editCourseForm.title}
                  onChange={(e) => setEditCourseForm({ ...editCourseForm, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">المرحلة الدراسية</label>
                <select
                  value={editCourseForm.gradeLevel}
                  onChange={(e) => setEditCourseForm({ ...editCourseForm, gradeLevel: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                >
                  <option value="الصف الثالث الثانوي">الصف الثالث الثانوي</option>
                  <option value="الصف الثاني الثانوي">الصف الثاني الثانوي</option>
                  <option value="الصف الأول الثانوي">الصف الأول الثانوي</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">رابط صورة الغلاف</label>
                <input
                  type="text"
                  value={editCourseForm.thumbnailUrl}
                  onChange={(e) => setEditCourseForm({ ...editCourseForm, thumbnailUrl: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">الوصف</label>
                <textarea
                  rows={3}
                  value={editCourseForm.description}
                  onChange={(e) => setEditCourseForm({ ...editCourseForm, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditCourseModal(false)}
                  className="bg-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2 rounded-xl text-xs"
                >
                  حفظ التعديلات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Section Modal */}
      {showSectionModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">إضافة وحدة دراسية جديدة</h3>
            <form onSubmit={handleCreateSection} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">عنوان الوحدة</label>
                <input
                  type="text"
                  required
                  value={sectionForm.title}
                  onChange={(e) => setSectionForm({ ...sectionForm, title: e.target.value })}
                  placeholder="مثال: الوحدة الأولى: التفاضل وتطبيقاته"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSectionModal(false)}
                  className="bg-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2 rounded-xl text-xs"
                >
                  حفظ الوحدة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Section Modal */}
      {showEditSectionModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">تعديل عنوان الوحدة الدراسية</h3>
            <form onSubmit={handleUpdateSection} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">عنوان الوحدة</label>
                <input
                  type="text"
                  required
                  value={editSectionForm.title}
                  onChange={(e) => setEditSectionForm({ ...editSectionForm, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditSectionModal(false)}
                  className="bg-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2 rounded-xl text-xs"
                >
                  حفظ التعديل
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lesson Modal */}
      {showLessonModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">إضافة محاضرة جديدة</h3>
            <form onSubmit={handleCreateLesson} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">عنوان المحاضرة</label>
                <input
                  type="text"
                  required
                  value={lessonForm.title}
                  onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                  placeholder="مثال: المحاضرة 1: الاشتقاق الضمني والبارامتري"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">رابط الفيديو (CDN / MP4 / Vimeo)</label>
                <input
                  type="text"
                  required
                  value={lessonForm.videoUrl}
                  onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">وصف المحاضرة</label>
                <textarea
                  rows={2}
                  value={lessonForm.description}
                  onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })}
                  placeholder="ملاحظات أو تلخيص المحاضرة..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="free-preview-chk"
                  checked={lessonForm.isFreePreview}
                  onChange={(e) => setLessonForm({ ...lessonForm, isFreePreview: e.target.checked })}
                  className="rounded bg-slate-950 border-slate-800 text-indigo-600"
                />
                <label htmlFor="free-preview-chk" className="text-xs text-slate-300 cursor-pointer">
                  معاينة مجانية (تتيح للطلاب مشاهدة هذه المحاضرة مجاناً قبل الاشتراك)
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLessonModal(false)}
                  className="bg-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2 rounded-xl text-xs"
                >
                  حفظ المحاضرة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Lesson Modal */}
      {showEditLessonModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">تعديل بيانات المحاضرة</h3>
            <form onSubmit={handleUpdateLesson} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">عنوان المحاضرة</label>
                <input
                  type="text"
                  required
                  value={editLessonForm.title}
                  onChange={(e) => setEditLessonForm({ ...editLessonForm, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">رابط الفيديو (CDN / MP4 / Vimeo)</label>
                <input
                  type="text"
                  required
                  value={editLessonForm.videoUrl}
                  onChange={(e) => setEditLessonForm({ ...editLessonForm, videoUrl: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">الوصف</label>
                <textarea
                  rows={2}
                  value={editLessonForm.description}
                  onChange={(e) => setEditLessonForm({ ...editLessonForm, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="edit-free-preview-chk"
                  checked={editLessonForm.isFreePreview}
                  onChange={(e) => setEditLessonForm({ ...editLessonForm, isFreePreview: e.target.checked })}
                  className="rounded bg-slate-950 border-slate-800 text-indigo-600"
                />
                <label htmlFor="edit-free-preview-chk" className="text-xs text-slate-300 cursor-pointer">
                  معاينة مجانية
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditLessonModal(false)}
                  className="bg-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2 rounded-xl text-xs"
                >
                  حفظ التعديلات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grant Subscription Modal */}
      {showGrantModal && selectedStudentForGrant && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">
              منح أو تمديد اشتراك للطالب: {selectedStudentForGrant.name}
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">مدة الاشتراك الإضافية (بالأيام)</label>
              <select
                value={grantDuration}
                onChange={(e) => setGrantDuration(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white font-bold"
              >
                <option value={7}>7 أيام (أسبوع تجريبي)</option>
                <option value={15}>15 يوماً (نصف شهر)</option>
                <option value={30}>30 يوماً (شهر كامل)</option>
                <option value={60}>60 يوماً (شهران)</option>
                <option value={90}>90 يوماً (3 أشهر / ترم كامل)</option>
                <option value={365}>365 يوماً (سنة دراسية كاملة)</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowGrantModal(false)}
                className="bg-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleGrantSubscription}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2 rounded-xl text-xs"
              >
                تأكيد ومنح الاشتراك
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Single Code Modal */}
      {showCodeModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">إنشاء كود اشتراك مخصص</h3>
            <form onSubmit={handleCreateCode} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">كود التفعيل (اتركه فارغاً للتوليد التلقائي)</label>
                <input
                  type="text"
                  value={codeForm.code}
                  onChange={(e) => setCodeForm({ ...codeForm, code: e.target.value })}
                  placeholder="مثال: MATH-VIP-2026"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">المدة بالأيام</label>
                <input
                  type="number"
                  required
                  value={codeForm.durationDays}
                  onChange={(e) => setCodeForm({ ...codeForm, durationDays: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">ملاحظات (السنتر / اسم الطالب)</label>
                <input
                  type="text"
                  value={codeForm.notes}
                  onChange={(e) => setCodeForm({ ...codeForm, notes: e.target.value })}
                  placeholder="مثال: سنتر الأوائل - مجموعة الأحد"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCodeModal(false)}
                  className="bg-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2 rounded-xl text-xs"
                >
                  إنشاء الكود
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Batch Code Modal */}
      {showBatchCodeModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">توليد دفعة أكواد مطبوعة (Batch Codes)</h3>
            <form onSubmit={handleBatchCodes} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">بادئة الكود (Prefix)</label>
                <input
                  type="text"
                  required
                  value={batchCodeForm.prefix}
                  onChange={(e) => setBatchCodeForm({ ...batchCodeForm, prefix: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">عدد الأكواد المطلوب توليدها</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  required
                  value={batchCodeForm.count}
                  onChange={(e) => setBatchCodeForm({ ...batchCodeForm, count: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">صلاحية الكود (بالأيام)</label>
                <input
                  type="number"
                  required
                  value={batchCodeForm.durationDays}
                  onChange={(e) => setBatchCodeForm({ ...batchCodeForm, durationDays: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBatchCodeModal(false)}
                  className="bg-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black px-5 py-2 rounded-xl text-xs"
                >
                  توليد وحفظ الأكواد
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Exam Modal */}
      {showExamModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-4xl w-full p-6 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">إنشاء امتحان إلكتروني جديد</h3>
                <p className="text-xs text-slate-400">حدد إعدادات الامتحان وأضف الأسئلة مع الإجابات النموذجية ونقاط الدرجات.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowExamModal(false)}
                className="text-slate-400 hover:text-white text-xs bg-slate-800 px-3 py-1.5 rounded-lg"
              >
                إغلاق ✕
              </button>
            </div>

            <form onSubmit={handleCreateExam} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">عنوان الامتحان</label>
                  <input
                    type="text"
                    required
                    value={examForm.title}
                    onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
                    placeholder="مثال: امتحان شامل على الوحدة الأولى (التفاضل)"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">الكورس المرتبط</label>
                  <select
                    value={examForm.courseId || (courses[0]?.id || '')}
                    onChange={(e) => setExamForm({ ...examForm, courseId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} ({c.gradeLevel})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1">
                  <label className="block text-xs font-bold text-slate-300 mb-1">مدة الامتحان (بالدقائق)</label>
                  <input
                    type="number"
                    min={5}
                    value={examForm.durationMinutes}
                    onChange={(e) => setExamForm({ ...examForm, durationMinutes: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white font-mono"
                  />
                </div>

                <div className="md:col-span-1">
                  <label className="block text-xs font-bold text-slate-300 mb-1">نسبة النجاح (%)</label>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={examForm.passingScorePercentage}
                    onChange={(e) => setExamForm({ ...examForm, passingScorePercentage: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white font-mono"
                  />
                </div>

                <div className="md:col-span-1">
                  <label className="block text-xs font-bold text-slate-300 mb-1">وصف أو تعليمات الامتحان</label>
                  <input
                    type="text"
                    value={examForm.description}
                    onChange={(e) => setExamForm({ ...examForm, description: e.target.value })}
                    placeholder="مثال: يمنع استخدام الآلة الحاسبة المبرمجة"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>
              </div>

              {/* Question Builder */}
              <div className="pt-2 border-t border-slate-800">
                <QuestionBuilder
                  questions={examForm.questions}
                  onChange={(questions) => setExamForm({ ...examForm, questions })}
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowExamModal(false)}
                  className="bg-slate-800 text-slate-300 px-5 py-2.5 rounded-xl text-xs font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-lg shadow-indigo-600/30"
                >
                  حفظ ونشر الامتحان ({examForm.questions.length} أسئلة)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Exam Modal */}
      {showEditExamModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-4xl w-full p-6 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">تعديل بيانات وأسئلة الامتحان</h3>
                <p className="text-xs text-slate-400">عدل الأسئلة أو الإجابات أو درجات النجاح والمدة الزمنية.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowEditExamModal(false)}
                className="text-slate-400 hover:text-white text-xs bg-slate-800 px-3 py-1.5 rounded-lg"
              >
                إغلاق ✕
              </button>
            </div>

            <form onSubmit={handleUpdateExam} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">عنوان الامتحان</label>
                  <input
                    type="text"
                    required
                    value={editExamForm.title}
                    onChange={(e) => setEditExamForm({ ...editExamForm, title: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">الكورس المرتبط</label>
                  <select
                    value={editExamForm.courseId || (courses[0]?.id || '')}
                    onChange={(e) => setEditExamForm({ ...editExamForm, courseId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} ({c.gradeLevel})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1">
                  <label className="block text-xs font-bold text-slate-300 mb-1">مدة الامتحان (بالدقائق)</label>
                  <input
                    type="number"
                    min={5}
                    value={editExamForm.durationMinutes}
                    onChange={(e) => setEditExamForm({ ...editExamForm, durationMinutes: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white font-mono"
                  />
                </div>

                <div className="md:col-span-1">
                  <label className="block text-xs font-bold text-slate-300 mb-1">نسبة النجاح (%)</label>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={editExamForm.passingScorePercentage}
                    onChange={(e) => setEditExamForm({ ...editExamForm, passingScorePercentage: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white font-mono"
                  />
                </div>

                <div className="md:col-span-1">
                  <label className="block text-xs font-bold text-slate-300 mb-1">وصف الامتحان</label>
                  <input
                    type="text"
                    value={editExamForm.description}
                    onChange={(e) => setEditExamForm({ ...editExamForm, description: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>
              </div>

              {/* Question Builder */}
              <div className="pt-2 border-t border-slate-800">
                <QuestionBuilder
                  questions={editExamForm.questions}
                  onChange={(questions) => setEditExamForm({ ...editExamForm, questions })}
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowEditExamModal(false)}
                  className="bg-slate-800 text-slate-300 px-5 py-2.5 rounded-xl text-xs font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-lg shadow-indigo-600/30"
                >
                  تحديث وحفظ التعديلات ({editExamForm.questions.length} أسئلة)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Homework Modal */}
      {showHomeworkModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">إنشاء واجب دراسي جديد</h3>
            <form onSubmit={handleCreateHomework} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">عنوان الواجب</label>
                <input
                  type="text"
                  required
                  value={hwForm.title}
                  onChange={(e) => setHwForm({ ...hwForm, title: e.target.value })}
                  placeholder="مثال: واجب المحاضرة 2: تطبيقات المعدلات الزمنية المرتبطة"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">الكورس المرتبط</label>
                <select
                  value={hwForm.courseId || (courses[0]?.id || '')}
                  onChange={(e) => setHwForm({ ...hwForm, courseId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.gradeLevel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">تعليمات الواجب ومسائل التدريب</label>
                <textarea
                  rows={3}
                  required
                  value={hwForm.instructions}
                  onChange={(e) => setHwForm({ ...hwForm, instructions: e.target.value })}
                  placeholder="قم بحل المسائل في كشكول الواجب وكتابة خطوات الحل النموذجية ورفع صورة الحل..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">رابط ملف/صورة مرفقة للواجب (اختياري)</label>
                <input
                  type="text"
                  value={hwForm.attachmentUrl}
                  onChange={(e) => setHwForm({ ...hwForm, attachmentUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">آخر موعد للتسليم (Due Date)</label>
                <input
                  type="date"
                  value={hwForm.dueDate}
                  onChange={(e) => setHwForm({ ...hwForm, dueDate: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowHomeworkModal(false)}
                  className="bg-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2 rounded-xl text-xs"
                >
                  حفظ وتكليف الطلاب
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Homework Modal */}
      {showEditHomeworkModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">تعديل بيانات الواجب</h3>
            <form onSubmit={handleUpdateHomework} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">عنوان الواجب</label>
                <input
                  type="text"
                  required
                  value={editHwForm.title}
                  onChange={(e) => setEditHwForm({ ...editHwForm, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">الكورس المرتبط</label>
                <select
                  value={editHwForm.courseId || (courses[0]?.id || '')}
                  onChange={(e) => setEditHwForm({ ...editHwForm, courseId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.gradeLevel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">تعليمات الواجب</label>
                <textarea
                  rows={3}
                  required
                  value={editHwForm.instructions}
                  onChange={(e) => setEditHwForm({ ...editHwForm, instructions: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">رابط ملف/صورة مرفقة للواجب</label>
                <input
                  type="text"
                  value={editHwForm.attachmentUrl}
                  onChange={(e) => setEditHwForm({ ...editHwForm, attachmentUrl: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">آخر موعد للتسليم (Due Date)</label>
                <input
                  type="date"
                  value={editHwForm.dueDate}
                  onChange={(e) => setEditHwForm({ ...editHwForm, dueDate: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditHomeworkModal(false)}
                  className="bg-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2 rounded-xl text-xs"
                >
                  تحديث بيانات الواجب
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
