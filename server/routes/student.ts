import express, { Response } from 'express';
import { db } from '../db';
import { authenticateToken, AuthRequest } from '../auth';

const router = express.Router();

// Helper to resolve student tenantId
function getStudentTenantId(req: AuthRequest): string {
  if (req.user?.tenantId) return req.user.tenantId;
  const headerSlug = (req.headers['x-tenant-slug'] as string) || (req.query.tenantSlug as string) || (req.query.slug as string);
  if (headerSlug) {
    const t = db.getTenantBySlug(headerSlug);
    if (t) return t.id;
  }
  // Default to active or first tenant
  const defaultTenant = db.getTenants().find((t) => t.status === 'active') || db.getTenants()[0];
  return defaultTenant ? defaultTenant.id : '';
}

// 1. Tenant Public Info
router.get('/tenant-info', (req: AuthRequest, res: Response) => {
  const slug = (req.query.slug as string) || (req.headers['x-tenant-slug'] as string) || '';
  let tenant = db.getTenantBySlug(slug) || db.getTenants().find((t) => t.status === 'active') || db.getTenants()[0];
  const settings = db.getSettings();

  if (!tenant) {
    // If absolutely no tenants exist in DB, create/return a default tenant
    tenant = db.createTenant({
      slug: 'ahmed',
      name: 'منصة مستر أحمد التعليمية',
      teacherName: 'أحمد محمد',
      teacherEmail: 'mr.ahmed@eduplatform.com',
      teacherPhone: '01012345678',
      subject: 'الرياضيات',
      bio: 'خبير تدريس مادة الرياضيات للمرحلة الثانوية لأكثر من 15 عاماً ومعد أوائل الجمهورية.',
      themeColor: '#6366f1',
      status: 'active',
      logoUrl: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=120&auto=format&fit=crop&q=80',
      bannerUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1200&auto=format&fit=crop&q=80',
    });
  }

  const courses = db.getCourses(tenant.id).filter((c) => c.status === 'published');

  return res.json({
    success: true,
    tenant,
    coursesCount: courses.length,
    superAdmin: {
      name: settings.superAdminName,
      title: settings.superAdminTitle,
      phone: settings.superAdminPhone,
      platformName: settings.platformName,
    },
  });
});

// 2. Courses with student access status
router.get('/courses', (req: AuthRequest, res: Response) => {
  const tenantId = getStudentTenantId(req);
  let courses = db.getCourses(tenantId).filter((c) => c.status === 'published');

  let studentId: string | null = null;
  let student = null;
  const authHeader = req.headers['authorization'];
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const decoded = req.user; // if authenticated
      if (decoded) {
        studentId = decoded.id;
        student = db.getUserById(studentId);
      }
    } catch (e) {}
  }

  // Filter courses by student's grade level if specified and student is logged in
  const requestedGrade = req.query.grade as string;
  if (requestedGrade && requestedGrade !== 'all') {
    courses = courses.filter((c) => c.gradeLevel === requestedGrade);
  } else if (student && student.role === 'student' && student.gradeLevel && req.query.all !== 'true') {
    const studentGrade = student.gradeLevel.trim();
    // Filter matching student's grade level or universal courses
    const matchingCourses = courses.filter(
      (c) =>
        !c.gradeLevel ||
        c.gradeLevel === 'الكل' ||
        c.gradeLevel.trim() === studentGrade ||
        c.gradeLevel.includes(studentGrade) ||
        studentGrade.includes(c.gradeLevel)
    );
    // If matching courses found, use them, otherwise return all courses with student grade highlighted
    if (matchingCourses.length > 0) {
      courses = matchingCourses;
    }
  }

  const coursesWithAccess = courses.map((c) => {
    const sections = db.getSections(c.id);
    const lessons = db.getLessons(c.id);
    const accessInfo = studentId ? db.checkStudentSubscription(tenantId, studentId, c.id) : { hasAccess: false, daysRemaining: 0, expiresAt: null };

    return {
      ...c,
      sectionsCount: sections.length,
      lessonsCount: lessons.length,
      hasAccess: accessInfo.hasAccess,
      daysRemaining: accessInfo.daysRemaining,
      expiresAt: accessInfo.expiresAt,
    };
  });

  return res.json({
    success: true,
    courses: coursesWithAccess,
    studentGradeLevel: student?.gradeLevel || null,
  });
});

