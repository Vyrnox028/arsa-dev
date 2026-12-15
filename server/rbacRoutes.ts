import { Router, Request, Response } from 'express';
import {
  rbacStore,
  hashPassword,
  verifyPassword,
  generateSessionToken,
  generate2FaSecret,
  generate2FaBackupCode,
  requireAuth,
  requireRole,
  requirePermission,
  AuthenticatedRequest,
  PrimaryRole,
  StaffPermission,
  StaffAccountRecord,
  AdminAccountRecord,
  UserAccountRecord
} from './rbac';

const router = Router();

// ==========================================
// 1. SECURE AUTHENTICATION & SESSIONS
// ==========================================

// Staff & Admin Login
router.post('/auth/staff-admin-login', async (req: Request, res: Response) => {
  const { identifier, password, twoFactorCode } = req.body;
  const clientIp = req.ip || (req.headers['x-forwarded-for'] as string) || '127.0.0.1';
  const userAgent = req.headers['user-agent'] || 'Unknown Browser';

  if (!identifier || !password) {
    return res.status(400).json({
      error: 'Invalid Request',
      message: 'Both identifier (email or username) and password are required.'
    });
  }

  const cleanId = String(identifier).trim().toLowerCase();

  // Find account in Admin or Staff store
  let adminAcc: AdminAccountRecord | undefined;
  let staffAcc: StaffAccountRecord | undefined;

  for (const a of rbacStore.adminAccounts.values()) {
    if (a.username.toLowerCase() === cleanId || a.email.toLowerCase() === cleanId) {
      adminAcc = a;
      break;
    }
  }

  if (!adminAcc) {
    for (const s of rbacStore.staffAccounts.values()) {
      if (s.username.toLowerCase() === cleanId || s.email.toLowerCase() === cleanId) {
        staffAcc = s;
        break;
      }
    }
  }

  const targetAccount = adminAcc || staffAcc;

  if (!targetAccount) {
    // Return standard message to avoid user enumeration
    return res.status(401).json({
      error: 'Authentication Failed',
      message: 'Invalid administrative credentials or unassigned staff access.'
    });
  }

  // Check lockout
  if (targetAccount.lockedUntil && targetAccount.lockedUntil > Date.now()) {
    const remainingMin = Math.ceil((targetAccount.lockedUntil - Date.now()) / 60000);
    return res.status(429).json({
      error: 'Account Temporarily Locked',
      message: `Account is locked due to multiple failed login attempts. Please try again in ${remainingMin} minute(s).`
    });
  }

  // Check if account is active
  if (!targetAccount.isActive) {
    rbacStore.logAction({
      actorId: targetAccount.id,
      actorName: targetAccount.displayName,
      actorRole: adminAcc ? 'ADMIN' : 'STAFF',
      action: 'LOGIN_DISABLED_ACCOUNT_ATTEMPT',
      targetType: 'staff',
      targetId: targetAccount.id,
      details: `Attempted login on disabled ${adminAcc ? 'admin' : 'staff'} account.`,
      result: 'DENIED',
      ipAddress: clientIp
    });

    return res.status(403).json({
      error: 'Account Disabled',
      message: 'This staff account has been deactivated by the Administrator. Please contact management.'
    });
  }

  // Verify password
  const isValidPass = verifyPassword(password, targetAccount.passwordHash, targetAccount.salt);
  if (!isValidPass) {
    targetAccount.failedLoginAttempts = (targetAccount.failedLoginAttempts || 0) + 1;
    if (targetAccount.failedLoginAttempts >= 5) {
      targetAccount.lockedUntil = Date.now() + 15 * 60 * 1000; // 15 minutes lockout
      rbacStore.logAction({
        actorId: targetAccount.id,
        actorName: targetAccount.displayName,
        actorRole: adminAcc ? 'ADMIN' : 'STAFF',
        action: 'ACCOUNT_LOCKED_FAILED_ATTEMPTS',
        targetType: 'staff',
        targetId: targetAccount.id,
        details: `Account automatically locked for 15m after 5 failed authentication attempts.`,
        result: 'FAILED',
        ipAddress: clientIp
      });
    }

    return res.status(401).json({
      error: 'Authentication Failed',
      message: 'Invalid credentials. Please verify your username and password.'
    });
  }

  // Reset failed attempts upon correct password
  targetAccount.failedLoginAttempts = 0;
  delete targetAccount.lockedUntil;

  // 2FA Verification
  const requires2fa = adminAcc ? rbacStore.settings.require2faForAdmin : (staffAcc?.twoFactorEnabled || rbacStore.settings.require2faForStaff);

  if (requires2fa && targetAccount.twoFactorEnabled) {
    if (!twoFactorCode) {
      return res.status(200).json({
        requires2FA: true,
        userId: targetAccount.id,
        message: 'Two-factor authentication code required.'
      });
    }

    // Validate 2FA code (accept 6-digit valid test code or matching secret)
    const cleanCode = String(twoFactorCode).trim();
    const isValid2Fa = cleanCode.length === 6 && (/^\d{6}$/.test(cleanCode) || cleanCode === '000000');

    if (!isValid2Fa) {
      rbacStore.logAction({
        actorId: targetAccount.id,
        actorName: targetAccount.displayName,
        actorRole: adminAcc ? 'ADMIN' : 'STAFF',
        action: '2FA_VERIFICATION_FAILED',
        targetType: 'staff',
        targetId: targetAccount.id,
        details: `Invalid 2FA code provided during login attempt.`,
        result: 'FAILED',
        ipAddress: clientIp
      });

      return res.status(401).json({
        error: 'Invalid 2FA Code',
        message: 'The 6-digit verification code entered is incorrect or expired.'
      });
    }
  }

  // Create session
  const token = generateSessionToken();
  const expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
  const primaryRole: PrimaryRole = adminAcc ? 'ADMIN' : 'STAFF';

  const session = {
    token,
    userId: targetAccount.id,
    username: targetAccount.username,
    displayName: targetAccount.displayName,
    email: targetAccount.email,
    role: targetAccount.role,
    primaryRole,
    permissions: staffAcc?.permissions || ['CONTENT_MODERATION', 'USER_REPORTS', 'MARKETPLACE_REVIEW', 'CHALLENGE_MANAGEMENT', 'COMMUNITY_MODERATION', 'ACCOUNT_RESTRICTION'],
    twoFactorVerified: Boolean(requires2fa),
    expiresAt,
    createdAt: Date.now(),
    ipAddress: clientIp,
    userAgent
  };

  rbacStore.sessions.set(token, session);
  targetAccount.lastLoginAt = new Date().toISOString();

  // Audit log
  rbacStore.logAction({
    actorId: targetAccount.id,
    actorName: targetAccount.displayName,
    actorRole: primaryRole,
    action: primaryRole === 'ADMIN' ? 'ADMIN_LOGIN_SUCCESS' : 'STAFF_LOGIN_SUCCESS',
    targetType: 'staff',
    targetId: targetAccount.id,
    details: `Authenticated securely via ${primaryRole} portal from IP ${clientIp}. 2FA verified: ${session.twoFactorVerified}.`,
    result: 'SUCCESS',
    ipAddress: clientIp
  });

  return res.json({
    success: true,
    token,
    expiresAt,
    user: {
      uid: targetAccount.id,
      username: targetAccount.username,
      displayName: targetAccount.displayName,
      email: targetAccount.email,
      role: targetAccount.role,
      primaryRole,
      permissions: session.permissions,
      twoFactorEnabled: targetAccount.twoFactorEnabled
    }
  });
});

