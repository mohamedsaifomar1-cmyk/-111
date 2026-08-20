import express, { Request, Response } from 'express';
import { db } from '../db';
import {
  hashPassword,
  comparePassword,
  generateToken,
  authenticateToken,
  AuthRequest,
} from '../auth';

const router = express.Router();

// Check if system requires initial super admin setup
router.get('/setup-status', (_req: Request, res: Response) => {
  const hasSuperAdmin = db.getState().users.some((u) => u.role === 'super_admin');
  return res.json({
    success: true,
    needsSetup: !hasSuperAdmin,
  });
});

// Initial Setup for Platform Owner / First Super Admin
router.post('/initial-setup', async (req: Request, res: Response) => {
  try {
    const hasSuperAdmin = db.getState().users.some((u) => u.role === 'super_admin');
    if (hasSuperAdmin) {
      return res.status(403).json({
        success: false,
        error: 'تم تهيئة حساب مالك المنصة (Super Admin) مسبقاً. لا يمكن إنشاء حساب إداري رئيسي بدون تسجيل الدخول أولاً.',
      });
    }

    const { name, email, password, phone, platformName, title } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'يرجى إدخال الاسم بالكامل، البريد الإلكتروني، وكلمة المرور.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'يجب أن تكون كلمة المرور 6 أحرف أو أرقام على الأقل.',
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = db.getUserByEmail(cleanEmail);
    if (existing) {
      return res.status(400).json({
        success: false,
        error: 'هذا البريد الإلكتروني مسجل بالفعل لمستخدم آخر.',
      });
    }

    const passwordHash = await hashPassword(password);

    const superAdmin = db.createUser({
      name: name.trim(),
      email: cleanEmail,
      phone: phone ? phone.trim() : '',
      passwordHash,
      role: 'super_admin',
      status: 'active',
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
    });

    // Update global system settings
    db.updateSettings({
      superAdminName: name.trim(),
      superAdminEmail: cleanEmail,
      superAdminPhone: phone ? phone.trim() : '01558521369',
      superAdminTitle: title ? title.trim() : `م. ${name.trim()}`,
      platformName: platformName ? platformName.trim() : 'EduPlatform',
    });

    const token = generateToken({
      id: superAdmin.id,
      email: superAdmin.email,
      role: superAdmin.role,
      tenantId: null,
      name: superAdmin.name,
    });

    return res.status(201).json({
      success: true,
      message: 'تم إعداد حساب مالك المنصة بنجاح وتفعيل النظام!',
      token,
      user: {
        id: superAdmin.id,
        name: superAdmin.name,
        email: superAdmin.email,
        phone: superAdmin.phone,
        role: superAdmin.role,
        avatarUrl: superAdmin.avatarUrl,
        tenantId: null,
      },
    });
  } catch (err: any) {
    console.error('Initial setup error:', err);
    return res.status(500).json({
      success: false,
      error: 'حدث خطأ أثناء إعداد الحساب، يرجى المحاولة مرة أخرى.',
    });
  }
});

// Register new user (student or public teacher)
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone, role = 'student', tenantSlug, gradeLevel = 'الصف الثالث الثانوي' } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'يرجى إدخال جميع البيانات المطلوبة.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, error: 'يجب أن لا تقل كلمة المرور عن 6 أحرف.' });
    }

    let tenantId: string | null = null;
    let tenant = null;
    if (tenantSlug) {
      tenant = db.getTenantBySlug(tenantSlug);
      if (tenant) {
        tenantId = tenant.id;
      }
    }

    // If student registering, tenant is mandatory
    if (role === 'student') {
      if (!tenantId || !tenant) {
        return res.status(400).json({ success: false, error: 'المنصة التعليمية المحددة غير موجودة.' });
      }
      // Check if tenant is active
      if (tenant.status !== 'active') {
        return res.status(403).json({
          success: false,
          error: 'تم إيقاف هذه المنصة التعليمية مؤقتاً من قِبل إدارة النظام ولا تقبل تسجيل طلاب جدد حالياً.',
        });
      }
    }

    // Check email uniqueness within tenant
    const existing = db.getUserByEmail(email, tenantId);
    if (existing) {
      return res.status(400).json({
        success: false,
        error: 'البريد الإلكتروني مسجل بالفعل في هذه المنصة. يرجى تسجيل الدخول بدلاً من ذلك.',
      });
    }

    const passwordHash = await hashPassword(password);

    const newUser = db.createUser({
      tenantId,
      name,
      email: email.trim().toLowerCase(),
      phone: phone || '',
      gradeLevel: role === 'student' ? gradeLevel : undefined,
      passwordHash,
      role: role === 'teacher' ? 'teacher' : 'student',
      status: 'active',
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
    });

    const token = generateToken({
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
      tenantId: newUser.tenantId,
      name: newUser.name,
    });

    const userTenant = tenantId ? db.getTenantById(tenantId) : null;

    return res.status(201).json({
      success: true,
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        gradeLevel: newUser.gradeLevel,
        role: newUser.role,
        avatarUrl: newUser.avatarUrl,
        tenantId: newUser.tenantId,
      },
      tenant: userTenant,
    });
  } catch (err: any) {
    console.error('Registration error:', err);
    return res.status(500).json({ success: false, error: 'حدث خطأ أثناء إنشاء الحساب، يرجى المحاولة لاحقاً.' });
  }
});

