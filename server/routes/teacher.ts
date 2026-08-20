import express, { Response } from 'express';
import crypto from 'crypto';
import { db } from '../db';
import { authenticateToken, requireRole, AuthRequest } from '../auth';

const router = express.Router();

router.use(authenticateToken);
router.use(requireRole(['teacher', 'super_admin']));

// Helper to resolve teacher's tenantId
function getTeacherTenantId(req: AuthRequest): string | null {
  if (req.user?.role === 'super_admin') {
    return (req.headers['x-tenant-id'] as string) || (req.query.tenantId as string) || req.user.tenantId || null;
  }
  return req.user?.tenantId || null;
}

// 1. Platform Settings & Customizer
router.get('/platform', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  if (!tenantId) {
    return res.status(400).json({ success: false, error: 'معرف المنصة مفقود.' });
  }
  const tenant = db.getTenantById(tenantId);
  if (!tenant) {
    return res.status(404).json({ success: false, error: 'المنصة غير موجودة.' });
  }
  return res.json({ success: true, tenant });
});

router.put('/platform', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  if (!tenantId) return res.status(400).json({ success: false, error: 'معرف المنصة مفقود.' });

  const allowedUpdates = [
    'name',
    'teacherName',
    'teacherTitle',
    'subject',
    'bio',
    'teacherMessage',
    'experienceYears',
    'specialization',
    'logoUrl',
    'bannerUrl',
    'avatarUrl',
    'coverPhotoUrl',
    'faviconUrl',
    'heroImageUrl',
    'heroBackgroundUrl',
    'themeColor',
    'primaryColor',
    'secondaryColor',
    'accentColor',
    'textColor',
    'backgroundColor',
    'heroTitle',
    'heroSubtitle',
    'heroBadgeText',
    'heroButtonText',
    'enable3DHero',
    'hero3DStyle',
    'aboutTitle',
    'aboutDescription',
    'aboutPoints',
    'customStats',
    'contactInfo',
    'testimonials',
    'faqItems',
    'teacherPhone',
    'customDomain',
  ];

  const updates: Record<string, any> = {};
  for (const key of allowedUpdates) {
    if (req.body[key] !== undefined) {
      updates[key] = req.body[key];
    }
  }

  const updated = db.updateTenant(tenantId, updates);
  if (!updated) return res.status(404).json({ success: false, error: 'تعذر العثور على المنصة لتحديثها.' });

  return res.json({ success: true, tenant: updated, message: 'تم حفظ إعدادات وتخصيصات المنصة بنجاح!' });
});

// 2. Media Upload & File Storage API
router.post('/upload', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  if (!tenantId) return res.status(400).json({ success: false, error: 'معرف المنصة مفقود.' });

  const { name, url, fileType = 'image', sizeBytes = 100000 } = req.body;
  if (!url || !name) {
    return res.status(400).json({ success: false, error: 'يرجى تقديم بيانات الملف أو الصورة.' });
  }

  const media = db.createMedia({
    tenantId,
    name: name.trim(),
    url,
    fileType: fileType as any,
    sizeBytes: Number(sizeBytes) || 100000,
  });

  return res.status(201).json({
    success: true,
    media,
    mediaItem: media,
    url: media.url,
    message: 'تم رفع الملف وحفظه في مكتبة الوسائط بنجاح!',
  });
});

router.get('/media', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  if (!tenantId) return res.status(400).json({ success: false, error: 'معرف المنصة مفقود.' });

  const media = db.getMedia(tenantId);
  return res.json({ success: true, media });
});

router.delete('/media/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  db.deleteMedia(id);
  return res.json({ success: true, message: 'تم حذف الملف بنجاح.' });
});

// 3. Announcements CRUD
router.get('/announcements', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  if (!tenantId) return res.status(400).json({ success: false, error: 'معرف المنصة مفقود.' });

  const announcements = db.getAnnouncements(tenantId);
  return res.json({ success: true, announcements });
});