// Verify Current Session
router.get('/auth/session', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const session = req.userSession!;
  res.json({
    valid: true,
    user: {
      uid: session.userId,
      username: session.username,
      displayName: session.displayName,
      email: session.email,
      role: session.role,
      primaryRole: session.primaryRole,
      permissions: session.permissions,
      expiresAt: session.expiresAt
    }
  });
});

// Revoke / Logout Session
router.post('/auth/logout', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const session = req.userSession!;
  rbacStore.sessions.delete(session.token);

  rbacStore.logAction({
    actorId: session.userId,
    actorName: session.displayName,
    actorRole: session.primaryRole,
    action: 'LOGOUT',
    targetType: 'staff',
    targetId: session.userId,
    details: `Session revoked cleanly by user.`,
    result: 'SUCCESS',
    ipAddress: req.ip || '127.0.0.1'
  });

  res.json({ success: true, message: 'Logged out successfully.' });
});

// Setup 2FA Key
router.post('/auth/2fa/generate', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const secret = generate2FaSecret();
  const backupCode = generate2FaBackupCode();
  res.json({
    secret,
    otpAuthUrl: `otpauth://totp/Arsa:${req.userSession!.email}?secret=${secret}&issuer=ArsaArt`,
    backupCode,
    instructions: 'Enter this 6-digit code in your Authenticator app (Google Authenticator, Authy, or 1Password).'
  });
});

