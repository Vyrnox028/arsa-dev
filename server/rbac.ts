import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';

export type Role = 'user' | 'creator' | 'expert' | 'staff' | 'admin';
export type PrimaryRole = 'USER' | 'STAFF' | 'ADMIN';

export type StaffPermission =
  | 'CONTENT_MODERATION'
  | 'USER_REPORTS'
  | 'MARKETPLACE_REVIEW'
  | 'CHALLENGE_MANAGEMENT'
  | 'COMMUNITY_MODERATION'
  | 'ACCOUNT_RESTRICTION';

export interface StaffAccountRecord {
  id: string;
  userId: string;
  username: string;
  email: string;
  displayName: string;
  role: 'staff';
  permissions: StaffPermission[];
  isActive: boolean;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  twoFactorEnrolledAt?: string;
  lastLoginAt?: string;
  createdBy: string;
  createdAt: string;
  passwordHash: string;
  salt: string;
  failedLoginAttempts: number;
  lockedUntil?: number;
}

export interface AdminAccountRecord {
  id: string;
  userId: string;
  username: string;
  email: string;
  displayName: string;
  role: 'admin';
  isActive: boolean;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  twoFactorEnrolledAt?: string;
  lastLoginAt?: string;
  createdAt: string;
  passwordHash: string;
  salt: string;
  failedLoginAttempts: number;
  lockedUntil?: number;
}

export interface UserAccountRecord {
  uid: string;
  username: string;
  displayName: string;
  email: string;
  role: Role;
  status: 'active' | 'suspended' | 'warned' | 'banned';
  suspendedReason?: string;
  suspendedAt?: string;
  warningsCount: number;
  reportsReceivedCount: number;
  joinedAt: string;
}

export interface SessionRecord {
  token: string;
  userId: string;
  username: string;
  displayName: string;
  email: string;
  role: Role;
  primaryRole: PrimaryRole;
  permissions: StaffPermission[];
  twoFactorVerified: boolean;
  expiresAt: number;
  createdAt: number;
  ipAddress: string;
  userAgent: string;
}

export interface AuditLogRecord {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: 'ADMIN' | 'STAFF' | 'USER';
  action: string;
  targetType: 'user' | 'staff' | 'post' | 'comment' | 'marketplace' | 'challenge' | 'settings' | 'report';
  targetId: string;
  targetName?: string;
  details: string;
  result: 'SUCCESS' | 'DENIED' | 'FAILED';
  timestamp: string;
  ipAddress?: string;
}

export interface ReportRecord {
  id: string;
  reporterId: string;
  reporterUsername: string;
  targetId: string;
  targetType: 'post' | 'comment' | 'user' | 'marketplace';
  targetTitle?: string;
  targetPreviewUrl?: string;
  targetAuthorUsername?: string;
  reason: 'Harassment' | 'Spam' | 'Copyright concern' | 'Inappropriate content' | 'Scam/fraud' | 'Other' | 'NSFW' | 'Hate';
  details?: string;
  status: 'PENDING' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';
  resolutionDetails?: string;
  resolvedBy?: string;
  resolvedAt?: string;
  moderationActionTaken?: 'none' | 'warned' | 'content_hidden' | 'content_deleted' | 'account_suspended';
  createdAt: string;
}

export interface MarketplaceModerationRecord {
  id: string;
  postId: string;
  title: string;
  artistUsername: string;
  artistUid: string;
  priceInCoins: number;
  imageUrl: string;
  category: string;
  moderationStatus: 'APPROVED' | 'PENDING_REVIEW' | 'REJECTED' | 'HIDDEN';
  rejectionReason?: string;
  flagCount: number;
  listedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface PlatformSettingsRecord {
  maintenanceMode: boolean;
  require2faForStaff: boolean;
  require2faForAdmin: boolean;
  allowPublicRegistration: boolean;
  defaultMarketplaceFeePercent: number;
  artemisReviewStrictness: 'balanced' | 'rigorous' | 'permissive';
  maxDailyReportsPerUser: number;
  activeChallengeId?: string;
}

// ----------------------------------------------------
// Password & Crypto Utilities
// ----------------------------------------------------

export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, actualSalt, 10000, 64, 'sha512').toString('hex');
  return { hash, salt: actualSalt };
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  const computed = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return crypto.timingSafeEqual(Buffer.from(computed, 'utf-8'), Buffer.from(hash, 'utf-8'));
}

export function generateSessionToken(): string {
  return 'arsa_sec_' + crypto.randomBytes(32).toString('hex');
}

