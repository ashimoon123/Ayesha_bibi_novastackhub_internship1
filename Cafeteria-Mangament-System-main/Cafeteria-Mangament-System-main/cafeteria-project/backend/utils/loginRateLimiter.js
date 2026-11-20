/**
 * In-memory Login Rate Limiting & Account Lockout
 * Reuses the Map pattern from approvalRateLimit.js.
 * Locks account after 5 consecutive failed login attempts for 15 minutes.
 * Successful login resets the counter.
 */

const lockBuckets = new Map();

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

function makeKey(role, email) {
  const normalizedEmail = (email || '').trim().toLowerCase();
  const normalizedRole = (role || 'user').trim().toLowerCase();
  return `${normalizedRole}:${normalizedEmail}`;
}

/**
 * Checks whether an account is currently locked.
 * Returns { locked: false } or { locked: true, remainingMinutes: number }
 */
function isAccountLocked(role, email) {
  const key = makeKey(role, email);
  const entry = lockBuckets.get(key);
  if (!entry) return { locked: false };

  const now = Date.now();

  // If locked and lockout window is still active
  if (entry.lockedUntil && now < entry.lockedUntil) {
    const remainingMs = entry.lockedUntil - now;
    const remainingMinutes = Math.max(1, Math.ceil(remainingMs / 60000));
    return { locked: true, remainingMinutes };
  }

  // If lockout expired, reset
  if (entry.lockedUntil && now >= entry.lockedUntil) {
    lockBuckets.delete(key);
    return { locked: false };
  }

  return { locked: false };
}

/**
 * Record a failed login attempt.
 * If 5 failures reached, account is locked for 15 minutes.
 */
function recordFailedLogin(role, email) {
  const key = makeKey(role, email);
  const now = Date.now();
  let entry = lockBuckets.get(key);

  if (!entry) {
    entry = { count: 0, firstFail: now, lockedUntil: null };
    lockBuckets.set(key, entry);
  }

  // If previously locked and expired, reset counter
  if (entry.lockedUntil && now >= entry.lockedUntil) {
    entry = { count: 0, firstFail: now, lockedUntil: null };
    lockBuckets.set(key, entry);
  }

  entry.count += 1;

  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    entry.lockedUntil = now + LOCKOUT_DURATION_MS;
    const remainingMinutes = Math.ceil(LOCKOUT_DURATION_MS / 60000);
    return {
      locked: true,
      remainingMinutes,
      message: `Account locked due to 5 failed login attempts. Please try again in ${remainingMinutes} minutes.`,
    };
  }

  const remainingAttempts = MAX_FAILED_ATTEMPTS - entry.count;
  return {
    locked: false,
    remainingAttempts,
    message: `Invalid credentials. ${remainingAttempts} attempt(s) remaining before a 15-minute lockout.`,
  };
}

/**
 * Clear failed attempts after a successful login.
 */
function recordSuccessfulLogin(role, email) {
  const key = makeKey(role, email);
  lockBuckets.delete(key);
}

module.exports = {
  isAccountLocked,
  recordFailedLogin,
  recordSuccessfulLogin,
  MAX_FAILED_ATTEMPTS,
  LOCKOUT_DURATION_MS,
};