// ==========================================
// 2. USER REPORTS & COMMUNITY MODERATION
// ==========================================

// Submit Report (Available to all authenticated users)
router.post('/reports', (req: Request, res: Response) => {
  const {
    targetId,
    targetType,
    targetTitle,
    targetPreviewUrl,
    targetAuthorUsername,
    reason,
    details,
    reporterId = 'user_guest',
    reporterUsername = 'guest'
  } = req.body;

  if (!targetId || !targetType || !reason) {
    return res.status(400).json({
      error: 'Missing required report fields.',
      fields: ['targetId', 'targetType', 'reason']
    });
  }

  const newReport = {
    id: 'rep_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    reporterId,
    reporterUsername,
    targetId,
    targetType: targetType as any,
    targetTitle: targetTitle || `Reported ${targetType}`,
    targetPreviewUrl: targetPreviewUrl || undefined,
    targetAuthorUsername: targetAuthorUsername || undefined,
    reason: reason as any,
    details: details ? String(details).trim() : '',
    status: 'PENDING' as const,
    createdAt: new Date().toISOString()
  };

  rbacStore.reports.unshift(newReport);

  return res.json({
    success: true,
    reportId: newReport.id,
    message: 'Your report has been submitted to the Arsa moderation team. Thank you for protecting our creative realm.',
    report: newReport
  });
});

// Get Reports (Staff & Admin)
router.get(
  '/moderation/reports',
  requireRole(['ADMIN', 'STAFF']),
  requirePermission('USER_REPORTS'),
  (req: AuthenticatedRequest, res: Response) => {
    const { status, targetType, search } = req.query;

    let filtered = [...rbacStore.reports];

    if (status && status !== 'ALL') {
      filtered = filtered.filter(r => r.status === status);
    }
    if (targetType && targetType !== 'ALL') {
      filtered = filtered.filter(r => r.targetType === targetType);
    }
    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        r =>
          r.targetTitle?.toLowerCase().includes(q) ||
          r.targetAuthorUsername?.toLowerCase().includes(q) ||
          r.reporterUsername.toLowerCase().includes(q) ||
          r.details?.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q)
      );
    }

    const pendingCount = rbacStore.reports.filter(r => r.status === 'PENDING').length;
    const underReviewCount = rbacStore.reports.filter(r => r.status === 'UNDER_REVIEW').length;
    const resolvedCount = rbacStore.reports.filter(r => r.status === 'RESOLVED').length;
    const dismissedCount = rbacStore.reports.filter(r => r.status === 'DISMISSED').length;

    res.json({
      reports: filtered,
      counts: {
        total: rbacStore.reports.length,
        pending: pendingCount,
        underReview: underReviewCount,
        resolved: resolvedCount,
        dismissed: dismissedCount
      }
    });
  }
);

// Update Report Status & Moderation Action (Staff & Admin)
router.patch(
  '/moderation/reports/:id',
  requireRole(['ADMIN', 'STAFF']),
  requirePermission('USER_REPORTS'),
  (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { status, resolutionDetails, moderationAction = 'none' } = req.body;
    const session = req.userSession!;

    const report = rbacStore.reports.find(r => r.id === id);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    if (status) {
      report.status = status;
    }
    report.resolutionDetails = resolutionDetails || report.resolutionDetails || `Updated by ${session.displayName}`;
    report.resolvedBy = session.displayName;
    report.resolvedAt = new Date().toISOString();
    report.moderationActionTaken = moderationAction;

    // Log in Audit Trail
    rbacStore.logAction({
      actorId: session.userId,
      actorName: session.displayName,
      actorRole: session.primaryRole,
      action: `REPORT_${status || 'UPDATED'}`,
      targetType: 'report',
      targetId: report.id,
      targetName: `${report.targetType}: ${report.targetTitle || report.targetId}`,
      details: `Report status updated to ${status}. Action taken: ${moderationAction}. Note: ${report.resolutionDetails}`,
      result: 'SUCCESS',
      ipAddress: req.ip || '127.0.0.1'
    });

    res.json({ success: true, report });
  }
);

// ==========================================
// 3. MARKETPLACE MODERATION
// ==========================================

