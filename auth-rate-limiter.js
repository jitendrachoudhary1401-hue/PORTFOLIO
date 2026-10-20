// Authentication Rate Limiter
// Enforces: Max 3 failed attempts in a rolling 60-second window across browser sessions.
// Backed by Cloud Firestore with server-timestamped ledger.

import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
  writeBatch,
  doc
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js";

const RATE_LIMIT_CONFIG = {
  maxFailedAttempts: 3,
  windowSeconds: 60,
  lockoutSeconds: 60,
  ledgerCollection: "loginAttempts",
  globalIdentifier: "admin_login_portal"
};

/**
 * Generates/retrieves a combined device & portal identifier.
 * Note: To prevent bypassing via clearing localStorage or using private browsing,
 * attempts are tracked both per device fingerprint and against the shared admin endpoint.
 */
function getClientIdentifier() {
  let clientId = localStorage.getItem("portfolio_admin_device_id");
  if (!clientId) {
    clientId = "dev_" + Math.random().toString(36).substring(2, 12) + "_" + Date.now().toString(36);
    try {
      localStorage.setItem("portfolio_admin_device_id", clientId);
    } catch (e) {
      // Storage restricted, fallback to in-memory ID
    }
  }
  return clientId;
}

/**
 * Checks whether the login endpoint or client is currently locked out.
 * Returns { locked: boolean, remainingSeconds: number, attemptsCount: number, message: string }
 */
export async function checkRateLimit(db) {
  const windowMillis = RATE_LIMIT_CONFIG.windowSeconds * 1000;
  const cutoffTime = new Date(Date.now() - windowMillis);
  const cutoffTimestamp = Timestamp.fromDate(cutoffTime);
  const clientId = getClientIdentifier();

  // Check local cache first for instant UX feedback
  try {
    const localLockoutUntil = parseInt(localStorage.getItem("admin_lockout_until") || "0", 10);
    const now = Date.now();
    if (localLockoutUntil > now) {
      const remainingSeconds = Math.ceil((localLockoutUntil - now) / 1000);
      return {
        locked: true,
        remainingSeconds,
        attemptsCount: RATE_LIMIT_CONFIG.maxFailedAttempts,
        message: `Too many failed login attempts. Please try again after 60 seconds.`
      };
    }
  } catch (e) {
    // LocalStorage unavailable, proceed to backend check
  }

  try {
    // Query backend Firestore ledger for attempts in the last 60 seconds
    const attemptsRef = collection(db, RATE_LIMIT_CONFIG.ledgerCollection);
    
    // Check both this specific client device and the admin portal identifier
    const q = query(
      attemptsRef,
      where("identifier", "in", [clientId, RATE_LIMIT_CONFIG.globalIdentifier]),
      where("status", "==", "failed"),
      where("timestamp", ">=", cutoffTimestamp),
      orderBy("timestamp", "desc")
    );

    const snapshot = await getDocs(q);
    const failedAttempts = [];
    
    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      const timeMillis = data.timestamp ? data.timestamp.toMillis() : Date.now();
      failedAttempts.push(timeMillis);
    });

    if (failedAttempts.length >= RATE_LIMIT_CONFIG.maxFailedAttempts) {
      // Find the time of the 3rd failed attempt in the rolling window
      const thirdAttemptTime = failedAttempts[RATE_LIMIT_CONFIG.maxFailedAttempts - 1];
      const lockoutExpiresAt = thirdAttemptTime + (RATE_LIMIT_CONFIG.lockoutSeconds * 1000);
      const now = Date.now();
      const remainingMillis = lockoutExpiresAt - now;

      if (remainingMillis > 0) {
        const remainingSeconds = Math.ceil(remainingMillis / 1000);
        try {
          localStorage.setItem("admin_lockout_until", lockoutExpiresAt.toString());
        } catch (e) {}

        return {
          locked: true,
          remainingSeconds,
          attemptsCount: failedAttempts.length,
          message: `Too many failed login attempts. Please try again after 60 seconds.`
        };
      }
    }

    return {
      locked: false,
      remainingSeconds: 0,
      attemptsCount: failedAttempts.length,
      message: ""
    };
  } catch (err) {
    console.warn("Backend rate limit query notice:", err);
    // If offline or rule issue, fallback to localStorage state
    try {
      const localLockoutUntil = parseInt(localStorage.getItem("admin_lockout_until") || "0", 10);
      const now = Date.now();
      if (localLockoutUntil > now) {
        const remainingSeconds = Math.ceil((localLockoutUntil - now) / 1000);
        return {
          locked: true,
          remainingSeconds,
          attemptsCount: RATE_LIMIT_CONFIG.maxFailedAttempts,
          message: `Too many failed login attempts. Please try again after 60 seconds.`
        };
      }
    } catch (e) {}

    return {
      locked: false,
      remainingSeconds: 0,
      attemptsCount: 0,
      message: ""
    };
  }
}

