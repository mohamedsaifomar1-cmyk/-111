export type UserRole = 'super_admin' | 'teacher' | 'student';

export interface User {
  id: string;
  tenantId?: string | null; // null for super_admin
  name: string;
  email: string;
  phone?: string;
  gradeLevel?: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
  avatarUrl?: string;
  status: 'active' | 'suspended';
}

export interface TestimonialItem {
  id: string;
  studentName: string;
  grade: string;
  text: string;
  score?: string;
  avatarUrl?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ContactInfo {
  phone?: string;
  whatsapp?: string;
  facebook?: string;
  instagram?: string;
  youtube?: string;
  telegram?: string;
  email?: string;
  address?: string;
}

export interface CustomStats {
  studentsCount?: string;
  lecturesCount?: string;
  coursesCount?: string;
  experienceYears?: string;
}

export interface Tenant {
  id: string;
  slug: string; // e.g. "ahmed" -> ahmed.eduplatform.com
  name: string; // e.g. "منصة مستر أحمد التعليمية"
  teacherName: string; // e.g. "أحمد محمد"
  teacherTitle?: string; // e.g. "خبير مادة الرياضيات للثانوية العامة"
  teacherEmail: string;
  teacherPhone: string;
  subject: string; // e.g. "الرياضيات"
  bio?: string;
  teacherMessage?: string;
  experienceYears?: number;
  specialization?: string;
  
  // Media & Branding
  logoUrl?: string;
  bannerUrl?: string;
  avatarUrl?: string;
  coverPhotoUrl?: string;
  faviconUrl?: string;
  heroImageUrl?: string;
  heroBackgroundUrl?: string;
  
  // Color Palette
  themeColor: string; // primary e.g. "#6366f1"
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  textColor?: string;
  backgroundColor?: string;
  
  // Hero Customizer
  heroTitle?: string;
  heroSubtitle?: string;
  heroBadgeText?: string;
  heroButtonText?: string;
  enable3DHero?: boolean;
  hero3DStyle?: 'geometry3d' | 'floating_cards' | 'math_matrix' | 'particles' | 'none';
  
  // About Section Customizer
  aboutTitle?: string;
  aboutDescription?: string;
  aboutPoints?: string[];
  customStats?: CustomStats;
  
  // Social & Interactive
  contactInfo?: ContactInfo;
  testimonials?: TestimonialItem[];
  faqItems?: FaqItem[];
  