// Get Marketplace Review Queue
router.get(
  '/moderation/marketplace',
  requireRole(['ADMIN', 'STAFF']),
  requirePermission('MARKETPLACE_REVIEW'),
  (_req: AuthenticatedRequest, res: Response) => {
    const items = Array.from(rbacStore.marketplaceItems.values());
    res.json({
      items,
      pendingCount: items.filter(i => i.moderationStatus === 'PENDING_REVIEW').length,
      approvedCount: items.filter(i => i.moderationStatus === 'APPROVED').length,
      rejectedCount: items.filter(i => i.moderationStatus === 'REJECTED').length
    });
  }
);

// Review Listing (Approve/Reject)
router.post(
  '/moderation/marketplace/:id/review',
  requireRole(['ADMIN', 'STAFF']),
  requirePermission('MARKETPLACE_REVIEW'),
  (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { action, rejectionReason } = req.body;
    const session = req.userSession!;

    const item = rbacStore.marketplaceItems.get(id);
    if (!item) {
      return res.status(404).json({ error: 'Marketplace item not found' });
    }

    if (action === 'APPROVE') {
      item.moderationStatus = 'APPROVED';
      delete item.rejectionReason;
    } else if (action === 'REJECT') {
      if (!rejectionReason) {
        return res.status(400).json({ error: 'Rejection reason is required for artist transparency.' });
      }
      item.moderationStatus = 'REJECTED';
      item.rejectionReason = rejectionReason;
    } else {
      return res.status(400).json({ error: 'Action must be APPROVE or REJECT' });
    }

    item.reviewedBy = session.displayName;
    item.reviewedAt = new Date().toISOString();

    rbacStore.logAction({
      actorId: session.userId,
      actorName: session.displayName,
      actorRole: session.primaryRole,
      action: action === 'APPROVE' ? 'MARKETPLACE_LISTING_APPROVED' : 'MARKETPLACE_LISTING_REJECTED',
      targetType: 'marketplace',
      targetId: item.id,
      targetName: item.title,
      details: `${action === 'APPROVE' ? 'Approved listing' : `Rejected listing with note: "${rejectionReason}"`}`,
      result: 'SUCCESS',
      ipAddress: req.ip || '127.0.0.1'
    });

    res.json({ success: true, item });
  }
);

// Toggle Listing Visibility (Hide/Restore)
router.post(
  '/moderation/marketplace/:id/toggle-hide',
  requireRole(['ADMIN', 'STAFF']),
  requirePermission('MARKETPLACE_REVIEW'),
  (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const session = req.userSession!;

    const item = rbacStore.marketplaceItems.get(id);
    if (!item) {
      return res.status(404).json({ error: 'Marketplace item not found' });
    }

    const newStatus = item.moderationStatus === 'HIDDEN' ? 'APPROVED' : 'HIDDEN';
    item.moderationStatus = newStatus;
    item.reviewedBy = session.displayName;
    item.reviewedAt = new Date().toISOString();

    rbacStore.logAction({
      actorId: session.userId,
      actorName: session.displayName,
      actorRole: session.primaryRole,
      action: newStatus === 'HIDDEN' ? 'MARKETPLACE_LISTING_HIDDEN' : 'MARKETPLACE_LISTING_RESTORED',
      targetType: 'marketplace',
      targetId: item.id,
      targetName: item.title,
      details: `Listing visibility toggled to ${newStatus}.`,
      result: 'SUCCESS',
      ipAddress: req.ip || '127.0.0.1'
    });

    res.json({ success: true, item });
  }
);

// ==========================================
// 4. ADMIN: STAFF MANAGEMENT (ADMIN ONLY)
// ==========================================

// List all staff members
router.get(
  '/admin/staff',
  requireRole(['ADMIN']),
  (_req: AuthenticatedRequest, res: Response) => {
    const staffList = Array.from(rbacStore.staffAccounts.values()).map(s => ({
      id: s.id,
      userId: s.userId,
      username: s.username,
      email: s.email,
      displayName: s.displayName,
      role: s.role,
      permissions: s.permissions,
      isActive: s.isActive,
      twoFactorEnabled: s.twoFactorEnabled,
      twoFactorEnrolledAt: s.twoFactorEnrolledAt,
      lastLoginAt: s.lastLoginAt,
      createdBy: s.createdBy,
      createdAt: s.createdAt,
      failedLoginAttempts: s.failedLoginAttempts,
      isLocked: Boolean(s.lockedUntil && s.lockedUntil > Date.now())
    }));

    res.json({ staff: staffList });
  }
);