export function generate2FaSecret(): string {
  return crypto.randomBytes(10).toString('hex').toUpperCase();
}

export function generate2FaBackupCode(): string {
  return (
    Math.floor(100000 + Math.random() * 900000).toString()
  );
}

// ----------------------------------------------------
// In-Memory RBAC Store (Stateful with Realistic Seed)
// ----------------------------------------------------

class RbacStore {
  adminAccounts: Map<string, AdminAccountRecord> = new Map();
  staffAccounts: Map<string, StaffAccountRecord> = new Map();
  userAccounts: Map<string, UserAccountRecord> = new Map();
  sessions: Map<string, SessionRecord> = new Map();
  auditLogs: AuditLogRecord[] = [];
  reports: ReportRecord[] = [];
  marketplaceItems: Map<string, MarketplaceModerationRecord> = new Map();
  settings: PlatformSettingsRecord = {
    maintenanceMode: false,
    require2faForStaff: true,
    require2faForAdmin: true,
    allowPublicRegistration: true,
    defaultMarketplaceFeePercent: 5,
    artemisReviewStrictness: 'balanced',
    maxDailyReportsPerUser: 10,
    activeChallengeId: 'chal_lunar_2026'
  };

  constructor() {
    this.seedDefaults();
  }

  private seedDefaults() {
    // 1. Master Admin Seed (email: jaryan10034@gmail.com and arsa_admin)
    const adminPass = hashPassword('AdminArsa2026!');
    const masterAdmin: AdminAccountRecord = {
      id: 'admin_1',
      userId: 'admin_1',
      username: 'arsa_admin',
      email: 'jaryan10034@gmail.com',
      displayName: 'Arsa Curatorial Team',
      role: 'admin',
      isActive: true,
      twoFactorEnabled: true,
      twoFactorSecret: 'ARSA2FA9988',
      twoFactorEnrolledAt: '2024-01-01T00:00:00Z',
      createdAt: '2023-11-01T00:00:00Z',
      passwordHash: adminPass.hash,
      salt: adminPass.salt,
      failedLoginAttempts: 0
    };
    this.adminAccounts.set(masterAdmin.id, masterAdmin);

    // 2. Staff Account Seeds (with granular permissions)
    const staffPass1 = hashPassword('StaffMod2026!');
    const staffPass2 = hashPassword('StaffMarket2026!');

    const staff1: StaffAccountRecord = {
      id: 'staff_1',
      userId: 'staff_1',
      username: 'luna_guardian',
      email: 'luna.guardian@arsa.art',
      displayName: 'Luna Guardian',
      role: 'staff',
      permissions: ['CONTENT_MODERATION', 'USER_REPORTS', 'COMMUNITY_MODERATION'],
      isActive: true,
      twoFactorEnabled: true,
      twoFactorSecret: 'LUNA2FA1122',
      twoFactorEnrolledAt: '2024-02-01T00:00:00Z',
      createdBy: 'admin_1',
      createdAt: '2024-02-01T00:00:00Z',
      passwordHash: staffPass1.hash,
      salt: staffPass1.salt,
      failedLoginAttempts: 0
    };

    const staff2: StaffAccountRecord = {
      id: 'staff_2',
      userId: 'staff_2',
      username: 'marketplace_steward',
      email: 'steward@arsa.art',
      displayName: 'Marketplace Steward',
      role: 'staff',
      permissions: ['MARKETPLACE_REVIEW', 'CHALLENGE_MANAGEMENT'],
      isActive: true,
      twoFactorEnabled: true,
      twoFactorSecret: 'MKT2FA3344',
      twoFactorEnrolledAt: '2024-02-15T00:00:00Z',
      createdBy: 'admin_1',
      createdAt: '2024-02-15T00:00:00Z',
      passwordHash: staffPass2.hash,
      salt: staffPass2.salt,
      failedLoginAttempts: 0
    };

    this.staffAccounts.set(staff1.id, staff1);
    this.staffAccounts.set(staff2.id, staff2);

    // 3. User Records
    const defaultUsers: UserAccountRecord[] = [
      {
        uid: 'user_anya',
        username: 'anya_art',
        displayName: 'Anya Art',
        email: 'anya@arsa.art',
        role: 'expert',
        status: 'active',
        warningsCount: 0,
        reportsReceivedCount: 0,
        joinedAt: '2024-02-10'
      },
      {
        uid: 'user_1',
        username: 'calligraphy_master',
        displayName: 'Amir Al-Khat',
        email: 'amir@arsa.art',
        role: 'expert',
        status: 'active',
        warningsCount: 0,
        reportsReceivedCount: 0,
        joinedAt: '2024-01-15'
      },
      {
        uid: 'user_2',
        username: 'cyber_illustrator',
        displayName: 'Elena Vance',
        email: 'elena@arsa.art',
        role: 'expert',
        status: 'active',
        warningsCount: 0,
        reportsReceivedCount: 0,
        joinedAt: '2024-02-10'
      },
      {
        uid: 'user_3',
        username: 'minimal_type',
        displayName: 'Lucas Brandt',
        email: 'lucas@arsa.art',
        role: 'user',
        status: 'active',
        warningsCount: 0,
        reportsReceivedCount: 0,
        joinedAt: '2024-03-01'
      }
    ];

    for (const u of defaultUsers) {
      this.userAccounts.set(u.uid, u);
    }

    // 4. Seed Reports Queue
    this.reports = [
      {
        id: 'rep_101',
        reporterId: 'user_3',
        reporterUsername: 'minimal_type',
        targetId: 'post_sunset',
        targetType: 'post',
        targetTitle: 'Sunset Serenity',
        targetPreviewUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80',
        targetAuthorUsername: 'anya_art',
        reason: 'Copyright concern',
        details: 'User inquired about similarity to another portfolio series; requires brush attribution check.',
        status: 'PENDING',
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
      },
      {
        id: 'rep_102',
        reporterId: 'user_anya',
        reporterUsername: 'anya_art',
        targetId: 'comm_spam_1',
        targetType: 'comment',
        targetTitle: 'Comment on Ink Symphony',
        targetAuthorUsername: 'unknown_bot',
        reason: 'Spam',
        details: 'Automated referral link posted under critique response thread.',
        status: 'UNDER_REVIEW',
        createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
      },
      {
        id: 'rep_103',
        reporterId: 'user_1',
        reporterUsername: 'calligraphy_master',
        targetId: 'post_cyber_girl',
        targetType: 'post',
        targetTitle: 'Cyber Valkyrie',
        targetPreviewUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
        targetAuthorUsername: 'cyber_illustrator',
        reason: 'Inappropriate content',
        details: 'Check tag accuracy for mature theme filter.',
        status: 'RESOLVED',
        resolutionDetails: 'Reviewed by Luna Guardian: Appropriate category tags confirmed.',
        resolvedBy: 'Luna Guardian',
        resolvedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        moderationActionTaken: 'none',
        createdAt: new Date(Date.now() - 3600000 * 48).toISOString()
      }
    ];

    // 5. Seed Marketplace Items Awaiting Review
    this.marketplaceItems.set('mkt_1', {
      id: 'mkt_1',
      postId: 'post_sunset',
      title: 'Sunset Serenity (Original Print Edition)',
      artistUsername: 'anya_art',
      artistUid: 'user_anya',
      priceInCoins: 40,
      imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80',
      category: 'Painting',
      moderationStatus: 'APPROVED',
      flagCount: 0,
      listedAt: '2024-02-15T12:00:00Z',
      reviewedBy: 'Marketplace Steward',
      reviewedAt: '2024-02-15T14:00:00Z'
    });

    this.marketplaceItems.set('mkt_2', {
      id: 'mkt_2',
      postId: 'post_ink_symphony',
      title: 'Celestial Diptych - Calligraphic Brush Strokes',
      artistUsername: 'calligraphy_master',
      artistUid: 'user_1',
      priceInCoins: 85,
      imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=600&auto=format&fit=crop&q=80',
      category: 'Calligraphy',
      moderationStatus: 'PENDING_REVIEW',
      flagCount: 0,
      listedAt: new Date(Date.now() - 3600000 * 3).toISOString()
    });

    // 6. Seed Audit Logs
    this.auditLogs = [
      {
        id: 'aud_1',
        actorId: 'admin_1',
        actorName: 'Arsa Curatorial Team',
        actorRole: 'ADMIN',
        action: 'STAFF_ACCOUNT_CREATED',
        targetType: 'staff',
        targetId: 'staff_1',
        targetName: 'Luna Guardian',
        details: 'Provisioned staff account with CONTENT_MODERATION and USER_REPORTS permissions.',
        result: 'SUCCESS',
        timestamp: '2024-02-01T00:00:00Z',
        ipAddress: '127.0.0.1'
      },
      {
        id: 'aud_2',
        actorId: 'admin_1',
        actorName: 'Arsa Curatorial Team',
        actorRole: 'ADMIN',
        action: 'PLATFORM_SETTINGS_UPDATED',
        targetType: 'settings',
        targetId: 'system',
        details: 'Enforced Two-Factor Authentication for all Admin and Staff portals.',
        result: 'SUCCESS',
        timestamp: '2024-02-02T10:00:00Z',
        ipAddress: '127.0.0.1'
      },
      {
        id: 'aud_3',
        actorId: 'staff_1',
        actorName: 'Luna Guardian',
        actorRole: 'STAFF',
        action: 'REPORT_RESOLVED',
        targetType: 'report',
        targetId: 'rep_103',
        targetName: 'Report #rep_103',
        details: 'Reviewed artwork Cyber Valkyrie and confirmed appropriate content categorisation.',
        result: 'SUCCESS',
        timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
        ipAddress: '10.0.0.4'
      }
    ];
  }

