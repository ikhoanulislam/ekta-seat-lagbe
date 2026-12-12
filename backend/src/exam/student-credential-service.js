import {
  models,
  Admin,
  objectId
} from '../models.js';

import {
  StudentCredential
} from './student-auth-models.js';

import {
  generateCredentialMaterial
} from './student-credential-security.js';

import {
  withStudentTransaction,
  lockStudent,
  getStudentDependencies,
  assertStudentEnrolled,
  hasAuthenticationHistory
} from './student-dependency-service.js';

// ========================================
// 1. CONFIGURATION
// ========================================

export const MAX_LOGIN_ID_RETRIES = 5;

// ========================================
// 2. APPLICATION ERROR
// ========================================

function fail(status, message) {
  return Object.assign(
    new Error(message),
    { status }
  );
}

// ========================================
// 3. DUPLICATE KEY DETECTION
// ========================================

function isDuplicateKey(error, field) {
  return (
    error?.code === 11000 &&
    (
      error?.keyPattern?.[field] === 1 ||
      Object.hasOwn(
        error?.keyValue || {},
        field
      )
    )
  );
}

// ========================================
// 4. SAFE CREDENTIAL SERIALIZER
// ========================================

export function serializeStudentCredential(
  credential
) {

  if (!credential) {
    return null;
  }

  return {
    _id: String(credential._id),

    studentId: String(
      credential.studentId
    ),

    loginId: credential.loginId,

    active: credential.active,

    issuedBy: String(
      credential.issuedBy
    ),

    pinChangedAt:
      credential.pinChangedAt,

    revokedAt:
      credential.revokedAt ?? null,

    createdAt:
      credential.createdAt,

    updatedAt:
      credential.updatedAt
  };

}

// ========================================
// 5. STUDENT CREDENTIAL ISSUANCE
// ========================================

export async function issueStudentCredential(
  studentId,
  adminId
) {

  const id = objectId.parse(
    String(studentId)
  );

  const issuerId = objectId.parse(
    String(adminId)
  );

  const issuer = await Admin.exists({
    _id: issuerId,
    disabled: false
  });

  if (!issuer) {
    throw fail(
      403,
      'Active administrator required'
    );
  }

  for (
    let attempt = 0;
    attempt < MAX_LOGIN_ID_RETRIES;
    attempt++
  ) {

    // Hashing outside the transaction.

    const material =
      await generateCredentialMaterial();

    try {

      const credential =
        await withStudentTransaction(

          async session => {

            const student =
              await lockStudent(
                id,
                session
              );

            assertStudentEnrolled(
              student
            );

            const batchExists =
              await models.batches.exists({
                _id: student.batchId
              }).session(session);

            if (!batchExists) {
              throw fail(
                409,
                'Student batch unavailable'
              );
            }

            const dependencies =
              await getStudentDependencies(
                id,
                session
              );

            if (
              dependencies.studentCredential
            ) {
              throw fail(
                409,
                'Student credential already exists'
              );
            }

            if (
              hasAuthenticationHistory(
                dependencies
              )
            ) {
              throw fail(
                409,
                'Existing authentication or exam records require review'
              );
            }

            const [created] =
              await StudentCredential.create(
                [
                  {
                    studentId: student._id,

                    loginId: material.loginId,

                    pinHash: material.pinHash,

                    active: true,

                    version: 0,

                    issuedBy: issuerId,

                    pinChangedAt: new Date(),

                    revokedAt: null
                  }
                ],
                { session }
              );

            return serializeStudentCredential(
              created
            );

          }

        );

      // Return PIN only after commit.

      return {
        credential,
        pin: material.pin
      };

    } catch (error) {

      if (
        isDuplicateKey(
          error,
          'studentId'
        )
      ) {
        throw fail(
          409,
          'Student credential already exists'
        );
      }

      if (
        isDuplicateKey(
          error,
          'loginId'
        )
      ) {
        continue;
      }

      throw error;

    }

  }

  throw fail(
    503,
    'Unable to allocate login ID; retry shortly'
  );

}