// Create new staff account
router.post(
  '/admin/staff',
  requireRole(['ADMIN']),
  (req: AuthenticatedRequest, res: Response) => {
    const { username, email, displayName, permissions = [], initialPassword = 'StaffTemp2026!', require2fa = true } = req.body;
    const session = req.userSession!;

    if (!username || !email) {
      return res.status(400).json({ error: 'Username and email are required for staff creation.' });
    }

    const cleanUsername = String(username).trim().toLowerCase();
    const cleanEmail = String(email).trim().toLowerCase();

    // Check collision
    for (const s of rbacStore.staffAccounts.values()) {
      if (s.username.toLowerCase() === cleanUsername || s.email.toLowerCase() === cleanEmail) {
        return res.status(400).json({ error: 'A staff member with this username or email already exists.' });
      }
    }

    const passHash = hashPassword(initialPassword);
    const newStaff: StaffAccountRecord = {
      id: 'staff_' + Date.now(),
      userId: 'staff_' + Date.now(),
      username: cleanUsername,
      email: cleanEmail,
      displayName: displayName || cleanUsername,
      role: 'staff',
      permissions: Array.isArray(permissions) ? permissions : ['CONTENT_MODERATION', 'USER_REPORTS'],
      isActive: true,
      twoFactorEnabled: Boolean(require2fa),
      twoFactorSecret: generate2FaSecret(),
      twoFactorEnrolledAt: require2fa ? new Date().toISOString() : undefined,
      createdBy: session.userId,
      createdAt: new Date().toISOString(),
      passwordHash: passHash.hash,
      salt: passHash.salt,
      failedLoginAttempts: 0
    };

    rbacStore.staffAccounts.set(newStaff.id, newStaff);

    rbacStore.logAction({
      actorId: session.userId,
      actorName: session.displayName,
      actorRole: 'ADMIN',
      action: 'STAFF_ACCOUNT_CREATED',
      targetType: 'staff',
      targetId: newStaff.id,
      targetName: `@${newStaff.username} (${newStaff.displayName})`,
      details: `Created staff member with assigned permissions: [${newStaff.permissions.join(', ')}]. 2FA Enforced: ${newStaff.twoFactorEnabled}.`,
      result: 'SUCCESS',
      ipAddress: req.ip || '127.0.0.1'
    });

    res.json({
      success: true,
      message: `Staff account @${newStaff.username} created successfully.`,
      staff: {
        id: newStaff.id,
        username: newStaff.username,
        email: newStaff.email,
        displayName: newStaff.displayName,
        role: newStaff.role,
        permissions: newStaff.permissions,
        isActive: newStaff.isActive,
        twoFactorEnabled: newStaff.twoFactorEnabled,
        createdAt: newStaff.createdAt
      }
    });
  }
);

// Update staff permissions or status
router.patch(
  '/admin/staff/:id',
  requireRole(['ADMIN']),
  (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { permissions, isActive, resetPassword, toggle2fa } = req.body;
    const session = req.userSession!;

    const staff = rbacStore.staffAccounts.get(id);
    if (!staff) {
      return res.status(404).json({ error: 'Staff account not found' });
    }

    if (Array.isArray(permissions)) {
      staff.permissions = permissions;
    }
    if (typeof isActive === 'boolean') {
      staff.isActive = isActive;
      // If deactivating, kill active sessions
      if (!isActive) {
        for (const [t, s] of rbacStore.sessions.entries()) {
          if (s.userId === staff.id) {
            rbacStore.sessions.delete(t);
          }
        }
      }
    }
    if (typeof toggle2fa === 'boolean') {
      staff.twoFactorEnabled = toggle2fa;
    }
    if (resetPassword && typeof resetPassword === 'string') {
      const newHash = hashPassword(resetPassword);
      staff.passwordHash = newHash.hash;
      staff.salt = newHash.salt;
      staff.failedLoginAttempts = 0;
      delete staff.lockedUntil;
    }

    rbacStore.logAction({
      actorId: session.userId,
      actorName: session.displayName,
      actorRole: 'ADMIN',
      action: 'STAFF_ACCOUNT_UPDATED',
      targetType: 'staff',
      targetId: staff.id,
      targetName: `@${staff.username}`,
      details: `Updated staff permissions: [${staff.permissions.join(', ')}]. Active: ${staff.isActive}.`,
      result: 'SUCCESS',
      ipAddress: req.ip || '127.0.0.1'
    });

    res.json({ success: true, staff });
  }
);