router.post('/announcements', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  if (!tenantId) return res.status(400).json({ success: false, error: 'معرف المنصة مفقود.' });

  const { title, content, badge = 'هام', imageUrl, pinned = false } = req.body;
  if (!title || !content) {
    return res.status(400).json({ success: false, error: 'يرجى إدخال عنوان ونص التنبيه.' });
  }

  const announcement = db.createAnnouncement({
    tenantId,
    title: title.trim(),
    content: content.trim(),
    badge: badge.trim(),
    imageUrl,
    pinned: Boolean(pinned),
  });

  return res.status(201).json({ success: true, announcement, message: 'تم نشر التنبيه للطلاب بنجاح!' });
});

router.put('/announcements/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const updated = db.updateAnnouncement(id, req.body);
  return res.json({ success: true, announcement: updated });
});

router.delete('/announcements/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  db.deleteAnnouncement(id);
  return res.json({ success: true, message: 'تم حذف التنبيه بنجاح.' });
});

// 4. Courses CRUD
router.get('/courses', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  if (!tenantId) return res.status(400).json({ success: false, error: 'معرف المنصة مفقود.' });

  const courses = db.getCourses(tenantId);
  const coursesWithCounts = courses.map((c) => {
    const sections = db.getSections(c.id);
    const lessons = db.getLessons(c.id);
    return {
      ...c,
      sectionsCount: sections.length,
      lessonsCount: lessons.length,
    };
  });

  return res.json({ success: true, courses: coursesWithCounts });
});

router.post('/courses', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  if (!tenantId) return res.status(400).json({ success: false, error: 'معرف المنصة مفقود.' });

  const { title, description, gradeLevel, thumbnailUrl, price, durationHours, status = 'published' } = req.body;
  if (!title || !gradeLevel) {
    return res.status(400).json({ success: false, error: 'يرجى إدخال اسم الكورس والمرحلة الدراسية.' });
  }

  const newCourse = db.createCourse({
    tenantId,
    title: title.trim(),
    description: description || '',
    gradeLevel,
    thumbnailUrl: thumbnailUrl || 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600&auto=format&fit=crop&q=80',
    price: Number(price) || 0,
    durationHours: Number(durationHours) || 20,
    status,
  });

  // Create default first section
  db.createSection({
    tenantId,
    courseId: newCourse.id,
    title: 'الوحدة الأولى: البداية والتأسيس',
    order: 1,
  });

  return res.status(201).json({ success: true, course: newCourse, message: 'تم إنشاء الكورس بنجاح!' });
});

router.put('/courses/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const updates = req.body;
  const updated = db.updateCourse(id, updates);
  return res.json({ success: true, course: updated, message: 'تم تحديث الكورس بنجاح!' });
});

router.delete('/courses/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  db.deleteCourse(id);
  return res.json({ success: true, message: 'تم حذف الكورس بنجاح.' });
});

// Course Structure (Sections & Lessons)
router.get('/courses/:courseId/structure', (req: AuthRequest, res: Response) => {
  const { courseId } = req.params;
  const course = db.getCourseById(courseId);
  if (!course) return res.status(404).json({ success: false, error: 'الكورس غير موجود.' });

  const sections = db.getSections(courseId);
  const lessons = db.getLessons(courseId);
  const exams = db.getExams(course.tenantId, courseId);
  const homeworks = db.getHomeworks(course.tenantId, courseId);

  const structuredSections = sections.map((sec) => ({
    ...sec,
    lessons: lessons.filter((l) => l.sectionId === sec.id),
  }));

  return res.json({
    success: true,
    course,
    sections: structuredSections,
    exams,
    homeworks,
  });
});

// 5. Sections CRUD
router.post('/sections', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  const { courseId, title, order } = req.body;
  if (!tenantId || !courseId || !title) {
    return res.status(400).json({ success: false, error: 'البيانات غير مكتملة.' });
  }

  const section = db.createSection({
    tenantId,
    courseId,
    title: title.trim(),
    order: Number(order) || 1,
  });

  return res.status(201).json({ success: true, section, message: 'تمت إضافة الوحدة بنجاح!' });
});

