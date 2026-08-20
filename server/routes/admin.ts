import express, { Response } from 'express';
import { db } from '../db';
import { authenticateToken, requireRole, hashPassword, AuthRequest } from '../auth';

const router = express.Router();

// Middleware: all admin routes require authenticated super_admin role
router.use(authenticateToken);
router.use(requireRole(['super_admin']));

// Super Admin Overview Metrics
router.get('/stats', (req: AuthRequest, res: Response) => {
  const state = db.getState();
  const tenants = state.tenants;
  const students = state.users.filter((u) => u.role === 'student');
  const teachers = state.users.filter((u) => u.role === 'teacher');
  const courses = state.courses;
  const enrollments = state.enrollments;
  const activeEnrollments = enrollments.filter(
    (e) => new Date(e.expiresAt) > new Date() && e.status === 'active'
  );
  const examSubmissions = state.examSubmissions;

  return res.json({
    success: true,
    stats: {
      totalTenants: tenants.length,
      activeTenants: tenants.filter((t) => t.status === 'active').length,
      totalTeachers: teachers.length,
      totalStudents: students.length,
      totalCourses: courses.length,
      totalActiveEnrollments: activeEnrollments.length,
      totalExamSubmissions: examSubmissions.length,
      totalCodesRedeemed: state.codeRedemptionLogs.length,
      dbVersion: state.version,
      serverTime: new Date().toISOString(),
    },
  });
});

// Tenants List with details
router.get('/tenants', (req: AuthRequest, res: Response) => {
  const state = db.getState();
  const tenantsWithStats = state.tenants.map((t) => {
    const tenantCourses = state.courses.filter((c) => c.tenantId === t.id);
    const tenantStudents = state.users.filter((u) => u.role === 'student' && u.tenantId === t.id);
    const tenantCodes = state.subscriptionCodes.filter((c) => c.tenantId === t.id);
    const activeEnrollments = state.enrollments.filter(
      (e) => e.tenantId === t.id && new Date(e.expiresAt) > new Date()
    );

    return {
      ...t,
      stats: {
        totalStudents: tenantStudents.length,
        totalCourses: tenantCourses.length,
        activeCodes: tenantCodes.filter((c) => c.status === 'active').length,
        activeEnrollmentsCount: activeEnrollments.length,
      },
    };
  });

  return res.json({ success: true, tenants: tenantsWithStats });
});

// Create New Teacher Tenant & Teacher Account
router.post('/tenants', async (req: AuthRequest, res: Response) => {
  try {
    const {
      slug,
      name,
      teacherName,
      teacherEmail,
      teacherPhone,
      subject,
      bio,
      themeColor = '#6366f1',
      password = 'teacher123_secure',
      customDomain,
    } = req.body;

    if (!slug || !name || !teacherName || !teacherEmail || !subject) {
      return res.status(400).json({
        success: false,
        error: 'يرجى إدخال جميع الحقول الإلزامية (اسم المنصة، الرابط المختصر، اسم المدرس، البريد، والمادة).',
      });
    }

    // Check slug uniqueness
    const cleanSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
    if (db.getTenantBySlug(cleanSlug)) {
      return res.status(400).json({
        success: false,
        error: `الرابط المختصر "${cleanSlug}" مستخدم بالفعل لمنصة أخرى. اختر اسماً مختلفاً.`,
      });
    }

    // Check teacher email uniqueness
    const existingUser = db.getUserByEmail(teacherEmail);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: `البريد الإلكتروني "${teacherEmail}" مسجل مسبقاً في النظام.`,
      });
    }

    // Create Tenant
    const newTenant = db.createTenant({
      slug: cleanSlug,
      name: name.trim(),
      teacherName: teacherName.trim(),
      teacherEmail: teacherEmail.trim().toLowerCase(),
      teacherPhone: teacherPhone || '',
      subject: subject.trim(),
      bio: bio || `منصة الأستاذ ${teacherName} التعليمية لمادة ${subject}`,
      themeColor,
      status: 'active',
      customDomain: customDomain || `${cleanSlug}.eduplatform.com`,
      logoUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(teacherName)}`,
      bannerUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1200&auto=format&fit=crop&q=80',
    });

    // Create Teacher User
    const passwordHash = await hashPassword(password);
    const newTeacherUser = db.createUser({
      tenantId: newTenant.id,
      name: teacherName.trim(),
      email: teacherEmail.trim().toLowerCase(),
      phone: teacherPhone || '',
      passwordHash,
      role: 'teacher',
      status: 'active',
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(teacherName)}`,
    });

    return res.status(201).json({
      success: true,
      tenant: newTenant,
      teacherUser: {
        id: newTeacherUser.id,
        email: newTeacherUser.email,
        name: newTeacherUser.name,
      },
      message: `تم إنشاء منصة "${newTenant.name}" ورابطها: ${newTenant.slug}.yourplatform.com بنجاح!`,
    });
  } catch (err: any) {
    console.error('Error creating tenant:', err);
    return res.status(500).json({ success: false, error: 'حدث خطأ أثناء إنشاء المنصة.' });
  }
});