// 3. Course Full Details & Lessons
router.get('/courses/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const course = db.getCourseById(id);
  if (!course) return res.status(404).json({ success: false, error: 'الكورس غير موجود.' });

  const tenantId = course.tenantId;
  const studentId = req.user?.id;

  const accessInfo = studentId ? db.checkStudentSubscription(tenantId, studentId, course.id) : { hasAccess: false, daysRemaining: 0, expiresAt: null };

  const sections = db.getSections(course.id);
  const lessons = db.getLessons(course.id);
  const exams = db.getExams(tenantId, course.id);
  const homeworks = db.getHomeworks(tenantId, course.id);
  const studentProgress = studentId ? db.getProgress(tenantId, studentId) : [];

  // Assemble sections with lessons
  const structured = sections.map((sec) => {
    const secLessons = lessons.filter((l) => l.sectionId === sec.id).map((l) => {
      const prog = studentProgress.find((p) => p.lessonId === l.id);
      return {
        ...l,
        // If student does not have active subscription, mask the raw video URL to protect teacher content
        videoUrl: accessInfo.hasAccess ? l.videoUrl : '',
        files: accessInfo.hasAccess ? l.files : [],
        isCompleted: prog ? prog.completed : false,
        watchTimeSeconds: prog ? prog.watchTimeSeconds : 0,
      };
    });
    return {
      ...sec,
      lessons: secLessons,
    };
  });

  return res.json({
    success: true,
    course,
    hasAccess: accessInfo.hasAccess,
    daysRemaining: accessInfo.daysRemaining,
    expiresAt: accessInfo.expiresAt,
    sections: structured,
    exams: exams.map((e) => ({
      id: e.id,
      title: e.title,
      description: e.description,
      durationMinutes: e.durationMinutes,
      questionsCount: e.questions.length,
      passingScorePercentage: e.passingScorePercentage,
    })),
    homeworks,
  });
});

// 4. ATOMIC REDEEM SUBSCRIPTION CODE (Race-Condition & Double-Use Protected)
router.post('/redeem-code', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { code, tenantSlug } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, error: 'يرجى إدخال كود الاشتراك.' });
    }

    let tenantId = req.user!.tenantId;
    if (!tenantId && tenantSlug) {
      const t = db.getTenantBySlug(tenantSlug);
      if (t) tenantId = t.id;
    }
    if (!tenantId) {
      tenantId = getStudentTenantId(req);
    }

    const studentId = req.user!.id;
    const studentName = req.user!.name;

    const result = await db.atomicRedeemCode(tenantId, code, studentId, studentName);
    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    return res.json({
      success: true,
      message: result.message,
      durationDays: result.durationDays,
      expiresAt: result.expiresAt,
    });
  } catch (err: any) {
    console.error('Redemption error:', err);
    return res.status(500).json({ success: false, error: 'حدث خطأ غير متوقع أثناء تفعيل الكود، حاول مرة أخرى.' });
  }
});

// 5. Update Lesson Progress
router.post('/lessons/:id/progress', authenticateToken, (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { courseId, completed = false, watchTimeSeconds = 0 } = req.body;
  const tenantId = req.user!.tenantId || getStudentTenantId(req);
  const studentId = req.user!.id;

  const progress = db.updateLessonProgress(
    tenantId,
    studentId,
    courseId,
    id,
    Boolean(completed),
    Number(watchTimeSeconds) || 0
  );

  return res.json({ success: true, progress });
});

// 6. Interactive Exam - Load Exam Questions (Sanitized: Correct answers hidden during exam)
router.get('/exams/:id', authenticateToken, (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const exam = db.getExamById(id);
  if (!exam) return res.status(404).json({ success: false, error: 'الامتحان غير موجود.' });

  const tenantId = exam.tenantId;
  const studentId = req.user!.id;

  // Check subscription access
  const access = db.checkStudentSubscription(tenantId, studentId, exam.courseId);
  if (!access.hasAccess) {
    return res.status(403).json({
      success: false,
      error: 'عفواً، لا يمكنك دخول الامتحان لعدم وجود اشتراك فعال. يرجى إدخال كود الاشتراك أولاً.',
      needsSubscription: true,
    });
  }

  // Check previous submissions
  const previousSubmissions = db.getExamSubmissions(tenantId, exam.id, studentId);
  if (!exam.allowRetake && previousSubmissions.length > 0) {
    return res.status(403).json({
      success: false,
      error: 'لقد أديت هذا الامتحان مسبقاً ولا يُسمح بإعادة المحاولة.',
      alreadySubmitted: true,
      submission: previousSubmissions[0],
    });
  }

  // Load saved draft if exists
  const draft = db.getExamDraft(tenantId, exam.id, studentId);

  // Sanitize questions (strip correctAnswer and explanation for active test taker)
  const sanitizedQuestions = exam.questions.map((q) => ({
    id: q.id,
    type: q.type,
    text: q.text,
    imageUrl: q.imageUrl,
    options: q.options,
    points: q.points,
  }));

  return res.json({
    success: true,
    exam: {
      id: exam.id,
      title: exam.title,
      description: exam.description,
      durationMinutes: exam.durationMinutes,
      passingScorePercentage: exam.passingScorePercentage,
      questions: sanitizedQuestions,
      maxAttempts: exam.maxAttempts,
      attemptsCount: previousSubmissions.length,
    },
    draft: draft
      ? {
          answers: draft.answers,
          remainingSeconds: draft.remainingSeconds,
          lastAutosavedAt: draft.lastAutosavedAt,
        }
      : null,
  });
});