router.put('/sections/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const updates = req.body;
  const updated = db.updateSection(id, updates);
  return res.json({ success: true, section: updated, message: 'تم تعديل الوحدة بنجاح!' });
});

router.delete('/sections/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  db.deleteSection(id);
  return res.json({ success: true, message: 'تم حذف الوحدة وجميع محاضراتها.' });
});

// 6. Lessons CRUD
router.post('/lessons', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  const {
    courseId,
    sectionId,
    title,
    description,
    order,
    videoUrl,
    videoDurationSeconds,
    videoProvider = 'cdn',
    files = [],
    notes,
    homeworkId,
    examId,
    isFreePreview = false,
  } = req.body;

  if (!tenantId || !courseId || !sectionId || !title) {
    return res.status(400).json({ success: false, error: 'البيانات غير مكتملة.' });
  }

  const lesson = db.createLesson({
    tenantId,
    courseId,
    sectionId,
    title: title.trim(),
    description: description || '',
    order: Number(order) || 1,
    videoUrl: videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    videoDurationSeconds: Number(videoDurationSeconds) || 1800,
    videoProvider,
    files: files || [],
    notes: notes || '',
    homeworkId: homeworkId || undefined,
    examId: examId || undefined,
    isFreePreview: Boolean(isFreePreview),
  });

  return res.status(201).json({ success: true, lesson, message: 'تمت إضافة المحاضرة بنجاح!' });
});

router.put('/lessons/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const updates = req.body;
  const updated = db.updateLesson(id, updates);
  return res.json({ success: true, lesson: updated, message: 'تم تعديل المحاضرة بنجاح!' });
});

router.delete('/lessons/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  db.deleteLesson(id);
  return res.json({ success: true, message: 'تم حذف المحاضرة بنجاح.' });
});

// 7. Subscription Codes Management
router.get('/codes', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  if (!tenantId) return res.status(400).json({ success: false, error: 'معرف المنصة مفقود.' });

  const codes = db.getSubscriptionCodes(tenantId);
  return res.json({ success: true, codes });
});

router.post('/codes', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  if (!tenantId) return res.status(400).json({ success: false, error: 'معرف المنصة مفقود.' });

  const { code, durationDays = 30, maxUses = 1, courseId = null, notes } = req.body;
  if (!code) {
    return res.status(400).json({ success: false, error: 'يرجى كتابة الكود.' });
  }

  const cleanCode = code.trim().toUpperCase();
  const existing = db.getSubscriptionCodes(tenantId).find((c) => c.code.toUpperCase() === cleanCode);
  if (existing) {
    return res.status(400).json({ success: false, error: 'هذا الكود موجود بالفعل في المنصة.' });
  }

  const newCode = db.createSubscriptionCode({
    tenantId,
    courseId: courseId || null,
    code: cleanCode,
    durationDays: Number(durationDays) || 30,
    maxUses: Number(maxUses) || 1,
    status: 'active',
    createdBy: req.user!.id,
    notes: notes || '',
  });

  return res.status(201).json({ success: true, code: newCode, message: 'تم إنشاء كود الاشتراك بنجاح!' });
});

// Batch Code Generation
router.post('/codes/batch', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  if (!tenantId) return res.status(400).json({ success: false, error: 'معرف المنصة مفقود.' });

  const { prefix = 'MATH', count = 10, durationDays = 30, maxUses = 1, courseId = null, notes } = req.body;
  const numCount = Math.min(Math.max(1, Number(count) || 10), 100);

  const createdCodes = [];
  for (let i = 0; i < numCount; i++) {
    const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase();
    const generatedCodeStr = `${prefix}-${durationDays}D-${randomHex}`;

    const newCode = db.createSubscriptionCode({
      tenantId,
      courseId: courseId || null,
      code: generatedCodeStr,
      durationDays: Number(durationDays) || 30,
      maxUses: Number(maxUses) || 1,
      status: 'active',
      createdBy: req.user!.id,
      notes: notes || `توليد دفعة أكواد (${i + 1}/${numCount})`,
    });
    createdCodes.push(newCode);
  }

  return res.status(201).json({
    success: true,
    count: createdCodes.length,
    codes: createdCodes,
    message: `تم توليد ${createdCodes.length} كود اشتراك بنجاح!`,
  });
});

