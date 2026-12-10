export const ADMIN_GATE_COOKIE = '_zw_pref';
const GATE_TTL_MS = 60_000;

function getGateSecret(): string {
  return process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || 'zw-internal-gate-key';
}

async function signPayload(payload: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(getGateSecret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return Buffer.from(sig).toString('base64url');
}

export async function createAdminGateToken(ttlMs = GATE_TTL_MS): Promise<string> {
  const expiresAt = String(Date.now() + ttlMs);
  const sig = await signPayload(expiresAt);
  return `${expiresAt}.${sig}`;
}

export async function verifyAdminGateToken(token?: string): Promise<boolean> {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [expiresAtStr, providedSig] = parts;
  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    return false;
  }
  const expectedSig = await signPayload(expiresAtStr);
  if (providedSig.length !== expectedSig.length) return false;
  let diff = 0;
  for (let i = 0; i < expectedSig.length; i++) {
    diff |= expectedSig.charCodeAt(i) ^ providedSig.charCodeAt(i);
  }
  return diff === 0;
}
