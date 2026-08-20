export type UserRole = 'super_admin' | 'teacher' | 'student';

export interface User {
  id: string;
  tenantId?: string | null;
  name: string;
  email: string;
  phone?: string;
  gradeLevel?: string;
  role: UserRole;
  avatarUrl?: string;
  status?: 'active' | 'suspended';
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
  slug: string;
  name: string;
  teacherName: string;
  teacherTitle?: string;
  teacherEmail: string;
  teacherPhone: string;
  subject: string;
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
  themeColor: string;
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
  stats?: {
    totalStudents: number;
    totalCourses: number;
    activeCodes: number;
    activeEnrollmentsCount?: number;
  };
}

export interface Course {
  id: string;
  tenantId: string;
  title: string;
  description: string;
  gradeLevel: string;
  thumbnailUrl?: string;
  price?: number;
  durationHours?: number;
  status: 'published' | 'draft';
  sectionsCount?: number;
  lessonsCount?: number;
  hasAccess?: boolean;
  daysRemaining?: number;
  expiresAt?: string | null;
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
  isCompleted?: boolean;
  watchTimeSeconds?: number;
}

export interface Section {
  id: string;
  tenantId: string;
  courseId: string;
  title: string;
  order: number;
  lessons?: Lesson[];
}

export interface SubscriptionCode {
  id: string;
  tenantId: string;
  courseId?: string | null;
  code: string;
  durationDays: number;
  maxUses: number;
  usedCount: number;
  status: 'active' | 'expired' | 'revoked';
  expiresAt?: string;
  createdAt: string;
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

export interface Question {
  id: string;
  type: 'multiple_choice' | 'true_false' | 'short_answer';
  text: string;
  imageUrl?: string;
  options?: { id: string; text: string }[];
  correctAnswer?: string;
  explanation?: string;
  points: number;
}

export interface Exam {
  id: string;
  tenantId: string;
  courseId: string;
  lessonId?: string;
  title: string;
  description?: string;
  durationMinutes: number;
  passingScorePercentage: number;
  questions: Question[];
  status: 'published' | 'draft';
  allowRetake?: boolean;
  maxAttempts?: number;
  submissionsCount?: number;
  attemptsCount?: number;
}

export interface ExamDraft {
  answers: Record<string, string>;
  remainingSeconds: number;
  lastAutosavedAt: string;
}

export interface QuestionResult {
  questionId: string;
  studentAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  pointsEarned: number;
  explanation: string;
}

export interface ExamSubmission {
  id: string;
  tenantId: string;
  examId: string;
  studentId: string;
  studentName: string;
  answers: Record<string, string>;
  score: number;
  maxScore: number;
  percentage: number;
  isPassed: boolean;
  attemptNumber: number;
  timeSpentSeconds: number;
  submittedAt: string;
  questionResults: QuestionResult[];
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
  submissionsCount?: number;
  pendingCount?: number;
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
  grade?: number;
  feedback?: string;
  submittedAt: string;
  gradedAt?: string;
}

export interface StudentListItem {
  id: string;
  name: string;
  email: string;
  phone?: string;
  createdAt: string;
  status: string;
  avatarUrl?: string;
  subscription: {
    hasAccess: boolean;
    expiresAt: string | null;
    daysRemaining: number;
    lastCodeUsed: string | null;
  };
  stats: {
    examsTaken: number;
    averageExamScore: number | null;
    homeworkCount: number;
    lessonsCompleted: number;
  };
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
  userId: string;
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
}