// Login
router.post('/login', async (req: AuthRequest, res: Response) => {
  try {
    const { email, password, tenantSlug } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'يرجى إدخال البريد الإلكتروني وكلمة المرور.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    let tenantId: string | null = null;
    let tenant = null;
    if (tenantSlug) {
      tenant = db.getTenantBySlug(tenantSlug);
      if (tenant) {
        tenantId = tenant.id;
      }
    }

    // Try finding user within tenant or globally
    let user = db.getUserByEmail(cleanEmail, tenantId);

    if (!user) {
      user = db.getUserByEmail(cleanEmail);
    }

    if (!user) {
      return res.status(401).json({ success: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
    }

    if (user.tenantId && !tenant) {
      tenant = db.getTenantById(user.tenantId) || null;
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ success: false, error: 'تم تجميد هذا الحساب من قِبل إدارة المنصة.' });
    }

    // Check if associated tenant is inactive (exempt super_admin)
    if (user.role !== 'super_admin') {
      const userTenant = user.tenantId ? db.getTenantById(user.tenantId) : tenant;
      if (userTenant && userTenant.status !== 'active') {
        return res.status(403).json({
          success: false,
          error: 'تم إيقاف هذه المنصة التعليمية مؤقتاً من قِبل إدارة النظام. يرجى التواصل مع إدارة المنصة أو الدعم الفني.',
        });
      }
    }

    let isValid = await comparePassword(password, user.passwordHash);
    
    // Support common demo password variants for the default demo seed accounts for convenience in testing
    if (!isValid) {
      const isDemoAccount = ['omar@eduplatform.com', 'mr.ahmed@eduplatform.com', 'mahmoud@student.com', 'sara@student.com'].includes(cleanEmail);
      if (isDemoAccount) {
        const acceptableDemoPasswords = ['123456', '12345678', 'admin123', 'admin123_secure', 'teacher123', 'teacher123_secure', 'student123', 'student123_secure'];
        if (acceptableDemoPasswords.includes(password.trim())) {
          isValid = true;
        }
      }
    }

    if (!isValid) {
      return res.status(401).json({ success: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
      name: user.name,
    });

    const userTenant = user.tenantId ? db.getTenantById(user.tenantId) : tenant;

    return res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        gradeLevel: user.gradeLevel,
        role: user.role,
        avatarUrl: user.avatarUrl,
        tenantId: user.tenantId,
      },
      tenant: userTenant,
    });
  } catch (err: any) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, error: 'حدث خطأ أثناء تسجيل الدخول، يرجى المحاولة لاحقاً.' });
  }
});

// Current User Session
router.get('/me', authenticateToken, (req: AuthRequest, res: Response) => {
  const user = db.getUserById(req.user!.id);
  if (!user) {
    return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });
  }

  const tenant = user.tenantId ? db.getTenantById(user.tenantId) : null;
  const settings = db.getSettings();

  return res.json({
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      gradeLevel: user.gradeLevel,
      role: user.role,
      avatarUrl: user.avatarUrl,
      tenantId: user.tenantId,
    },
    tenant,
    settings: {
      superAdminName: settings.superAdminName,
      superAdminTitle: settings.superAdminTitle,
      superAdminPhone: settings.superAdminPhone,
      platformName: settings.platformName,
    },
  });
});

// Update Profile
router.put('/profile', authenticateToken, (req: AuthRequest, res: Response) => {
  const { name, phone, avatarUrl, gradeLevel } = req.body;
  const updated = db.updateUser(req.user!.id, {
    ...(name ? { name } : {}),
    ...(phone !== undefined ? { phone } : {}),
    ...(avatarUrl ? { avatarUrl } : {}),
    ...(gradeLevel !== undefined ? { gradeLevel } : {}),
  });

  return res.json({ success: true, user: updated });
});

export default router;
