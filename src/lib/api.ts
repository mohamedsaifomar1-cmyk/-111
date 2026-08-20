const API_BASE = '/api';

export function getAuthToken(): string | null {
  return localStorage.getItem('eduplatform_token');
}

export function setAuthToken(token: string | null) {
  if (token) {
    localStorage.setItem('eduplatform_token', token);
  } else {
    localStorage.removeItem('eduplatform_token');
  }
}

export function getStoredTenantSlug(): string {
  return localStorage.getItem('eduplatform_tenant_slug') || 'ahmed';
}

export function setStoredTenantSlug(slug: string) {
  localStorage.setItem('eduplatform_tenant_slug', slug);
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  const tenantSlug = getStoredTenantSlug();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-tenant-slug': tenantSlug,
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'حدث خطأ غير متوقع، يرجى المحاولة لاحقاً.');
    }

    return data as T;
  } catch (err: any) {
    console.error(`API error on [${endpoint}]:`, err);
    throw err;
  }
}

export const api = {
  // Auth & Setup
  auth: {
    getSetupStatus: () => apiRequest('/auth/setup-status'),
    initialSetup: (data: { name: string; email: string; password: string; phone?: string; platformName?: string; title?: string }) =>
      apiRequest('/auth/initial-setup', { method: 'POST', body: JSON.stringify(data) }),
    login: (credentials: { email: string; password: string; tenantSlug?: string }) =>
      apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    register: (data: { name: string; email: string; password: string; phone?: string; role?: string; gradeLevel?: string; tenantSlug?: string }) =>
      apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    me: () => apiRequest('/auth/me'),
    updateProfile: (data: { name?: string; phone?: string; avatarUrl?: string; gradeLevel?: string }) =>
      apiRequest('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }),
  },

  // Super Admin
  admin: {
    getStats: () => apiRequest('/admin/stats'),
    getTenants: () => apiRequest('/admin/tenants'),
    createTenant: (data: any) => apiRequest('/admin/tenants', { method: 'POST', body: JSON.stringify(data) }),
    updateTenant: (id: string, data: any) => apiRequest(`/admin/tenants/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteTenant: (id: string) => apiRequest(`/admin/tenants/${id}`, { method: 'DELETE' }),
    toggleTenantStatus: (id: string) => apiRequest(`/admin/tenants/${id}/toggle-status`, { method: 'POST' }),
    getProfile: () => apiRequest('/admin/profile'),
    updateProfile: (data: any) => apiRequest('/admin/profile', { method: 'PUT', body: JSON.stringify(data) }),
    exportBackup: () => apiRequest('/admin/backup'),
    restoreBackup: (backupData: any) => apiRequest('/admin/restore', { method: 'POST', body: JSON.stringify({ backupData }) }),
  },

  // Teacher
  teacher: {
    getPlatform: (tenantId?: string) => apiRequest(`/teacher/platform${tenantId ? `?tenantId=${tenantId}` : ''}`),
    updatePlatform: (data: any) => apiRequest('/teacher/platform', { method: 'PUT', body: JSON.stringify(data) }),
    uploadMedia: (data: { name: string; url: string; fileType?: string; sizeBytes?: number }) =>
      apiRequest('/teacher/upload', { method: 'POST', body: JSON.stringify(data) }),
    getMedia: () => apiRequest('/teacher/media'),
    deleteMedia: (id: string) => apiRequest(`/teacher/media/${id}`, { method: 'DELETE' }),
    getAnnouncements: () => apiRequest('/teacher/announcements'),
    createAnnouncement: (data: any) => apiRequest('/teacher/announcements', { method: 'POST', body: JSON.stringify(data) }),
    updateAnnouncement: (id: string, data: any) => apiRequest(`/teacher/announcements/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteAnnouncement: (id: string) => apiRequest(`/teacher/announcements/${id}`, { method: 'DELETE' }),
    getCourses: () => apiRequest('/teacher/courses'),
    createCourse: (data: any) => apiRequest('/teacher/courses', { method: 'POST', body: JSON.stringify(data) }),
    updateCourse: (id: string, data: any) => apiRequest(`/teacher/courses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteCourse: (id: string) => apiRequest(`/teacher/courses/${id}`, { method: 'DELETE' }),
    getCourseStructure: (courseId: string) => apiRequest(`/teacher/courses/${courseId}/structure`),
    createSection: (data: any) => apiRequest('/teacher/sections', { method: 'POST', body: JSON.stringify(data) }),
    updateSection: (id: string, data: any) => apiRequest(`/teacher/sections/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteSection: (id: string) => apiRequest(`/teacher/sections/${id}`, { method: 'DELETE' }),
    createLesson: (data: any) => apiRequest('/teacher/lessons', { method: 'POST', body: JSON.stringify(data) }),
    updateLesson: (id: string, data: any) => apiRequest(`/teacher/lessons/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteLesson: (id: string) => apiRequest(`/teacher/lessons/${id}`, { method: 'DELETE' }),
    getCodes: () => apiRequest('/teacher/codes'),
    createCode: (data: any) => apiRequest('/teacher/codes', { method: 'POST', body: JSON.stringify(data) }),
    createBatchCodes: (data: any) => apiRequest('/teacher/codes/batch', { method: 'POST', body: JSON.stringify(data) }),
    updateCode: (id: string, data: any) => apiRequest(`/teacher/codes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    getRedemptionLogs: () => apiRequest('/teacher/redemptions'),
    getStudents: () => apiRequest('/teacher/students'),
    grantSubscription: (data: { studentId: string; durationDays: number; courseId?: string | null }) =>
      apiRequest('/teacher/students/grant-subscription', { method: 'POST', body: JSON.stringify(data) }),
    getExams: () => apiRequest('/teacher/exams'),
    createExam: (data: any) => apiRequest('/teacher/exams', { method: 'POST', body: JSON.stringify(data) }),
    updateExam: (id: string, data: any) => apiRequest(`/teacher/exams/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteExam: (id: string) => apiRequest(`/teacher/exams/${id}`, { method: 'DELETE' }),
    getExamSubmissions: (examId: string) => apiRequest(`/teacher/exams/${examId}/submissions`),
    getHomework: () => apiRequest('/teacher/homework'),
    createHomework: (data: any) => apiRequest('/teacher/homework', { method: 'POST', body: JSON.stringify(data) }),
    updateHomework: (id: string, data: any) => apiRequest(`/teacher/homework/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteHomework: (id: string) => apiRequest(`/teacher/homework/${id}`, { method: 'DELETE' }),
    getHomeworkSubmissions: (hwId: string) => apiRequest(`/teacher/homework/${hwId}/submissions`),
    gradeHomework: (data: { submissionId: string; grade: number; feedback: string }) =>
      apiRequest('/teacher/homework/grade', { method: 'POST', body: JSON.stringify(data) }),
    getAnalytics: () => apiRequest('/teacher/analytics'),
  },

  // Student
  student: {
    getTenantInfo: (slug?: string) => apiRequest(`/student/tenant-info${slug ? `?slug=${slug}` : ''}`),
    getCourses: () => apiRequest('/student/courses'),
    getCourseDetails: (courseId: string) => apiRequest(`/student/courses/${courseId}`),
    redeemCode: (code: string, tenantSlug?: string) =>
      apiRequest('/student/redeem-code', { method: 'POST', body: JSON.stringify({ code, tenantSlug }) }),
    updateLessonProgress: (lessonId: string, data: { courseId: string; completed?: boolean; watchTimeSeconds?: number }) =>
      apiRequest(`/student/lessons/${lessonId}/progress`, { method: 'POST', body: JSON.stringify(data) }),
    getExam: (examId: string) => apiRequest(`/student/exams/${examId}`),
    saveExamDraft: (examId: string, data: { answers: Record<string, string>; remainingSeconds: number }) =>
      apiRequest(`/student/exams/${examId}/autosave`, { method: 'POST', body: JSON.stringify(data) }),
    submitExam: (examId: string, data: { answers: Record<string, string>; timeSpentSeconds: number; idempotencyKey?: string }) =>
      apiRequest(`/student/exams/${examId}/submit`, { method: 'POST', body: JSON.stringify(data) }),
    getMyExamSubmissions: (examId: string) => apiRequest(`/student/exams/${examId}/my-submissions`),
    submitHomework: (homeworkId: string, data: { content: string; fileUrl?: string }) =>
      apiRequest(`/student/homework/${homeworkId}/submit`, { method: 'POST', body: JSON.stringify(data) }),
    getMyGrades: () => apiRequest('/student/my-grades'),
    getAnnouncements: () => apiRequest('/student/announcements'),
    getNotifications: () => apiRequest('/student/notifications'),
    markNotificationRead: (id: string) => apiRequest(`/student/notifications/${id}/read`, { method: 'POST' }),
  },
};