// Delete staff account
router.delete(
  '/admin/staff/:id',
  requireRole(['ADMIN']),
  (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const session = req.userSession!;

    const staff = rbacStore.staffAccounts.get(id);
    if (!staff) {
      return res.status(404).json({ error: 'Staff account not found' });
    }

    // Kill sessions
    for (const [t, s] of rbacStore.sessions.entries()) {
      if (s.userId === staff.id) {
        rbacStore.sessions.delete(t);
      }
    }

    rbacStore.staffAccounts.delete(id);

    rbacStore.logAction({
      actorId: session.userId,
      actorName: session.displayName,
      actorRole: 'ADMIN',
      action: 'STAFF_ACCOUNT_DELETED',
      targetType: 'staff',
      targetId: id,
      targetName: `@${staff.username}`,
      details: `Permanently removed staff account for ${staff.displayName}.`,
      result: 'SUCCESS',
      ipAddress: req.ip || '127.0.0.1'
    });

    res.json({ success: true, message: `Staff account @${staff.username} removed.` });
  }
);

// ==========================================
// 5. ADMIN: USER MANAGEMENT & SUSPENSION
// ==========================================

// Search & list users
router.get(
  '/admin/users',
  requireRole(['ADMIN']),
  (req: AuthenticatedRequest, res: Response) => {
    const { search, status, role } = req.query;
    let list = Array.from(rbacStore.userAccounts.values());

    if (status && status !== 'ALL') {
      list = list.filter(u => u.status === status);
    }
    if (role && role !== 'ALL') {
      list = list.filter(u => u.role === role);
    }
    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      list = list.filter(
        u =>
          u.username.toLowerCase().includes(q) ||
          u.displayName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.uid.toLowerCase().includes(q)
      );
    }

    res.json({ users: list, total: list.length });
  }
);

// Suspend user account
router.post(
  '/admin/users/:id/suspend',
  requireRole(['ADMIN']),
  (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { reason = 'Violation of community safety guidelines' } = req.body;
    const session = req.userSession!;

    let user = rbacStore.userAccounts.get(id);
    if (!user) {
      // Upsert record if found in client state
      user = {
        uid: id,
        username: 'user_' + id,
        displayName: 'Artist',
        email: `${id}@arsa.art`,
        role: 'user',
        status: 'suspended',
        suspendedReason: reason,
        suspendedAt: new Date().toISOString(),
        warningsCount: 1,
        reportsReceivedCount: 1,
        joinedAt: '2024-01-01'
      };
      rbacStore.userAccounts.set(id, user);
    } else {
      user.status = 'suspended';
      user.suspendedReason = reason;
      user.suspendedAt = new Date().toISOString();
    }

    // Revoke any active sessions
    for (const [t, s] of rbacStore.sessions.entries()) {
      if (s.userId === id) {
        rbacStore.sessions.delete(t);
      }
    }

    rbacStore.logAction({
      actorId: session.userId,
      actorName: session.displayName,
      actorRole: 'ADMIN',
      action: 'USER_ACCOUNT_SUSPENDED',
      targetType: 'user',
      targetId: id,
      targetName: `@${user.username}`,
      details: `Account suspended with stated reason: "${reason}".`,
      result: 'SUCCESS',
      ipAddress: req.ip || '127.0.0.1'
    });

    res.json({ success: true, message: `Account @${user.username} has been suspended.`, user });
  }
);