// Update Tenant
router.put('/tenants/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const updates = req.body;
  const updated = db.updateTenant(id, updates);
  if (!updated) {
    return res.status(404).json({ success: false, error: 'المنصة غير موجودة.' });
  }
  return res.json({ success: true, tenant: updated });
});

// Toggle Tenant Status (Active / Inactive)
router.post('/tenants/:id/toggle-status', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const tenant = db.getTenantById(id);
  if (!tenant) {
    return res.status(404).json({ success: false, error: 'المنصة غير موجودة.' });
  }
  const newStatus = tenant.status === 'active' ? 'inactive' : 'active';
  const updated = db.updateTenant(id, { status: newStatus });
  return res.json({ success: true, tenant: updated });
});

// Delete Tenant
router.delete('/tenants/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const deleted = db.deleteTenant(id);
  return res.json({ success: deleted });
});

// Super Admin Profile & System Settings
router.get('/profile', (req: AuthRequest, res: Response) => {
  const settings = db.getSettings();
  const superAdmin = db.getUserById(req.user!.id);
  return res.json({
    success: true,
    settings,
    adminUser: superAdmin
      ? {
          id: superAdmin.id,
          name: superAdmin.name,
          email: superAdmin.email,
          phone: superAdmin.phone,
          avatarUrl: superAdmin.avatarUrl,
        }
      : null,
  });
});

router.put('/profile', async (req: AuthRequest, res: Response) => {
  const {
    superAdminName,
    superAdminTitle,
    superAdminPhone,
    superAdminEmail,
    platformName,
    newPassword,
  } = req.body;

  const updatedSettings = db.updateSettings({
    ...(superAdminName ? { superAdminName } : {}),
    ...(superAdminTitle ? { superAdminTitle } : {}),
    ...(superAdminPhone ? { superAdminPhone } : {}),
    ...(superAdminEmail ? { superAdminEmail } : {}),
    ...(platformName ? { platformName } : {}),
  });

  if (newPassword && newPassword.length >= 6) {
    const passwordHash = await hashPassword(newPassword);
    db.updateUser(req.user!.id, {
      name: superAdminName || req.user!.name,
      email: superAdminEmail || req.user!.email,
      phone: superAdminPhone,
      passwordHash,
    });
  } else {
    db.updateUser(req.user!.id, {
      name: superAdminName || req.user!.name,
      email: superAdminEmail || req.user!.email,
      phone: superAdminPhone,
    });
  }

  return res.json({ success: true, settings: updatedSettings });
});

// Backup Export
router.get('/backup', (req: AuthRequest, res: Response) => {
  const backup = db.exportBackup();
  res.setHeader('Content-Type', 'application/json');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename=eduplatform_backup_${Date.now()}.json`
  );
  return res.json(backup);
});

// Backup Restore
router.post('/restore', (req: AuthRequest, res: Response) => {
  try {
    const { backupData } = req.body;
    if (!backupData) {
      return res.status(400).json({ success: false, error: 'بيانات النسخة الاحتياطية مفقودة.' });
    }
    const dataToRestore = backupData.data ? backupData.data : backupData;
    db.restoreBackup(dataToRestore);
    return res.json({ success: true, message: 'تم استرجاع النسخة الاحتياطية بنجاح!' });
  } catch (err: any) {
    console.error('Restore error:', err);
    return res.status(400).json({ success: false, error: err.message || 'فشل استرجاع النسخة الاحتياطية.' });
  }
});

export default router;
