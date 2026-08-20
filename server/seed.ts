import { db } from './db';
import { hashPassword } from './auth';

export async function seedDatabase() {
  const state = db.getState();

  // If already seeded with super admin, do not overwrite unless empty
  if (state.users.some((u) => u.role === 'super_admin')) {
    return;
  }

  console.log('[SEED] Initializing EduPlatform with Master Data...');

  const superAdminPasswordHash = await hashPassword('admin123_secure');
  const teacherPasswordHash = await hashPassword('teacher123_secure');
  const studentPasswordHash = await hashPassword('student123_secure');

  // 1. Super Admin User
  const superAdmin = db.createUser({
    name: 'Omar Khaled Elnaqiti',
    email: 'omar@eduplatform.com',
    phone: '01558521369',
    passwordHash: superAdminPasswordHash,
    role: 'super_admin',
    status: 'active',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  });

  // 2. Demo Teacher Tenant
  const teacherTenant = db.createTenant({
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
    customDomain: 'ahmed.eduplatform.com',
  });

  // 3. Demo Teacher User
  const teacherUser = db.createUser({
    tenantId: teacherTenant.id,
    name: 'أحمد محمد',
    email: 'mr.ahmed@eduplatform.com',
    phone: '01012345678',
    passwordHash: teacherPasswordHash,
    role: 'teacher',
    status: 'active',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
  });

  // 4. Demo Course: رياضيات الصف الثالث الثانوي
  const demoCourse = db.createCourse({
    tenantId: teacherTenant.id,
    title: 'رياضيات الصف الثالث الثانوي (المنهج الشامل 2026)',
    description: 'شرح تفاعلي مكثف لمنهج التفاضل والتكامل، والجبر والهندسة الفراغية، مع بنك أسئلة يحتوي على مئات المسائل وحلول الامتحانات الوزارية النموذجية.',
    gradeLevel: 'الصف الثالث الثانوي',
    thumbnailUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600&auto=format&fit=crop&q=80',
    price: 350,
    status: 'published',
  });

  // 5. Sections
  const section1 = db.createSection({
    tenantId: teacherTenant.id,
    courseId: demoCourse.id,
    title: 'الوحدة الأولى: التفاضل والتكامل وتطبيقاته الحياتية',
    order: 1,
  });

  const section2 = db.createSection({
    tenantId: teacherTenant.id,
    courseId: demoCourse.id,
    title: 'الوحدة الثانية: الجبر العام والهندسة الفراغية ثلاثية الأبعاد',
    order: 2,
  });

  // 6. Exam: Comprehensive Math Quiz
  const demoExam = db.createExam({
    tenantId: teacherTenant.id,
    courseId: demoCourse.id,
    title: 'امتحان شامل تجريبي: التفاضل والتكامل (الوحدة الأولى)',
    description: 'اختبار دقيق يقيس الفهم العميق لقواعد الاشتقاق، سلوك الدوال، والمشتقات المتتالية. يتميز بالحفظ التلقائي ومؤقت زمني.',
    durationMinutes: 25,
    passingScorePercentage: 60,
    status: 'published',
    allowRetake: true,
    maxAttempts: 3,
    questions: [
      {
        id: 'q1',
        type: 'multiple_choice',
        text: 'إذا كانت د(س) = جا(٢س) × جتا(٢س)، فإن دَ(س) عند س = ٠ تساوي:',
        options: [
          { id: 'opt_a', text: 'صفر' },
          { id: 'opt_b', text: '١' },
          { id: 'opt_c', text: '٢' },
          { id: 'opt_d', text: '-٢' },
        ],
        correctAnswer: 'opt_c',
        explanation: 'يمكن تبسيط الدالة أولاً: د(س) = ½ جا(٤س). المشتقة دَ(س) = ½ × ٤ جتا(٤س) = ٢ جتا(٤س). بالتعويض س=٠ نحصل على ٢ × ١ = ٢.',
        points: 2,
      },
      {
        id: 'q2',
        type: 'multiple_choice',
        text: 'ميل المماس للمنحنى ص = س³ - ٣س عند النقطة (٢ ، ٢) هو:',
        options: [
          { id: 'opt_a', text: '٣' },
          { id: 'opt_b', text: '٦' },
          { id: 'opt_c', text: '٩' },
          { id: 'opt_d', text: '١٢' },
        ],
        correctAnswer: 'opt_c',
        explanation: 'ميل المماس = ءص/ءس = ٣س² - ٣. بالتعويض عن س = ٢: الميل = ٣(٢)² - ٣ = ٣(٤) - ٣ = ١٢ - ٣ = ٩.',
        points: 2,
      },
      {
        id: 'q3',
        type: 'multiple_choice',
        text: 'تكون الدالة د(س) تزايدية على فترة معينة إذا كانت المشتقة الأولى دَ(س):',
        options: [
          { id: 'opt_a', text: 'أكبر من الصفر دائماً (> 0)' },
          { id: 'opt_b', text: 'أقل من الصفر دائماً (< 0)' },
          { id: 'opt_c', text: 'تساوي الصفر دائماً (= 0)' },
          { id: 'opt_d', text: 'غير معرفة' },
        ],
        correctAnswer: 'opt_a',
        explanation: 'تزايد الدالة يتحقق رياضياً عندما يكون معدل التغير دَ(س) موجباً تماماً على الفترة المعنية.',
        points: 1,
      },
      {
        id: 'q4',
        type: 'multiple_choice',
        text: 'تكامل: ∫ (٢س + ٥) ءس يساوي:',
        options: [
          { id: 'opt_a', text: 'س² + ٥س + ث' },
          { id: 'opt_b', text: '٢س² + ٥س + ث' },
          { id: 'opt_c', text: 'س² + ث' },
          { id: 'opt_d', text: '٢ + ث' },
        ],
        correctAnswer: 'opt_a',
        explanation: 'تكامل ٢س هو ٢(س²/٢) = س²، وتكامل الثابت ٥ هو ٥س، مع إضافة ثابت التكامل (ث). الناتج: س² + ٥س + ث.',
        points: 2,
      },
    ],
  });

  // 7. Homework
  const demoHomework = db.createHomework({
    tenantId: teacherTenant.id,
    courseId: demoCourse.id,
    title: 'واجب الحصة الأولى: تمارين على قواعد الاشتقاق وسلوك الدوال',
    instructions: 'حل المسائل من صفحة ١٤ إلى ١٨ في كشكول الواجب، واكتب خطوات الحل التفصيلية أو ارفع صورة الحل الواضحة.',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  });

  // 8. Lessons
  db.createLesson({
    tenantId: teacherTenant.id,
    courseId: demoCourse.id,
    sectionId: section1.id,
    title: 'الدرس الأول: مراجعة أساسيات الاشتقاق وقواعد الدوال المثلثية',
    description: 'شرح تفصيلي لقواعد اشتقاق الدوال الجبرية والدوال المثلثية مع أمثلة عملية.',
    order: 1,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    videoDurationSeconds: 1800,
    videoProvider: 'cdn',
    files: [
      {
        id: 'f1',
        name: 'مذكرة_شرح_قواعد_الاشتقاق_النموذجية.pdf',
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileType: 'pdf',
        sizeBytes: 2450000,
      },
      {
        id: 'f2',
        name: 'ملخص_القوانين_والمتطابقات_الهامة.pdf',
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileType: 'pdf',
        sizeBytes: 1200000,
      },
    ],
    homeworkId: demoHomework.id,
  });

  db.createLesson({
    tenantId: teacherTenant.id,
    courseId: demoCourse.id,
    sectionId: section1.id,
    title: 'الدرس الثاني: المشتقات العليا وتطبيقات هندسية ومعادلة المماس',
    description: 'إيجاد معادلات المماس والعمودي وتطبيقات معدلات التغير المرتبطة بالزمن.',
    order: 2,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    videoDurationSeconds: 2100,
    videoProvider: 'cdn',
    files: [
      {
        id: 'f3',
        name: 'أوراق_عمل_المشتقات_العليا.pdf',
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileType: 'pdf',
        sizeBytes: 1800000,
      },
    ],
    examId: demoExam.id,
  });

  db.createLesson({
    tenantId: teacherTenant.id,
    courseId: demoCourse.id,
    sectionId: section2.id,
    title: 'الدرس الثالث: المحددات والمصفوفات وحل المعادلات الخطية',
    description: 'خواص المحددات، إيجاد المعكوس الضربي للمصفوفة بطريقة العوامل المرافقة، واستخدام كرامر.',
    order: 1,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    videoDurationSeconds: 1950,
    videoProvider: 'cdn',
    files: [
      {
        id: 'f4',
        name: 'شرح_المحددات_وطريقة_كرامر.pdf',
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileType: 'pdf',
        sizeBytes: 3100000,
      },
    ],
  });

  // 9. Subscription Codes
  db.createSubscriptionCode({
    tenantId: teacherTenant.id,
    courseId: demoCourse.id,
    code: 'MATH-SEC3-2026',
    durationDays: 30,
    maxUses: 50,
    status: 'active',
    createdBy: teacherUser.id,
    notes: 'كود اشتراك شهر أكتوبر لطلاب السنتر والمجموعات',
  });

  db.createSubscriptionCode({
    tenantId: teacherTenant.id,
    courseId: null, // Full platform access
    code: 'VIP-TERM1-90D',
    durationDays: 90,
    maxUses: 25,
    status: 'active',
    createdBy: teacherUser.id,
    notes: 'كود اشتراك الفصل الدراسي الأول بالكامل',
  });

  db.createSubscriptionCode({
    tenantId: teacherTenant.id,
    courseId: demoCourse.id,
    code: 'DEMO-ONE-USE',
    durationDays: 30,
    maxUses: 1,
    status: 'active',
    createdBy: teacherUser.id,
    notes: 'كود اختبار الاستخدام الفردي (Race condition test)',
  });

  db.createSubscriptionCode({
    tenantId: teacherTenant.id,
    courseId: demoCourse.id,
    code: 'EXPIRED-TEST-CODE',
    durationDays: 30,
    maxUses: 10,
    status: 'expired',
    createdBy: teacherUser.id,
    notes: 'كود منتهي الصلاحية لاختبار المنع الأمني',
  });

  // 10. Demo Students
  const student1 = db.createUser({
    tenantId: teacherTenant.id,
    name: 'محمود طارق',
    email: 'mahmoud@student.com',
    phone: '01198765432',
    passwordHash: studentPasswordHash,
    role: 'student',
    status: 'active',
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
  });

  const student2 = db.createUser({
    tenantId: teacherTenant.id,
    name: 'سارة علي',
    email: 'sara@student.com',
    phone: '01234567890',
    passwordHash: studentPasswordHash,
    role: 'student',
    status: 'active',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  });

  // 11. Initial Enrollment for student 1 (Mahmoud)
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 28 * 24 * 60 * 60 * 1000); // 28 days left

  db.getState().enrollments.push({
    id: 'enr_demo_mahmoud',
    tenantId: teacherTenant.id,
    studentId: student1.id,
    courseId: demoCourse.id,
    subscribedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    status: 'active',
    lastCodeUsed: 'MATH-SEC3-2026',
  });

  // 12. Recorded Exam Submission for Mahmoud
  await db.atomicSubmitExam(
    teacherTenant.id,
    demoExam.id,
    student1.id,
    student1.name,
    {
      q1: 'opt_c',
      q2: 'opt_c',
      q3: 'opt_a',
      q4: 'opt_a',
    },
    780, // 13 minutes
    'seed_idempotency_key_1'
  );

  // 13. Autosave Exam Draft for Sara Ali
  db.saveExamDraft(teacherTenant.id, demoExam.id, student2.id, { q1: 'opt_c', q2: 'opt_a' }, 840);

  // 14. Save initial state
  db.save();
  console.log('[SEED] Master Data initialized successfully!');
}