  logAction(log: Omit<AuditLogRecord, 'id' | 'timestamp'>) {
    const entry: AuditLogRecord = {
      id: 'aud_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      timestamp: new Date().toISOString(),
      ...log
    };
    this.auditLogs.unshift(entry);
    // Keep max 1000 entries in memory
    if (this.auditLogs.length > 1000) {
      this.auditLogs.pop();
    }
    return entry;
  }
}

export const rbacStore = new RbacStore();

// ----------------------------------------------------
// RBAC Middleware Helpers
// ----------------------------------------------------

export interface AuthenticatedRequest extends Request {
  userSession?: SessionRecord;
}

export function extractSession(req: Request): SessionRecord | null {
  const authHeader = req.headers.authorization || req.headers['x-arsa-session-token'];
  let token = '';

  if (typeof authHeader === 'string') {
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7).trim();
    } else {
      token = authHeader.trim();
    }
  }

  if (!token) return null;

  const session = rbacStore.sessions.get(token);
  if (!session) return null;

  // Check expiration
  if (Date.now() > session.expiresAt) {
    rbacStore.sessions.delete(token);
    return null;
  }

  return session;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const session = extractSession(req);
  if (!session) {
    return res.status(401).json({
      error: 'Unauthorized',
      code: 'AUTH_REQUIRED',
      message: 'A valid authenticated session is required to perform this action.'
    });
  }

  req.userSession = session;
  next();
}