// 7. Exam Live Autosave (Continuous Draft sync on network/interval)
router.post('/exams/:id/autosave', authenticateToken, (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { answers = {}, remainingSeconds = 0 } = req.body;
  const tenantId = req.user!.tenantId || getStudentTenantId(req);
  const studentId = req.user!.id;

  const draft = db.saveExamDraft(tenantId, id, studentId, answers, Number(remainingSeconds) || 0);

  return res.json({
    success: true,
    lastAutosavedAt: draft.lastAutosavedAt,
    message: 'تم الحفظ تلقائياً',
  });
});

// 8. Exam Submit (Atomic Transaction + Idempotency Double-Click Protection + Auto-Grader)
router.post('/exams/:id/submit', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { answers = {}, timeSpentSeconds = 0, idempotencyKey } = req.body;
    const tenantId = req.user!.tenantId || getStudentTenantId(req);
    const studentId = req.user!.id;
    const studentName = req.user!.name;

    const result = await db.atomicSubmitExam(
      tenantId,
      id,
      studentId,
      studentName,
      answers,
      Number(timeSpentSeconds) || 0,
      idempotencyKey
    );

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    return res.json({
      success: true,
      submission: result.submission,
      isDuplicate: result.isDuplicate,
      message: result.submission?.isPassed
        ? `تهانينا! لقد اجتزت الامتحان بنجاح بنسبة ${result.submission.percentage}% 🎉`
        : `لقد أنهيت الامتحان بنسبة ${result.submission?.percentage}%. يمكنك مراجعة الإجابات ونموذج الإجابة.`,
    });
  } catch (err: any) {
    console.error('Exam submission error:', err);
    return res.status(500).json({ success: false, error: 'حدث خطأ غير متوقع أثناء تسليم الامتحان.' });
  }
});

// 9. Exam Submissions History & Review
router.get('/exams/:id/my-submissions', authenticateToken, (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const tenantId = req.user!.tenantId || getStudentTenantId(req);
  const studentId = req.user!.id;

  const submissions = db.getExamSubmissions(tenantId, id, studentId);
  return res.json({ success: true, submissions: submissions.reverse() });
});

// 10. Homework Submit
router.post('/homework/:id/submit', authenticateToken, (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { content, fileUrl } = req.body;
  if (!content && !fileUrl) {
    return res.status(400).json({ success: false, error: 'يرجى كتابة نص الحل أو إرفاق ملف الواجب.' });
  }

  const tenantId = req.user!.tenantId || getStudentTenantId(req);
  const studentId = req.user!.id;
  const studentName = req.user!.name;

  const submission = db.submitHomework(tenantId, id, studentId, studentName, content || '', fileUrl);

  return res.json({
    success: true,
    submission,
    message: 'تم تسليم الواجب بنجاح! سيقوم المدرس بمراجعته وإرسال التقييم.',
  });
});

// 11. Student Permanent Transcript & Progress (Never deleted on expiry)
router.get('/my-grades', authenticateToken, (req: AuthRequest, res: Response) => {
  const tenantId = req.user!.tenantId || getStudentTenantId(req);
  const studentId = req.user!.id;

  const examSubmissions = db.getExamSubmissions(tenantId, undefined, studentId);
  const hwSubmissions = db.getHomeworkSubmissions(tenantId, undefined, studentId);
  const progress = db.getProgress(tenantId, studentId);
  const subscription = db.checkStudentSubscription(tenantId, studentId);

  return res.json({
    success: true,
    examSubmissions: examSubmissions.reverse(),
    homeworkSubmissions: hwSubmissions.reverse(),
    completedLessonsCount: progress.filter((p) => p.completed).length,
    subscription,
  });
});

// 12. Announcements for Student
router.get('/announcements', (req: AuthRequest, res: Response) => {
  const tenantId = getStudentTenantId(req);
  const announcements = db.getAnnouncements(tenantId);
  return res.json({ success: true, announcements });
});

// 13. Notifications for Student
router.get('/notifications', authenticateToken, (req: AuthRequest, res: Response) => {
  const tenantId = req.user!.tenantId || getStudentTenantId(req);
  const studentId = req.user!.id;
  const notifications = db.getNotifications(tenantId, studentId);
  return res.json({ success: true, notifications });
});

router.post('/notifications/:id/read', authenticateToken, (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const notif = db.markNotificationRead(id);
  return res.json({ success: true, notification: notif });
});

export default router;