router.put('/codes/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const updates = req.body;
  const updated = db.updateSubscriptionCode(id, updates);
  return res.json({ success: true, code: updated, message: 'تم تحديث حالة الكود.' });
});

// Code Redemption Logs (Audit Trail)
router.get('/redemptions', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  if (!tenantId) return res.status(400).json({ success: false, error: 'معرف المنصة مفقود.' });

  const logs = db.getState().codeRedemptionLogs.filter((l) => l.tenantId === tenantId);
  return res.json({ success: true, logs: logs.reverse() });
});

// 8. Students Management
router.get('/students', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  if (!tenantId) return res.status(400).json({ success: false, error: 'معرف المنصة مفقود.' });

  const students = db.getUsers(tenantId).filter((u) => u.role === 'student');

  const studentsWithDetails = students.map((s) => {
    const enrollmentStatus = db.checkStudentSubscription(tenantId, s.id);
    const submissions = db.getExamSubmissions(tenantId, undefined, s.id);
    const hwSubmissions = db.getHomeworkSubmissions(tenantId, undefined, s.id);
    const progress = db.getProgress(tenantId, s.id);

    const avgScore =
      submissions.length > 0
        ? Math.round(submissions.reduce((acc, sub) => acc + sub.percentage, 0) / submissions.length)
        : null;

    return {
      id: s.id,
      name: s.name,
      email: s.email,
      phone: s.phone,
      createdAt: s.createdAt,
      status: s.status,
      avatarUrl: s.avatarUrl,
      subscription: {
        hasAccess: enrollmentStatus.hasAccess,
        expiresAt: enrollmentStatus.expiresAt,
        daysRemaining: enrollmentStatus.daysRemaining,
        lastCodeUsed: enrollmentStatus.enrollment?.lastCodeUsed || null,
      },
      stats: {
        examsTaken: submissions.length,
        averageExamScore: avgScore,
        homeworkCount: hwSubmissions.length,
        lessonsCompleted: progress.filter((p) => p.completed).length,
      },
    };
  });

  return res.json({ success: true, students: studentsWithDetails });
});

// Manually grant or extend student subscription
router.post('/students/grant-subscription', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  const { studentId, durationDays = 30, courseId = null } = req.body;
  if (!tenantId || !studentId) {
    return res.status(400).json({ success: false, error: 'معرف الطالب مفقود.' });
  }

  const student = db.getUserById(studentId);
  if (!student) return res.status(404).json({ success: false, error: 'الطالب غير موجود.' });

  const now = new Date();
  const durationMs = Number(durationDays) * 24 * 60 * 60 * 1000;
  const existing = db.getState().enrollments.find((e) => e.tenantId === tenantId && e.studentId === studentId);

  let expiresAt: Date;
  if (existing && new Date(existing.expiresAt) > now) {
    expiresAt = new Date(new Date(existing.expiresAt).getTime() + durationMs);
    existing.expiresAt = expiresAt.toISOString();
    existing.status = 'active';
    existing.lastCodeUsed = 'MANUAL_GRANT_TEACHER';
  } else if (existing) {
    expiresAt = new Date(now.getTime() + durationMs);
    existing.expiresAt = expiresAt.toISOString();
    existing.status = 'active';
    existing.lastCodeUsed = 'MANUAL_GRANT_TEACHER';
  } else {
    expiresAt = new Date(now.getTime() + durationMs);
    db.getState().enrollments.push({
      id: `enr_${crypto.randomUUID()}`,
      tenantId,
      studentId,
      courseId,
      subscribedAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      status: 'active',
      lastCodeUsed: 'MANUAL_GRANT_TEACHER',
    });
  }

  db.save();

  // Create notification for student
  db.createNotification({
    tenantId,
    userId: studentId,
    title: 'تم تفعيل / تجديد اشتراكك بنجاح!',
    message: `قام الأستاذ بمنحك اشتراكاً فعالاً لمدة ${durationDays} يوماً حتى ${expiresAt.toLocaleDateString('ar-EG')}.`,
    read: false,
  });

  return res.json({
    success: true,
    expiresAt: expiresAt.toISOString(),
    message: `تم منح الطالب اشتراكاً فعالاً لمدة ${durationDays} يوماً حتى ${expiresAt.toLocaleDateString('ar-EG')}.`,
  });
});

