import crypto from 'node:crypto';

const PIN_PATTERN = /^\d{4}$/;

export function isValidFourDigitPin(pin) {
  return typeof pin === 'string' && PIN_PATTERN.test(pin);
}

export function normalizePinInput(rawValue) {
  if (rawValue === undefined || rawValue === null) return '';
  return String(rawValue).trim();
}

export function hashPin(pin) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(pin, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

export function verifyPin(submittedPin, storedPinHash) {
  if (!submittedPin || !storedPinHash) return false;

  const parts = storedPinHash.split(':');
  if (parts.length !== 2) return false;

  const [salt, storedHex] = parts;
  if (!salt || !storedHex) return false;

  try {
    const derivedBuf = crypto.scryptSync(submittedPin, salt, 64);
    const storedBuf = Buffer.from(storedHex, 'hex');
    if (derivedBuf.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derivedBuf, storedBuf);
  } catch {
    return false;
  }
}

export function verifyAdminPin(submittedPin) {
  const configuredAdminPin = process.env.ADMIN_PIN ? process.env.ADMIN_PIN.trim() : '';
  if (!configuredAdminPin || !submittedPin) return false;

  const submittedDigest = crypto.createHash('sha256').update(submittedPin).digest();
  const adminDigest = crypto.createHash('sha256').update(configuredAdminPin).digest();
  return crypto.timingSafeEqual(submittedDigest, adminDigest);
}