/**
 * Records a failed authentication attempt to both the device and global ledgers.
 * Triggers lockout if attempt limit is reached.
 */
export async function recordFailedAttempt(db) {
  const clientId = getClientIdentifier();
  const now = Date.now();

  // Update local counter
  let localAttempts = 0;
  try {
    const attemptsStr = localStorage.getItem("admin_failed_attempts") || "[]";
    const attempts = JSON.parse(attemptsStr).filter(t => (now - t) < 60000);
    attempts.push(now);
    localStorage.setItem("admin_failed_attempts", JSON.stringify(attempts));
    localAttempts = attempts.length;

    if (localAttempts >= RATE_LIMIT_CONFIG.maxFailedAttempts) {
      const lockoutUntil = now + (RATE_LIMIT_CONFIG.lockoutSeconds * 1000);
      localStorage.setItem("admin_lockout_until", lockoutUntil.toString());
    }
  } catch (e) {}

  // Record to Firestore server-timestamped ledger
  try {
    const attemptsRef = collection(db, RATE_LIMIT_CONFIG.ledgerCollection);
    await addDoc(attemptsRef, {
      identifier: clientId,
      status: "failed",
      timestamp: serverTimestamp(),
      clientTime: new Date().toISOString()
    });

    // Also record under global admin portal identifier to prevent cross-session bypass
    await addDoc(attemptsRef, {
      identifier: RATE_LIMIT_CONFIG.globalIdentifier,
      status: "failed",
      timestamp: serverTimestamp(),
      clientTime: new Date().toISOString()
    });
  } catch (err) {
    console.warn("Could not write failed attempt to Firestore ledger:", err);
  }

  // Re-check rate limit state
  return await checkRateLimit(db);
}

/**
 * Resets the failed attempt counter upon successful authentication.
 * Cleans up recent failed attempt records for this administrator.
 */
export async function resetFailedAttempts(db) {
  const clientId = getClientIdentifier();

  // Clear local storage lockout
  try {
    localStorage.removeItem("admin_failed_attempts");
    localStorage.removeItem("admin_lockout_until");
  } catch (e) {}

  // Record successful authentication and clean up failed attempts ledger
  try {
    const attemptsRef = collection(db, RATE_LIMIT_CONFIG.ledgerCollection);
    await addDoc(attemptsRef, {
      identifier: clientId,
      status: "success",
      timestamp: serverTimestamp(),
      clientTime: new Date().toISOString()
    });

    // Clean up recent failed records for this device
    const cutoffTime = new Date(Date.now() - 120 * 1000);
    const cutoffTimestamp = Timestamp.fromDate(cutoffTime);
    const q = query(
      attemptsRef,
      where("identifier", "in", [clientId, RATE_LIMIT_CONFIG.globalIdentifier]),
      where("timestamp", ">=", cutoffTimestamp)
    );

    const snapshot = await getDocs(q);
    const batch = writeBatch(db);
    snapshot.forEach(docSnap => {
      batch.delete(docSnap.ref);
    });
    await batch.commit();
  } catch (err) {
    // If batch delete requires permissions or fails, it's non-blocking
    console.log("Reset ledger note:", err.message);
  }
}