// 9. Exams & Question Bank
router.get('/exams', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  if (!tenantId) return res.status(400).json({ success: false, error: 'معرف المنصة مفقود.' });

  const exams = db.getExams(tenantId);
  const examsWithSubmissionsCount = exams.map((ex) => {
    const submissions = db.getExamSubmissions(tenantId, ex.id);
    return {
      ...ex,
      submissionsCount: submissions.length,
    };
  });

  return res.json({ success: true, exams: examsWithSubmissionsCount });
});

router.post('/exams', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  if (!tenantId) return res.status(400).json({ success: false, error: 'معرف المنصة مفقود.' });

  const {
    title,
    courseId,
    description,
    durationMinutes = 30,
    passingScorePercentage = 60,
    questions = [],
    allowRetake = true,
    maxAttempts = 3,
    status = 'published',
  } = req.body;

  if (!title || !courseId) {
    return res.status(400).json({ success: false, error: 'يرجى إدخال اسم الامتحان وتحديد الكورس.' });
  }

  const exam = db.createExam({
    tenantId,
    courseId,
    title: title.trim(),
    description: description || '',
    durationMinutes: Number(durationMinutes) || 0,
    passingScorePercentage: Number(passingScorePercentage) || 60,
    questions: questions.map((q: any) => ({
      id: q.id || `q_${crypto.randomUUID()}`,
      type: q.type || 'multiple_choice',
      text: q.text,
      imageUrl: q.imageUrl,
      options: q.options || [],
      correctAnswer: q.correctAnswer,
      explanation: q.explanation || '',
      points: Number(q.points) || 1,
    })),
    status: status as any,
    allowRetake: Boolean(allowRetake),
    maxAttempts: Number(maxAttempts) || 3,
  });

  return res.status(201).json({ success: true, exam, message: 'تم إنشاء الامتحان بنجاح!' });
});

router.put('/exams/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const updates = req.body;
  const updated = db.updateExam(id, updates);
  return res.json({ success: true, exam: updated, message: 'تم تحديث الامتحان بنجاح.' });
});

router.delete('/exams/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  db.deleteExam(id);
  return res.json({ success: true, message: 'تم حذف الامتحان بنجاح.' });
});

// View Student Exam Results
router.get('/exams/:id/submissions', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  const { id } = req.params;
  const submissions = db.getExamSubmissions(tenantId || '', id);
  return res.json({ success: true, submissions: submissions.reverse() });
});

// 10. Homework & Grading
router.get('/homework', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  if (!tenantId) return res.status(400).json({ success: false, error: 'معرف المنصة مفقود.' });

  const homeworks = db.getHomeworks(tenantId);
  const homeworksWithSubmissions = homeworks.map((h) => {
    const subs = db.getHomeworkSubmissions(tenantId, h.id);
    return {
      ...h,
      submissionsCount: subs.length,
      pendingCount: subs.filter((s) => s.status === 'submitted').length,
    };
  });

  return res.json({ success: true, homeworks: homeworksWithSubmissions });
});

