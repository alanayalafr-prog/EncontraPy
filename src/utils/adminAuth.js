import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const ADMIN_SESSION_COOKIE = 'dpy_admin_session';
const SALT = 'dpy-admin-v1:';
// Hash SHA-256 de respaldo solo mientras no se configure ADMIN_PASSWORD en variables de entorno de Vercel
const FALLBACK_HASH_HEX = '91e875f62623a0091fc2121535c3b4582979c43a342d59e45631d619d710fc98';

function getSigningSecret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || FALLBACK_HASH_HEX;
}

export function createSessionToken() {
  const issuedAt = String(Date.now());
  const sig = createHmac('sha256', getSigningSecret()).update(issuedAt).digest('hex');
  return `${issuedAt}.${sig}`;
}

export function isValidSessionToken(token) {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [issuedAt, providedSig] = parts;
  const ts = Number(issuedAt);
  if (!Number.isFinite(ts)) return false;
  // Expiración de sesión: 7 días
  if (Date.now() - ts > 7 * 24 * 60 * 60 * 1000) return false;
  const expectedSig = createHmac('sha256', getSigningSecret()).update(issuedAt).digest('hex');
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function isAdminRequestAuthenticated(request) {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  return isValidSessionToken(token);
}

export function verifyAdminPassword(inputPassword) {
  if (!inputPassword || typeof inputPassword !== 'string') return false;
  const envPassword = process.env.ADMIN_PASSWORD;
  if (envPassword && envPassword.length > 0) {
    const expectedHash = createHash('sha256').update(SALT + envPassword).digest();
    const inputHash = createHash('sha256').update(SALT + inputPassword).digest();
    return timingSafeEqual(expectedHash, inputHash);
  }
  const expectedHash = Buffer.from(FALLBACK_HASH_HEX, 'hex');
  const inputHash = createHash('sha256').update(SALT + inputPassword).digest();
  return timingSafeEqual(expectedHash, inputHash);
}