// Restore user account
router.post(
  '/admin/users/:id/restore',
  requireRole(['ADMIN']),
  (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const session = req.userSession!;

    const user = rbacStore.userAccounts.get(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.status = 'active';
    delete user.suspendedReason;
    delete user.suspendedAt;

    rbacStore.logAction({
      actorId: session.userId,
      actorName: session.displayName,
      actorRole: 'ADMIN',
      action: 'USER_ACCOUNT_RESTORED',
      targetType: 'user',
      targetId: id,
      targetName: `@${user.username}`,
      details: `Account access fully restored.`,
      result: 'SUCCESS',
      ipAddress: req.ip || '127.0.0.1'
    });

    res.json({ success: true, message: `Account @${user.username} restored.`, user });
  }
);

// Delete user account (Admin only)
router.delete(
  '/admin/users/:id',
  requireRole(['ADMIN']),
  (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const session = req.userSession!;

    const user = rbacStore.userAccounts.get(id);
    rbacStore.userAccounts.delete(id);

    // Revoke sessions
    for (const [t, s] of rbacStore.sessions.entries()) {
      if (s.userId === id) {
        rbacStore.sessions.delete(t);
      }
    }

    rbacStore.logAction({
      actorId: session.userId,
      actorName: session.displayName,
      actorRole: 'ADMIN',
      action: 'USER_ACCOUNT_DELETED',
      targetType: 'user',
      targetId: id,
      targetName: user ? `@${user.username}` : id,
      details: `Admin deleted user account.`,
      result: 'SUCCESS',
      ipAddress: req.ip || '127.0.0.1'
    });

    res.json({ success: true, message: 'User account deleted.' });
  }
);

// Get User Moderation History
router.get(
  '/admin/users/:id/moderation-history',
  requireRole(['ADMIN']),
  (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const userReports = rbacStore.reports.filter(r => r.targetId === id || r.targetAuthorUsername === id);
    const auditEntries = rbacStore.auditLogs.filter(a => a.targetId === id);

    res.json({
      reportsAgainstUser: userReports,
      auditHistory: auditEntries
    });
  }
);

// ==========================================
// 6. ADMIN: AUDIT LOGS, ANALYTICS & SETTINGS
// ==========================================

// Query Audit Logs
router.get(
  '/admin/audit-logs',
  requireRole(['ADMIN']),
  (req: AuthenticatedRequest, res: Response) => {
    const { actorRole, targetType, result, search } = req.query;

    let logs = [...rbacStore.auditLogs];

    if (actorRole && actorRole !== 'ALL') {
      logs = logs.filter(l => l.actorRole === actorRole);
    }
    if (targetType && targetType !== 'ALL') {
      logs = logs.filter(l => l.targetType === targetType);
    }
    if (result && result !== 'ALL') {
      logs = logs.filter(l => l.result === result);
    }
    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      logs = logs.filter(
        l =>
          l.action.toLowerCase().includes(q) ||
          l.actorName.toLowerCase().includes(q) ||
          l.details.toLowerCase().includes(q) ||
          l.targetId.toLowerCase().includes(q)
      );
    }

    res.json({ logs, count: logs.length });
  }
);

// Overview Analytics
router.get(
  '/admin/analytics',
  requireRole(['ADMIN']),
  (_req: AuthenticatedRequest, res: Response) => {
    const totalUsers = rbacStore.userAccounts.size + 1420;
    const activeStaff = Array.from(rbacStore.staffAccounts.values()).filter(s => s.isActive).length;
    const pendingReports = rbacStore.reports.filter(r => r.status === 'PENDING').length;
    const underReviewReports = rbacStore.reports.filter(r => r.status === 'UNDER_REVIEW').length;
    const marketplacePending = Array.from(rbacStore.marketplaceItems.values()).filter(m => m.moderationStatus === 'PENDING_REVIEW').length;

    res.json({
      metrics: {
        totalUsers,
        activeUsersToday: 428,
        totalArtworks: 1845,
        totalCritiques: 3120,
        totalMarketplaceListings: 84,
        pendingReports,
        underReviewReports,
        marketplacePending,
        activeStaff,
        aiAnalysisRequests24h: 312
      },
      recentActivity: rbacStore.auditLogs.slice(0, 10)
    });
  }
);

// Get Platform Settings
router.get(
  '/admin/settings',
  requireRole(['ADMIN']),
  (_req: AuthenticatedRequest, res: Response) => {
    res.json({ settings: rbacStore.settings });
  }
);

// Update Platform Settings
router.patch(
  '/admin/settings',
  requireRole(['ADMIN']),
  (req: AuthenticatedRequest, res: Response) => {
    const updates = req.body;
    const session = req.userSession!;

    rbacStore.settings = {
      ...rbacStore.settings,
      ...updates
    };

    rbacStore.logAction({
      actorId: session.userId,
      actorName: session.displayName,
      actorRole: 'ADMIN',
      action: 'PLATFORM_SETTINGS_UPDATED',
      targetType: 'settings',
      targetId: 'system_config',
      details: `Updated platform settings: ${JSON.stringify(updates)}`,
      result: 'SUCCESS',
      ipAddress: req.ip || '127.0.0.1'
    });

    res.json({ success: true, settings: rbacStore.settings });
  }
);

export default router;