router.post('/homework', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  if (!tenantId) return res.status(400).json({ success: false, error: 'معرف المنصة مفقود.' });

  const { title, courseId, instructions, dueDate, attachmentUrl } = req.body;
  if (!title || !courseId || !instructions) {
    return res.status(400).json({ success: false, error: 'يرجى إدخال اسم الواجب والكورس وتعليمات الحل.' });
  }

  const hw = db.createHomework({
    tenantId,
    courseId,
    title: title.trim(),
    instructions: instructions.trim(),
    dueDate,
    attachmentUrl,
  });

  return res.status(201).json({ success: true, homework: hw, message: 'تم إنشاء الواجب وتكليف الطلاب به!' });
});

router.put('/homework/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const updates = req.body;
  const updated = db.updateHomework(id, updates);
  if (!updated) return res.status(404).json({ success: false, error: 'الواجب غير موجود.' });
  return res.json({ success: true, homework: updated, message: 'تم تحديث بيانات الواجب بنجاح!' });
});

router.delete('/homework/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const state = db.getState();
  state.homeworks = state.homeworks.filter((h) => h.id !== id);
  state.homeworkSubmissions = state.homeworkSubmissions.filter((s) => s.homeworkId !== id);
  db.save();
  return res.json({ success: true, message: 'تم حذف الواجب بنجاح!' });
});

router.get('/homework/:id/submissions', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  const { id } = req.params;
  const subs = db.getHomeworkSubmissions(tenantId || '', id);
  return res.json({ success: true, submissions: subs.reverse() });
});

router.post('/homework/grade', (req: AuthRequest, res: Response) => {
  const { submissionId, grade, feedback } = req.body;
  if (!submissionId) return res.status(400).json({ success: false, error: 'معرف التسليم مفقود.' });

  const graded = db.gradeHomeworkSubmission(submissionId, Number(grade) || 100, feedback || '');
  if (!graded) return res.status(404).json({ success: false, error: 'تسليم الواجب غير موجود.' });

  // Notify student
  db.createNotification({
    tenantId: graded.tenantId,
    userId: graded.studentId,
    title: 'تم تصحيح واجبك الدراسي!',
    message: `حصلت على درجة ${graded.grade}/100. الملاحظات: ${graded.feedback || 'أحسنت العمل!'}`,
    read: false,
  });

  return res.json({ success: true, submission: graded, message: 'تم تسجيل الدرجة والملاحظات بنجاح!' });
});

// 11. Teacher Analytics
router.get('/analytics', (req: AuthRequest, res: Response) => {
  const tenantId = getTeacherTenantId(req);
  if (!tenantId) return res.status(400).json({ success: false, error: 'معرف المنصة مفقود.' });

  const state = db.getState();
  const students = state.users.filter((u) => u.role === 'student' && u.tenantId === tenantId);
  const courses = state.courses.filter((c) => c.tenantId === tenantId);
  const exams = state.exams.filter((e) => e.tenantId === tenantId);
  const submissions = state.examSubmissions.filter((s) => s.tenantId === tenantId);
  const redemptions = state.codeRedemptionLogs.filter((r) => r.tenantId === tenantId);
  const enrollments = state.enrollments.filter((e) => e.tenantId === tenantId);
  const activeEnrollments = enrollments.filter((e) => new Date(e.expiresAt) > new Date());
  const homeworks = state.homeworks.filter((h) => h.tenantId === tenantId);

  // Pass rate
  const passedCount = submissions.filter((s) => s.isPassed).length;
  const passRate = submissions.length > 0 ? Math.round((passedCount / submissions.length) * 100) : 100;

  return res.json({
    success: true,
    analytics: {
      totalStudents: students.length,
      activeSubscribers: activeEnrollments.length,
      totalCourses: courses.length,
      totalExams: exams.length,
      totalHomeworks: homeworks.length,
      totalExamSubmissions: submissions.length,
      examPassRate: passRate,
      totalCodesRedeemed: redemptions.length,
      recentRedemptions: redemptions.slice(-5).reverse(),
    },
  });
});

export default router;
