// =====================================================================
// CIVICDUTY SERVER-VERIFIED OPERATOR & PERIMETER ACCESS CONTROLLER
// Zero hardcoded keys in client code; Bearer session tokens live strictly
// in JS memory and are verified server-side.
// =====================================================================
import { signInWithGoogle } from '../lib/firebase';

export interface CdOpsAuthStatus {
  hasEnvMasterKey: boolean;
  hasClaimedBootstrapPassphrase: boolean;
  needsFirstRunBootstrap: boolean;
  firebaseGoogleAuthEnabled: boolean;
  firebaseProjectId: string;
}

export interface CdOpsOperatorSession {
  token: string;
  operatorEmail: string;
  operatorName: string;
  authMethod: 'firebase_google' | 'server_passkey' | 'bootstrap_passkey';
  expiresAt: string;
}

export interface CdOpsAuthResult {
  success: boolean;
  session?: CdOpsOperatorSession;
  needsFirstRunBootstrap?: boolean;
  error?: string;
}

// Strict in-memory operator session state (NEVER persisted to localStorage/sessionStorage)
let inMemoryCdOpsToken: string | null = null;
let inMemoryOperatorSession: CdOpsOperatorSession | null = null;
let inMemoryUnlockedFlag = false;

export const getCdOpsBearerToken = (): string | null => inMemoryCdOpsToken;

export const getCdOpsOperatorSession = (): CdOpsOperatorSession | null => inMemoryOperatorSession;

export const isPlatformUnlocked = (): boolean => {
  return Boolean(inMemoryCdOpsToken || inMemoryUnlockedFlag);
};

export const unlockPlatform = (session?: CdOpsOperatorSession): void => {
  inMemoryUnlockedFlag = true;
  if (session?.token) {
    inMemoryCdOpsToken = session.token;
    inMemoryOperatorSession = session;
  }
};

export const lockPlatform = (): void => {
  inMemoryUnlockedFlag = false;
  inMemoryCdOpsToken = null;
  inMemoryOperatorSession = null;
};

export async function fetchCdOpsAuthStatus(): Promise<CdOpsAuthStatus> {
  try {
    const resp = await fetch('/api/cdops/auth/status');
    const data = await resp.json();
    if (!resp.ok) {
      throw new Error('Failed to fetch CD-Ops auth status');
    }
    return data as CdOpsAuthStatus;
  } catch {
    return {
      hasEnvMasterKey: false,
      hasClaimedBootstrapPassphrase: false,
      needsFirstRunBootstrap: false,
      firebaseGoogleAuthEnabled: true,
      firebaseProjectId: 'tokyo-scene-67c1c',
    };
  }
}

export async function verifyMasterPassphraseOnServer(passphrase: string): Promise<CdOpsAuthResult> {
  const clean = passphrase.trim();
  if (!clean) {
    return { success: false, error: 'Enter your CD-Ops operator key.' };
  }
  try {
    const resp = await fetch('/api/cdops/auth/key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passphrase: clean }),
    });
    const data = await resp.json();
    if (!resp.ok || !data?.success || !data?.token) {
      return {
        success: false,
        needsFirstRunBootstrap: Boolean(data?.needsFirstRunBootstrap),
        error: data?.error || 'Invalid operator key.',
      };
    }
    const session: CdOpsOperatorSession = {
      token: data.token,
      operatorEmail: data.operatorEmail,
      operatorName: data.operatorName,
      authMethod: data.authMethod || 'server_passkey',
      expiresAt: data.expiresAt,
    };
    unlockPlatform(session);
    return { success: true, session };
  } catch {
    return { success: false, error: 'Network error while verifying operator key.' };
  }
}

export async function bootstrapMasterPassphraseOnServer(
  passphrase: string,
  operatorEmail?: string
): Promise<CdOpsAuthResult> {
  const clean = passphrase.trim();
  if (clean.length < 8) {
    return { success: false, error: 'Choose an operator passphrase of at least 8 characters.' };
  }
  try {
    const resp = await fetch('/api/cdops/auth/bootstrap', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passphrase: clean, operatorEmail: operatorEmail?.trim() }),
    });
    const data = await resp.json();
    if (!resp.ok || !data?.success || !data?.token) {
      return {
        success: false,
        error: data?.error || 'Could not save first-run operator passphrase.',
      };
    }
    const session: CdOpsOperatorSession = {
      token: data.token,
      operatorEmail: data.operatorEmail,
      operatorName: data.operatorName,
      authMethod: 'bootstrap_passkey',
      expiresAt: data.expiresAt,
    };
    unlockPlatform(session);
    return { success: true, session };
  } catch {
    return { success: false, error: 'Network error during operator passphrase setup.' };
  }
}

export async function authenticateCdOpsWithGoogle(): Promise<CdOpsAuthResult> {
  try {
    const firebaseUser = await signInWithGoogle();
    const idToken = await firebaseUser.getIdToken();
    if (!idToken) {
      return { success: false, error: 'Could not retrieve Firebase identity token.' };
    }
    const resp = await fetch('/api/cdops/auth/firebase', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({}),
    });
    const data = await resp.json();
    if (!resp.ok || !data?.success || !data?.token) {
      return {
        success: false,
        error: data?.error || 'Google account is not authorized for CD-Ops.',
      };
    }
    const session: CdOpsOperatorSession = {
      token: data.token,
      operatorEmail: data.operatorEmail,
      operatorName: data.operatorName,
      authMethod: 'firebase_google',
      expiresAt: data.expiresAt,
    };
    unlockPlatform(session);
    return { success: true, session };
  } catch (err: any) {
    const msg = err?.code === 'auth/popup-closed-by-user'
      ? 'Google sign-in popup was closed before completing verification.'
      : err?.message || 'Google Sign-In verification failed.';
    return { success: false, error: msg };
  }
}

export async function verifyActiveCdOpsSession(): Promise<boolean> {
  if (!inMemoryCdOpsToken) return false;
  try {
    const resp = await fetch('/api/cdops/auth/session', {
      headers: { Authorization: `Bearer ${inMemoryCdOpsToken}` },
    });
    if (!resp.ok) {
      lockPlatform();
      return false;
    }
    return true;
  } catch {
    return Boolean(inMemoryCdOpsToken);
  }
}