export function requireRole(allowedRoles: PrimaryRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const session = extractSession(req);
    if (!session) {
      return res.status(401).json({
        error: 'Unauthorized',
        code: 'AUTH_REQUIRED',
        message: 'Authentication required.'
      });
    }

    if (!allowedRoles.includes(session.primaryRole)) {
      // Log unauthorized attempt in audit trail
      rbacStore.logAction({
        actorId: session.userId,
        actorName: session.displayName || session.username,
        actorRole: session.primaryRole,
        action: 'UNAUTHORIZED_ACCESS_ATTEMPT',
        targetType: 'settings',
        targetId: req.originalUrl,
        details: `Attempted access to ${req.method} ${req.originalUrl} requiring roles [${allowedRoles.join(', ')}]`,
        result: 'DENIED',
        ipAddress: req.ip || (req.headers['x-forwarded-for'] as string)
      });

      return res.status(403).json({
        error: 'Forbidden',
        code: 'INSUFFICIENT_ROLE',
        message: `This action requires one of the following roles: [${allowedRoles.join(', ')}]. Your current role is ${session.primaryRole}.`
      });
    }

    req.userSession = session;
    next();
  };
}

export function requirePermission(permission: StaffPermission) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const session = extractSession(req);
    if (!session) {
      return res.status(401).json({
        error: 'Unauthorized',
        code: 'AUTH_REQUIRED',
        message: 'Authentication required.'
      });
    }

    // ADMIN has all permissions implicitly
    if (session.primaryRole === 'ADMIN') {
      req.userSession = session;
      return next();
    }

    if (session.primaryRole !== 'STAFF' || !session.permissions?.includes(permission)) {
      rbacStore.logAction({
        actorId: session.userId,
        actorName: session.displayName || session.username,
        actorRole: session.primaryRole,
        action: 'UNAUTHORIZED_PERMISSION_ATTEMPT',
        targetType: 'settings',
        targetId: req.originalUrl,
        details: `Staff member lacked required permission [${permission}]. Assigned permissions: [${(session.permissions || []).join(', ')}]`,
        result: 'DENIED',
        ipAddress: req.ip || (req.headers['x-forwarded-for'] as string)
      });

      return res.status(403).json({
        error: 'Forbidden',
        code: 'INSUFFICIENT_PERMISSION',
        message: `You do not have the required permission (${permission}) to perform this action.`
      });
    }

    req.userSession = session;
    next();
  };
}
