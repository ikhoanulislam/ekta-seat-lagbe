
import {
  randomBytes,
  randomInt
} from 'node:crypto';

import bcrypt from 'bcryptjs';

// ==========================================
// SECURITY CONFIGURATION
// ==========================================

export const PIN_LENGTH = 8;

export const PIN_HASH_ROUNDS = 12;

export const LOGIN_ID_PREFIX = 'ESL-';

const PIN_PATTERN = /^[0-9]{8}$/;

const LOGIN_ID_PATTERN =
  /^ESL-[A-F0-9]{12}$/;

const PIN_HASH_PATTERN =
  /^\$2[aby]\$12\$[./A-Za-z0-9]{53}$/;

// ==========================================
// VALIDATE STUDENT PIN
// ==========================================

export function isValidStudentPin(pin) {

  return (
    typeof pin === 'string' &&
    PIN_PATTERN.test(pin)
  );

}

// ==========================================
// VALIDATE GENERATED LOGIN ID
// ==========================================

export function isValidStudentLoginId(loginId) {

  return (
    typeof loginId === 'string' &&
    LOGIN_ID_PATTERN.test(loginId)
  );

}

// ==========================================
// NORMALIZE STUDENT LOGIN ID
// ==========================================

export function normalizeStudentLoginId(value) {

  if (typeof value !== 'string') {

    return null;

  }

  const loginId = value
    .trim()
    .toUpperCase();

  return isValidStudentLoginId(loginId)
    ? loginId
    : null;

}

// ==========================================
// GENERATE CRYPTOGRAPHIC LOGIN ID
// ==========================================

export function generateStudentLoginId() {

  const randomPart =
    randomBytes(6)
      .toString('hex')
      .toUpperCase();

  return LOGIN_ID_PREFIX + randomPart;

}

// ==========================================
// GENERATE SECURE EIGHT-DIGIT PIN
//
// Preserve leading zeros.
// ==========================================

export function generateStudentPin() {

  return randomInt(
    0,
    100_000_000
  )
    .toString()
    .padStart(PIN_LENGTH, '0');

}

// ==========================================
// HASH STUDENT PIN
// ==========================================

export async function hashStudentPin(pin) {

  if (!isValidStudentPin(pin)) {

    throw new TypeError(
      'PIN must contain exactly 8 digits'
    );

  }

  return bcrypt.hash(
    pin,
    PIN_HASH_ROUNDS
  );

}

// ==========================================
// VERIFY STUDENT PIN
// ==========================================

export async function verifyStudentPin(
  pin,
  pinHash
) {

  if (!isValidStudentPin(pin)) {

    return false;

  }

  if (
    typeof pinHash !== 'string' ||
    !PIN_HASH_PATTERN.test(pinHash)
  ) {

    return false;

  }

  return bcrypt.compare(
    pin,
    pinHash
  );

}

// ==========================================
// GENERATE COMPLETE CREDENTIAL MATERIAL
//
// Plaintext PIN is temporary.
// Never log or persist the returned PIN.
// ==========================================

export async function generateCredentialMaterial() {

  const loginId =
    generateStudentLoginId();

  const pin =
    generateStudentPin();

  const pinHash =
    await hashStudentPin(pin);

  return {

    loginId,

    pin,

    pinHash

  };

}

// ==========================================
// GENERATE REPLACEMENT PIN
//
// Existing Login ID remains unchanged.
// ==========================================

export async function generateReplacementPin(
  previousPinHash
) {

  if (
    typeof previousPinHash !== 'string' ||
    !PIN_HASH_PATTERN.test(previousPinHash)
  ) {

    throw new TypeError(
      'Invalid previous PIN hash'
    );

  }

  for (let attempt = 0; attempt < 10; attempt++) {

    const pin = generateStudentPin();

    const matchesPrevious =
      await verifyStudentPin(
        pin,
        previousPinHash
      );

    if (!matchesPrevious) {

      return {

        pin,

        pinHash:
          await hashStudentPin(pin)

      };

    }

  }

  throw new Error(
    'Unable to generate replacement PIN'
  );

}