  customDomain?: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
  stats?: {
    totalStudents: number;
    totalCourses: number;
    activeCodes: number;
  };
}

export interface Course {
  id: string;
  tenantId: string;
  title: string;
  description: string;
  gradeLevel: string; // e.g. "الصف الثالث الثانوي"
  thumbnailUrl?: string;
  price?: number;
  durationHours?: number;
  status: 'published' | 'draft';
  createdAt: string;
  updatedAt: string;
  sectionsCount?: number;
  lessonsCount?: number;
}

export interface Section {
  id: string;
  tenantId: string;
  courseId: string;
  title: string;
  order: number;
  createdAt: string;
}

export interface LessonFile {
  id: string;
  name: string;
  fileUrl: string;
  fileType: string;
  sizeBytes?: number;
}

export interface Lesson {
  id: string;
  tenantId: string;
  courseId: string;
  sectionId: string;
  title: string;
  description?: string;
  order: number;
  videoUrl?: string;
  videoDurationSeconds?: number;
  videoProvider?: 'cdn' | 'youtube' | 'vimeo' | 'custom';
  files: LessonFile[];
  notes?: string;
  homeworkId?: string;
  examId?: string;
  isFreePreview?: boolean;
  createdAt: string;
}

export interface SubscriptionCode {
  id: string;
  tenantId: string;
  courseId?: string | null; // null means platform-wide all courses
  code: string; // e.g. "MATH-SEC3-2026"
  durationDays: number; // e.g. 7, 15, 30, 60, 90, 180, 365
  maxUses: number; // e.g. 1 or 50
  usedCount: number;
  status: 'active' | 'expired' | 'revoked';
  expiresAt?: string; // code valid until
  createdAt: string;
  createdBy: string;
  notes?: string;
}

export interface CodeRedemptionLog {
  id: string;
  tenantId: string;
  codeId: string;
  code: string;
  studentId: string;
  studentName: string;
  courseId?: string | null;
  durationDays: number;
  redeemedAt: string;
  expiresAt: string;
}

export interface Enrollment {
  id: string;
  tenantId: string;
  studentId: string;
  courseId?: string | null; // null for full tenant subscription
  subscribedAt: string;
  expiresAt: string; // timestamp ISO string
  status: 'active' | 'expired';
  lastCodeUsed?: string;
}

export interface Question {
  id: string;
  type: 'multiple_choice' | 'true_false' | 'short_answer';
  text: string;
  imageUrl?: string;
  options?: { id: string; text: string }[];
  correctAnswer: string; // option id or string value
  explanation: string;
  points: number;
}

export interface Exam {
  id: string;
  tenantId: string;
  courseId: string;
  lessonId?: string;
  title: string;
  description?: string;
  durationMinutes: number; // 0 for unlimited
  passingScorePercentage: number; // e.g. 60
  questions: Question[];
  status: 'published' | 'draft';
  allowRetake: boolean;
  maxAttempts: number;
  shuffleQuestions?: boolean;
  createdAt: string;
}

export interface ExamDraft {
  id: string;
  tenantId: string;
  examId: string;
  studentId: string;
  answers: Record<string, string>; // questionId -> selectedOptionId
  remainingSeconds: number;
  lastAutosavedAt: string;
}

export interface ExamSubmission {
  id: string;
  tenantId: string;
  examId: string;
  studentId: string;
  studentName: string;
  idempotencyKey?: string;
  answers: Record<string, string>;
  score: number;
  maxScore: number;
  percentage: number;
  isPassed: boolean;
  attemptNumber: number;
  timeSpentSeconds: number;
  submittedAt: string;
  questionResults: {
    questionId: string;
    studentAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    pointsEarned: number;
    explanation: string;
  }[];
}

export interface Homework {
  id: string;
  tenantId: string;
  courseId: string;
  lessonId?: string;
  title: string;
  instructions: string;
  dueDate?: string;
  attachmentUrl?: string;
  createdAt: string;
}

export interface HomeworkSubmission {
  id: string;
  tenantId: string;
  homeworkId: string;
  studentId: string;
  studentName: string;
  content: string;
  fileUrl?: string;
  status: 'submitted' | 'graded';
  grade?: number; // 0-100
  feedback?: string;
  submittedAt: string;
  gradedAt?: string;
}

export interface StudentProgress {
  id: string;
  tenantId: string;
  studentId: string;
  lessonId: string;
  courseId: string;
  completed: boolean;
  watchTimeSeconds: number;
  lastPositionSeconds?: number;
  lastAccessedAt: string;
}

export interface Announcement {
  id: string;
  tenantId: string;
  title: string;
  content: string;
  badge?: string;
  imageUrl?: string;
  pinned: boolean;
  createdAt: string;
}

export interface MediaItem {
  id: string;
  tenantId: string;
  name: string;
  url: string;
  fileType: 'image' | 'pdf' | 'video' | 'document' | 'other';
  sizeBytes: number;
  createdAt: string;
}

export interface Notification {
  id: string;
  tenantId: string;
  userId: string; // student or teacher
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface SystemSettings {
  superAdminName: string;
  superAdminTitle: string;
  superAdminPhone: string;
  superAdminEmail: string;
  platformName: string;
  allowPublicTeacherRegistration: boolean;
  maintenanceMode: boolean;
  lastBackupDate?: string;
}
