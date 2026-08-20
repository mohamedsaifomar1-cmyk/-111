import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserRole } from './types';
import { db } from './db';

const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      console.warn('⚠️ WARNING: JWT_SECRET is not set in environment variables! Using default fallback in production is insecure.');
    }
    return 'eduplatform_secure_jwt_secret_key_2026';
  }
  return secret;
};

const JWT_SECRET = getJwtSecret();

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: UserRole;
    tenantId?: string | null;
    name: string;
  };
  tenant?: any;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(payload: {
  id: string;
  email: string;
  role: UserRole;
  tenantId?: string | null;
  name: string;
}): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '30d' });
}

export function authenticateToken(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) {
    return res.status(401).json({ success: false, error: 'يجب تسجيل الدخول أولاً للمتابعة.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ success: false, error: 'جلسة الدخول منتهية أو غير صالحة. يرجى تسجيل الدخول مجدداً.' });
  }
}

export function requireRole(allowedRoles: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'غير مصرح به.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'ليس لديك الصلاحيات الكافية للوصول إلى هذا القسم.',
      });
    }
    next();
  };
}

export function resolveTenantMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  // Tenant can be passed via Header (x-tenant-slug), query parameter (?tenant=...), or subdomain
  const tenantSlug =
    (req.headers['x-tenant-slug'] as string) ||
    (req.query.tenant as string) ||
    'ahmed'; // fallback default demo tenant

  if (tenantSlug) {
    const tenant = db.getTenantBySlug(tenantSlug);
    if (tenant) {
      req.tenant = tenant;
    }
  }
  next();
}
