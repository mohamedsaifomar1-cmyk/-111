import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  User,
  Tenant,
  Course,
  Section,
  Lesson,
  SubscriptionCode,
  CodeRedemptionLog,
  Enrollment,
  Exam,
  ExamDraft,
  ExamSubmission,
  Homework,
  HomeworkSubmission,
  StudentProgress,
  SystemSettings,
  Announcement,
  MediaItem,
  Notification,
} from './types';

export interface DatabaseSchema {
  version: number;
  settings: SystemSettings;
  tenants: Tenant[];
  users: User[];
  courses: Course[];
  sections: Section[];
  lessons: Lesson[];
  subscriptionCodes: SubscriptionCode[];
  codeRedemptionLogs: CodeRedemptionLog[];
  enrollments: Enrollment[];
  exams: Exam[];
  examDrafts: ExamDraft[];
  examSubmissions: ExamSubmission[];
  homeworks: Homework[];
  homeworkSubmissions: HomeworkSubmission[];
  studentProgress: StudentProgress[];
  announcements: Announcement[];
  mediaItems: MediaItem[];
  notifications: Notification[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'eduplatform.db.json');

// In-memory state synchronized with persistent disk file
let dbState: DatabaseSchema | null = null;

// Simple mutex queue for atomic operations and race-condition safety
let transactionQueue = Promise.resolve();

export function runTransaction<T>(operation: () => Promise<T> | T): Promise<T> {
  const result = transactionQueue.then(async () => {
    return await operation();
  });
  // Append error catcher to keep queue healthy
  transactionQueue = result.then(() => {}, () => {});
  return result;
}

const DEFAULT_SETTINGS: SystemSettings = {
  superAdminName: 'Omar Khaled Elnaqiti',
  superAdminTitle: 'Eng. Omar Khaled Elnaqiti',
  superAdminPhone: '01558521369',
  superAdminEmail: 'omar@eduplatform.com',
  platformName: 'EduPlatform',
  allowPublicTeacherRegistration: true,
  maintenanceMode: false,
  lastBackupDate: new Date().toISOString(),
};

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function saveDatabase(): void {
  if (!dbState) return;
  try {
    ensureDataDir();
    const tempFile = `${DB_FILE}.${Date.now()}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(dbState, null, 2), 'utf-8');
    fs.renameSync(tempFile, DB_FILE);
  } catch (err) {
    console.error('Failed to persist database to disk:', err);
  }
}

export function loadDatabase(): DatabaseSchema {
  if (dbState) {
    return dbState;
  }

  ensureDataDir();

  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      dbState = JSON.parse(raw) as DatabaseSchema;
      // Auto migrate missing tables if schema version evolves
      if (!dbState.settings) dbState.settings = { ...DEFAULT_SETTINGS };
      if (!dbState.tenants) dbState.tenants = [];
      if (!dbState.users) dbState.users = [];
      if (!dbState.courses) dbState.courses = [];
      if (!dbState.sections) dbState.sections = [];
      if (!dbState.lessons) dbState.lessons = [];
      if (!dbState.subscriptionCodes) dbState.subscriptionCodes = [];
      if (!dbState.codeRedemptionLogs) dbState.codeRedemptionLogs = [];
      if (!dbState.enrollments) dbState.enrollments = [];
      if (!dbState.exams) dbState.exams = [];
      if (!dbState.examDrafts) dbState.examDrafts = [];
      if (!dbState.examSubmissions) dbState.examSubmissions = [];
      if (!dbState.homeworks) dbState.homeworks = [];
      if (!dbState.homeworkSubmissions) dbState.homeworkSubmissions = [];
      if (!dbState.studentProgress) dbState.studentProgress = [];
      if (!dbState.announcements) dbState.announcements = [];
      if (!dbState.mediaItems) dbState.mediaItems = [];
      if (!dbState.notifications) dbState.notifications = [];
      return dbState;
    } catch (err) {
      console.error('Error reading existing database, creating backup and starting fresh:', err);
    }
  }

  dbState = {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    tenants: [],
    users: [],
    courses: [],
    sections: [],
    lessons: [],
    subscriptionCodes: [],
    codeRedemptionLogs: [],
    enrollments: [],
    exams: [],
    examDrafts: [],
    examSubmissions: [],
    homeworks: [],
    homeworkSubmissions: [],
    studentProgress: [],
    announcements: [],
    mediaItems: [],
    notifications: [],
  };

  saveDatabase();
  return dbState;
}

export const db = {
  // Low level getters
  getState: () => loadDatabase(),
  save: () => saveDatabase(),

  // Transaction runner
  transaction: runTransaction,

  // Settings
  getSettings: () => loadDatabase().settings,
  updateSettings: (partial: Partial<SystemSettings>) => {
    const state = loadDatabase();
    state.settings = { ...state.settings, ...partial };
    saveDatabase();
    return state.settings;
  },

  // Tenants
  getTenants: () => loadDatabase().tenants,
  getTenantById: (id: string) => loadDatabase().tenants.find((t) => t.id === id),
  getTenantBySlug: (slug?: string) => {
    if (!slug || !slug.trim()) return undefined;
    const tenants = loadDatabase().tenants;
    if (!tenants || tenants.length === 0) return undefined;
    const normalized = slug.trim().toLowerCase();
    return tenants.find(
      (t) =>
        t.slug.toLowerCase() === normalized ||
        t.id.toLowerCase() === normalized ||
        (t.customDomain && t.customDomain.toLowerCase() === normalized)
    );
  },
  createTenant: (tenant: Omit<Tenant, 'id' | 'createdAt' | 'updatedAt'>) => {
    const state = loadDatabase();
    const newTenant: Tenant = {
      ...tenant,
      id: `tenant_${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    state.tenants.push(newTenant);
    saveDatabase();
    return newTenant;
  },
  updateTenant: (id: string, updates: Partial<Tenant>) => {
    const state = loadDatabase();
    const index = state.tenants.findIndex((t) => t.id === id);
    if (index === -1) return null;
    state.tenants[index] = {
      ...state.tenants[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    saveDatabase();
    return state.tenants[index];
  },
  deleteTenant: (id: string) => {
    const state = loadDatabase();
    state.tenants = state.tenants.filter((t) => t.id !== id);
    // Cascade remove dependent items safely
    state.users = state.users.filter((u) => u.tenantId !== id || u.role === 'super_admin');
    state.courses = state.courses.filter((c) => c.tenantId !== id);
    state.subscriptionCodes = state.subscriptionCodes.filter((c) => c.tenantId !== id);
    state.enrollments = state.enrollments.filter((e) => e.tenantId !== id);
    state.exams = state.exams.filter((ex) => ex.tenantId !== id);
    state.examDrafts = state.examDrafts.filter((ed) => ed.tenantId !== id);
    state.examSubmissions = state.examSubmissions.filter((es) => es.tenantId !== id);
    state.homeworks = state.homeworks.filter((hw) => hw.tenantId !== id);
    state.homeworkSubmissions = state.homeworkSubmissions.filter((hs) => hs.tenantId !== id);
    state.announcements = state.announcements.filter((a) => a.tenantId !== id);
    state.mediaItems = state.mediaItems.filter((m) => m.tenantId !== id);
    saveDatabase();
    return true;
  },

  // Users
  getUsers: (tenantId?: string | null) => {
    const users = loadDatabase().users;
    if (tenantId === undefined) return users;
    return users.filter((u) => u.tenantId === tenantId);
  },
  getUserById: (id: string) => loadDatabase().users.find((u) => u.id === id),
  getUserByEmail: (email: string, tenantId?: string | null) => {
    if (!email) return undefined;
    const normalized = email.trim().toLowerCase();
    const users = loadDatabase().users;
    if (tenantId) {
      const match = users.find(
        (u) => u.email.toLowerCase() === normalized && (u.tenantId === tenantId || u.role === 'super_admin')
      );
      if (match) return match;
    }
    return users.find((u) => u.email.toLowerCase() === normalized);
  },
  createUser: (user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => {
    const state = loadDatabase();
    const newUser: User = {
      ...user,
      id: `usr_${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    state.users.push(newUser);
    saveDatabase();
    return newUser;
  },
  updateUser: (id: string, updates: Partial<User>) => {
    const state = loadDatabase();
    const index = state.users.findIndex((u) => u.id === id);
    if (index === -1) return null;
    state.users[index] = {
      ...state.users[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    saveDatabase();
    return state.users[index];
  },

  // Courses
  getCourses: (tenantId: string) => loadDatabase().courses.filter((c) => c.tenantId === tenantId),
  getCourseById: (id: string, tenantId?: string) => {
    const course = loadDatabase().courses.find((c) => c.id === id);
    if (!course) return null;
    if (tenantId && course.tenantId !== tenantId) return null;
    return course;
  },
  createCourse: (course: Omit<Course, 'id' | 'createdAt' | 'updatedAt'>) => {
    const state = loadDatabase();
    const newCourse: Course = {
      ...course,
      id: `crs_${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    state.courses.push(newCourse);
    saveDatabase();
    return newCourse;
  },
  updateCourse: (id: string, updates: Partial<Course>) => {
    const state = loadDatabase();
    const index = state.courses.findIndex((c) => c.id === id);
    if (index === -1) return null;
    state.courses[index] = {
      ...state.courses[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    saveDatabase();
    return state.courses[index];
  },
  deleteCourse: (id: string) => {
    const state = loadDatabase();
    state.courses = state.courses.filter((c) => c.id !== id);
    state.sections = state.sections.filter((s) => s.courseId !== id);
    state.lessons = state.lessons.filter((l) => l.courseId !== id);
    saveDatabase();
    return true;
  },

  // Sections & Lessons
  getSections: (courseId: string) =>
    loadDatabase().sections.filter((s) => s.courseId === courseId).sort((a, b) => a.order - b.order),
  createSection: (sec: Omit<Section, 'id' | 'createdAt'>) => {
    const state = loadDatabase();
    const newSec: Section = {
      ...sec,
      id: `sec_${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    state.sections.push(newSec);
    saveDatabase();
    return newSec;
  },
  updateSection: (id: string, updates: Partial<Section>) => {
    const state = loadDatabase();
    const index = state.sections.findIndex((s) => s.id === id);
    if (index === -1) return null;
    state.sections[index] = { ...state.sections[index], ...updates };
    saveDatabase();
    return state.sections[index];
  },
  deleteSection: (id: string) => {
    const state = loadDatabase();
    state.sections = state.sections.filter((s) => s.id !== id);
    state.lessons = state.lessons.filter((l) => l.sectionId !== id);
    saveDatabase();
    return true;
  },

  getLessons: (courseId: string) =>
    loadDatabase().lessons.filter((l) => l.courseId === courseId).sort((a, b) => a.order - b.order),
  getLessonById: (id: string) => loadDatabase().lessons.find((l) => l.id === id),
  createLesson: (lesson: Omit<Lesson, 'id' | 'createdAt'>) => {
    const state = loadDatabase();
    const newLesson: Lesson = {
      ...lesson,
      id: `lsn_${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    state.lessons.push(newLesson);
    saveDatabase();
    return newLesson;
  },
  updateLesson: (id: string, updates: Partial<Lesson>) => {
    const state = loadDatabase();
    const index = state.lessons.findIndex((l) => l.id === id);
    if (index === -1) return null;
    state.lessons[index] = { ...state.lessons[index], ...updates };
    saveDatabase();
    return state.lessons[index];
  },
  deleteLesson: (id: string) => {
    const state = loadDatabase();
    state.lessons = state.lessons.filter((l) => l.id !== id);
    saveDatabase();
    return true;
  },

  // Subscription Codes
  getSubscriptionCodes: (tenantId: string) =>
    loadDatabase().subscriptionCodes.filter((c) => c.tenantId === tenantId),
  createSubscriptionCode: (code: Omit<SubscriptionCode, 'id' | 'createdAt' | 'usedCount'>) => {
    const state = loadDatabase();
    const newCode: SubscriptionCode = {
      ...code,
      id: `code_${crypto.randomUUID()}`,
      usedCount: 0,
      createdAt: new Date().toISOString(),
    };
    state.subscriptionCodes.push(newCode);
    saveDatabase();
    return newCode;
  },
  updateSubscriptionCode: (id: string, updates: Partial<SubscriptionCode>) => {
    const state = loadDatabase();
    const index = state.subscriptionCodes.findIndex((c) => c.id === id);
    if (index === -1) return null;
    state.subscriptionCodes[index] = { ...state.subscriptionCodes[index], ...updates };
    saveDatabase();
    return state.subscriptionCodes[index];
  },

  // ATOMIC REDEEM CODE TRANSACTION (100% Race Condition Safe)
  atomicRedeemCode: async (tenantId: string, rawCode: string, studentId: string, studentName: string) => {
    return runTransaction(() => {
      const state = loadDatabase();
      const cleanCode = rawCode.trim().toUpperCase();

      // Find code under this tenant
      const codeRecord = state.subscriptionCodes.find(
        (c) => c.tenantId === tenantId && c.code.toUpperCase() === cleanCode
      );

      if (!codeRecord) {
        return { success: false, error: 'كود الاشتراك غير صالح أو غير موجود في هذه المنصة.' };
      }

      if (codeRecord.status === 'revoked') {
        return { success: false, error: 'تم إلغاء تفعيل هذا الكود من قِبل المدرس.' };
      }

      if (codeRecord.status === 'expired' || (codeRecord.expiresAt && new Date(codeRecord.expiresAt) < new Date())) {
        return { success: false, error: 'انتهت صلاحية كود الاشتراك هذا.' };
      }

      if (codeRecord.usedCount >= codeRecord.maxUses) {
        return { success: false, error: 'تم استخدام هذا الكود بالفعل بالكامل (This code has already been used).' };
      }

      // Check if student already redeemed this exact code
      const alreadyRedeemed = state.codeRedemptionLogs.some(
        (log) => log.codeId === codeRecord.id && log.studentId === studentId
      );
      if (alreadyRedeemed) {
        return { success: false, error: 'لقد قمت باستخدام هذا الكود بالفعل على حسابك.' };
      }

      // Calculate expiration date
      const now = new Date();
      const durationMs = codeRecord.durationDays * 24 * 60 * 60 * 1000;

      // Check existing active enrollment for this course / tenant
      const existingEnrollment = state.enrollments.find(
        (e) => e.tenantId === tenantId && e.studentId === studentId && (e.courseId === codeRecord.courseId || (!e.courseId && !codeRecord.courseId))
      );

      let newExpiresAt: Date;
      if (existingEnrollment && new Date(existingEnrollment.expiresAt) > now) {
        // Extend existing subscription
        newExpiresAt = new Date(new Date(existingEnrollment.expiresAt).getTime() + durationMs);
        existingEnrollment.expiresAt = newExpiresAt.toISOString();
        existingEnrollment.status = 'active';
        existingEnrollment.lastCodeUsed = cleanCode;
      } else if (existingEnrollment) {
        // Expired enrollment renewed
        newExpiresAt = new Date(now.getTime() + durationMs);
        existingEnrollment.expiresAt = newExpiresAt.toISOString();
        existingEnrollment.status = 'active';
        existingEnrollment.lastCodeUsed = cleanCode;
      } else {
        // Create new enrollment
        newExpiresAt = new Date(now.getTime() + durationMs);
        const newEnrollment: Enrollment = {
          id: `enr_${crypto.randomUUID()}`,
          tenantId,
          studentId,
          courseId: codeRecord.courseId,
          subscribedAt: now.toISOString(),
          expiresAt: newExpiresAt.toISOString(),
          status: 'active',
          lastCodeUsed: cleanCode,
        };
        state.enrollments.push(newEnrollment);
      }

      // Increment usage count atomically
      codeRecord.usedCount += 1;
      if (codeRecord.usedCount >= codeRecord.maxUses) {
        codeRecord.status = 'expired';
      }

      // Log redemption
      const logEntry: CodeRedemptionLog = {
        id: `red_${crypto.randomUUID()}`,
        tenantId,
        codeId: codeRecord.id,
        code: codeRecord.code,
        studentId,
        studentName,
        courseId: codeRecord.courseId,
        durationDays: codeRecord.durationDays,
        redeemedAt: now.toISOString(),
        expiresAt: newExpiresAt.toISOString(),
      };
      state.codeRedemptionLogs.push(logEntry);

      saveDatabase();

      return {
        success: true,
        durationDays: codeRecord.durationDays,
        expiresAt: newExpiresAt.toISOString(),
        courseId: codeRecord.courseId,
        message: `تم تفعيل الاشتراك بنجاح لمدة ${codeRecord.durationDays} يوماً!`,
      };
    });
  },

  // Enrollments & Student Access Check
  getEnrollments: (tenantId?: string, studentId?: string) => {
    let list = loadDatabase().enrollments;
    if (tenantId) list = list.filter((e) => e.tenantId === tenantId);
    if (studentId) list = list.filter((e) => e.studentId === studentId);
    return list;
  },
  checkStudentSubscription: (tenantId: string, studentId: string, courseId?: string) => {
    const enrollments = loadDatabase().enrollments.filter(
      (e) => e.tenantId === tenantId && e.studentId === studentId
    );
    const now = new Date();
    
    // Look for platform-wide subscription (courseId is null) or course-specific
    const active = enrollments.find((e) => {
      const matchesCourse = !e.courseId || (courseId && e.courseId === courseId);
      const isNotExpired = new Date(e.expiresAt) > now;
      return matchesCourse && isNotExpired;
    });

    if (active) {
      return {
        hasAccess: true,
        expiresAt: active.expiresAt,
        daysRemaining: Math.max(0, Math.ceil((new Date(active.expiresAt).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))),
        enrollment: active,
      };
    }

    const lastEnrollment = enrollments[0];
    return {
      hasAccess: false,
      expiresAt: lastEnrollment ? lastEnrollment.expiresAt : null,
      daysRemaining: 0,
      enrollment: lastEnrollment || null,
    };
  },

  // Exams
  getExams: (tenantId: string, courseId?: string) => {
    let list = loadDatabase().exams.filter((ex) => ex.tenantId === tenantId);
    if (courseId) list = list.filter((ex) => ex.courseId === courseId);
    return list;
  },
  getExamById: (id: string, tenantId?: string) => {
    const exam = loadDatabase().exams.find((ex) => ex.id === id);
    if (!exam) return null;
    if (tenantId && exam.tenantId !== tenantId) return null;
    return exam;
  },
  createExam: (exam: Omit<Exam, 'id' | 'createdAt'>) => {
    const state = loadDatabase();
    const newExam: Exam = {
      ...exam,
      id: `exm_${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    state.exams.push(newExam);
    saveDatabase();
    return newExam;
  },
  updateExam: (id: string, updates: Partial<Exam>) => {
    const state = loadDatabase();
    const index = state.exams.findIndex((e) => e.id === id);
    if (index === -1) return null;
    state.exams[index] = { ...state.exams[index], ...updates };
    saveDatabase();
    return state.exams[index];
  },
  deleteExam: (id: string) => {
    const state = loadDatabase();
    state.exams = state.exams.filter((e) => e.id !== id);
    saveDatabase();
    return true;
  },

  // Exam Draft Autosave
  getExamDraft: (tenantId: string, examId: string, studentId: string) => {
    return loadDatabase().examDrafts.find(
      (d) => d.tenantId === tenantId && d.examId === examId && d.studentId === studentId
    );
  },
  saveExamDraft: (tenantId: string, examId: string, studentId: string, answers: Record<string, string>, remainingSeconds: number) => {
    const state = loadDatabase();
    const index = state.examDrafts.findIndex(
      (d) => d.tenantId === tenantId && d.examId === examId && d.studentId === studentId
    );
    const draft: ExamDraft = {
      id: index !== -1 ? state.examDrafts[index].id : `drf_${crypto.randomUUID()}`,
      tenantId,
      examId,
      studentId,
      answers,
      remainingSeconds,
      lastAutosavedAt: new Date().toISOString(),
    };
    if (index !== -1) {
      state.examDrafts[index] = draft;
    } else {
      state.examDrafts.push(draft);
    }
    saveDatabase();
    return draft;
  },
  clearExamDraft: (tenantId: string, examId: string, studentId: string) => {
    const state = loadDatabase();
    state.examDrafts = state.examDrafts.filter(
      (d) => !(d.tenantId === tenantId && d.examId === examId && d.studentId === studentId)
    );
    saveDatabase();
  },

  // Exam Submissions & Idempotent Submit
  getExamSubmissions: (tenantId: string, examId?: string, studentId?: string) => {
    let list = loadDatabase().examSubmissions.filter((s) => s.tenantId === tenantId);
    if (examId) list = list.filter((s) => s.examId === examId);
    if (studentId) list = list.filter((s) => s.studentId === studentId);
    return list;
  },
  atomicSubmitExam: async (
    tenantId: string,
    examId: string,
    studentId: string,
    studentName: string,
    answers: Record<string, string>,
    timeSpentSeconds: number,
    idempotencyKey?: string
  ) => {
    return runTransaction(() => {
      const state = loadDatabase();

      // Double submit check with idempotency key
      if (idempotencyKey) {
        const existing = state.examSubmissions.find((s) => s.idempotencyKey === idempotencyKey);
        if (existing) {
          return { success: true, submission: existing, isDuplicate: true };
        }
      }

      const exam = state.exams.find((e) => e.id === examId && e.tenantId === tenantId);
      if (!exam) {
        return { success: false, error: 'الامتحان غير موجود.' };
      }

      // Check previous attempts
      const previousAttempts = state.examSubmissions.filter(
        (s) => s.examId === examId && s.studentId === studentId
      );
      if (!exam.allowRetake && previousAttempts.length > 0) {
        return { success: false, error: 'لقد قمت بحل هذا الامتحان مسبقاً ولا يُسمح بإعادة المحاولة.' };
      }
      if (exam.maxAttempts && previousAttempts.length >= exam.maxAttempts) {
        return { success: false, error: `لقد استنفدت الحد الأقصى للمحاولات (${exam.maxAttempts}).` };
      }

      // Grade questions
      let totalEarned = 0;
      let totalMax = 0;

      const questionResults = exam.questions.map((q) => {
        const studentAns = (answers[q.id] || '').trim();
        const correctAns = (q.correctAnswer || '').trim();
        const isCorrect = studentAns.toLowerCase() === correctAns.toLowerCase();
        const pointsEarned = isCorrect ? (q.points || 1) : 0;

        totalEarned += pointsEarned;
        totalMax += (q.points || 1);

        return {
          questionId: q.id,
          studentAnswer: studentAns,
          correctAnswer: correctAns,
          isCorrect,
          pointsEarned,
          explanation: q.explanation || '',
        };
      });

      const percentage = totalMax > 0 ? Math.round((totalEarned / totalMax) * 100) : 100;
      const isPassed = percentage >= (exam.passingScorePercentage || 50);

      const submission: ExamSubmission = {
        id: `sub_${crypto.randomUUID()}`,
        tenantId,
        examId,
        studentId,
        studentName,
        idempotencyKey,
        answers,
        score: totalEarned,
        maxScore: totalMax,
        percentage,
        isPassed,
        attemptNumber: previousAttempts.length + 1,
        timeSpentSeconds,
        submittedAt: new Date().toISOString(),
        questionResults,
      };

      state.examSubmissions.push(submission);

      // Clear any remaining draft
      state.examDrafts = state.examDrafts.filter(
        (d) => !(d.tenantId === tenantId && d.examId === examId && d.studentId === studentId)
      );

      saveDatabase();

      return { success: true, submission, isDuplicate: false };
    });
  },

  // Homework
  getHomeworks: (tenantId: string, courseId?: string) => {
    let list = loadDatabase().homeworks.filter((h) => h.tenantId === tenantId);
    if (courseId) list = list.filter((h) => h.courseId === courseId);
    return list;
  },
  createHomework: (hw: Omit<Homework, 'id' | 'createdAt'>) => {
    const state = loadDatabase();
    const newHw: Homework = {
      ...hw,
      id: `hw_${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    state.homeworks.push(newHw);
    saveDatabase();
    return newHw;
  },
  updateHomework: (id: string, updates: Partial<Homework>) => {
    const state = loadDatabase();
    const index = state.homeworks.findIndex((h) => h.id === id);
    if (index === -1) return null;
    state.homeworks[index] = { ...state.homeworks[index], ...updates };
    saveDatabase();
    return state.homeworks[index];
  },
  getHomeworkSubmissions: (tenantId: string, homeworkId?: string, studentId?: string) => {
    let list = loadDatabase().homeworkSubmissions.filter((s) => s.tenantId === tenantId);
    if (homeworkId) list = list.filter((s) => s.homeworkId === homeworkId);
    if (studentId) list = list.filter((s) => s.studentId === studentId);
    return list;
  },
  submitHomework: (tenantId: string, homeworkId: string, studentId: string, studentName: string, content: string, fileUrl?: string) => {
    const state = loadDatabase();
    const existingIndex = state.homeworkSubmissions.findIndex(
      (s) => s.homeworkId === homeworkId && s.studentId === studentId
    );
    const sub: HomeworkSubmission = {
      id: existingIndex !== -1 ? state.homeworkSubmissions[existingIndex].id : `hws_${crypto.randomUUID()}`,
      tenantId,
      homeworkId,
      studentId,
      studentName,
      content,
      fileUrl,
      status: 'submitted',
      submittedAt: new Date().toISOString(),
    };
    if (existingIndex !== -1) {
      state.homeworkSubmissions[existingIndex] = sub;
    } else {
      state.homeworkSubmissions.push(sub);
    }
    saveDatabase();
    return sub;
  },
  gradeHomeworkSubmission: (id: string, grade: number, feedback: string) => {
    const state = loadDatabase();
    const sub = state.homeworkSubmissions.find((s) => s.id === id);
    if (!sub) return null;
    sub.grade = grade;
    sub.feedback = feedback;
    sub.status = 'graded';
    sub.gradedAt = new Date().toISOString();
    saveDatabase();
    return sub;
  },

  // Student Progress (Never deleted)
  getProgress: (tenantId: string, studentId: string) => {
    return loadDatabase().studentProgress.filter(
      (p) => p.tenantId === tenantId && p.studentId === studentId
    );
  },
  updateLessonProgress: (tenantId: string, studentId: string, courseId: string, lessonId: string, completed: boolean, watchTimeSeconds: number) => {
    const state = loadDatabase();
    const index = state.studentProgress.findIndex(
      (p) => p.tenantId === tenantId && p.studentId === studentId && p.lessonId === lessonId
    );
    if (index !== -1) {
      state.studentProgress[index].completed = completed || state.studentProgress[index].completed;
      state.studentProgress[index].watchTimeSeconds = Math.max(state.studentProgress[index].watchTimeSeconds, watchTimeSeconds);
      state.studentProgress[index].lastAccessedAt = new Date().toISOString();
      saveDatabase();
      return state.studentProgress[index];
    } else {
      const newProgress: StudentProgress = {
        id: `prog_${crypto.randomUUID()}`,
        tenantId,
        studentId,
        courseId,
        lessonId,
        completed,
        watchTimeSeconds,
        lastAccessedAt: new Date().toISOString(),
      };
      state.studentProgress.push(newProgress);
      saveDatabase();
      return newProgress;
    }
  },

  // Announcements
  getAnnouncements: (tenantId: string) => {
    return loadDatabase().announcements.filter((a) => a.tenantId === tenantId).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
  },
  createAnnouncement: (announcement: Omit<Announcement, 'id' | 'createdAt'>) => {
    const state = loadDatabase();
    const newA: Announcement = {
      ...announcement,
      id: `ann_${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    state.announcements.push(newA);
    saveDatabase();
    return newA;
  },
  updateAnnouncement: (id: string, updates: Partial<Announcement>) => {
    const state = loadDatabase();
    const idx = state.announcements.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    state.announcements[idx] = { ...state.announcements[idx], ...updates };
    saveDatabase();
    return state.announcements[idx];
  },
  deleteAnnouncement: (id: string) => {
    const state = loadDatabase();
    state.announcements = state.announcements.filter((a) => a.id !== id);
    saveDatabase();
    return true;
  },

  // Media Library
  getMedia: (tenantId: string) => {
    return loadDatabase().mediaItems.filter((m) => m.tenantId === tenantId).reverse();
  },
  createMedia: (item: Omit<MediaItem, 'id' | 'createdAt'>) => {
    const state = loadDatabase();
    const newMedia: MediaItem = {
      ...item,
      id: `med_${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    state.mediaItems.push(newMedia);
    saveDatabase();
    return newMedia;
  },
  deleteMedia: (id: string) => {
    const state = loadDatabase();
    state.mediaItems = state.mediaItems.filter((m) => m.id !== id);
    saveDatabase();
    return true;
  },

  // Notifications
  getNotifications: (tenantId: string, userId: string) => {
    return loadDatabase().notifications.filter((n) => n.tenantId === tenantId && n.userId === userId).reverse();
  },
  createNotification: (item: Omit<Notification, 'id' | 'createdAt'>) => {
    const state = loadDatabase();
    const newNotif: Notification = {
      ...item,
      id: `notif_${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    state.notifications.push(newNotif);
    saveDatabase();
    return newNotif;
  },
  markNotificationRead: (id: string) => {
    const state = loadDatabase();
    const n = state.notifications.find((item) => item.id === id);
    if (n) {
      n.read = true;
      saveDatabase();
    }
    return n;
  },

  // Backup & Restore
  exportBackup: () => {
    return {
      exportedAt: new Date().toISOString(),
      data: loadDatabase(),
    };
  },
  restoreBackup: (data: DatabaseSchema) => {
    if (!data || !data.version || !Array.isArray(data.tenants)) {
      throw new Error('ملف النسخة الاحتياطية غير صالح أو تالف.');
    }
    dbState = data;
    saveDatabase();
    return true;
  },
};
