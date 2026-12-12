
import mongoose from 'mongoose';

import {
  models,
  objectId
} from '../models.js';

import {
  ExamCredential,
  ExamSession,
  ExamAttempt
} from './exam-models.js';

import {
  StudentCredential,
  StudentSession
} from './student-auth-models.js';

// ==========================================
// 1. TRANSACTION CONFIGURATION
// ==========================================

export const STUDENT_TRANSACTION_OPTIONS =
  Object.freeze({

    readPreference: 'primary',

    readConcern: Object.freeze({
      level: 'snapshot'
    }),

    writeConcern: Object.freeze({
      w: 'majority'
    })

  });

// ==========================================
// 2. INTERNAL VERSION LIMIT
// ==========================================

export const MAX_DEPENDENCY_VERSION =
  Number.MAX_SAFE_INTEGER;

// ==========================================
// 3. APPLICATION ERROR
// ==========================================

function fail(status, message) {

  return Object.assign(
    new Error(message),
    { status }
  );

}

// ==========================================
// 4. VALIDATE ACTIVE TRANSACTION SESSION
// ==========================================

function requireTransaction(session) {

  if (
    !session ||
    typeof session.inTransaction !== 'function' ||
    !session.inTransaction()
  ) {

    throw new TypeError(
      'An active MongoDB transaction is required'
    );

  }

}

// ==========================================
// 5. EXECUTE STUDENT TRANSACTION
//
// The callback may execute more than once
// when MongoDB retries a transient conflict.
//
// Do not send HTTP responses or perform
// external side effects inside the callback.
// ==========================================

export async function withStudentTransaction(
  operation
) {

  if (typeof operation !== 'function') {

    throw new TypeError(
      'Transaction operation must be a function'
    );

  }

  const session =
    await mongoose.startSession();

  try {

    return await session.withTransaction(

      async () => {

        return await operation(session);

      },

      STUDENT_TRANSACTION_OPTIONS

    );

  } finally {

    await session.endSession();

  }

}

// ==========================================
// 6. ACQUIRE STUDENT DOCUMENT WRITE LOCK
//
// This must be the first database operation
// in a coordinated student transaction.
//
// The version increment creates a real
// document write, allowing MongoDB to detect
// conflicts with competing transactions.
// ==========================================

export async function lockStudent(
  studentId,
  session
) {

  requireTransaction(session);

  const id = objectId.parse(
    String(studentId)
  );

  const student =
    await models.students.findOneAndUpdate(

      {

        _id: id,

        $or: [

          {
            dependencyVersion: {
              $exists: false
            }
          },

          {
            dependencyVersion: {
              $gte: 0,
              $lt: MAX_DEPENDENCY_VERSION,
              $mod: [1, 0]
            }
          }

        ]

      },

      {

        $inc: {
          dependencyVersion: 1
        }

      },

      {

        session,

        new: true,

        runValidators: true,

        timestamps: false

      }

    )
      .select('+dependencyVersion')
      .lean();

  if (!student) {

    const exists =
      await models.students.exists({
        _id: id
      }).session(session);

    if (!exists) {

      throw fail(
        404,
        'Student not found'
      );

    }

    throw fail(
      409,
      'Student dependency version unavailable'
    );

  }

  if (
    !Number.isSafeInteger(
      student.dependencyVersion
    ) ||
    student.dependencyVersion < 1
  ) {

    throw fail(
      409,
      'Invalid student dependency version'
    );

  }

  return student;

}

// ==========================================
// 7. READ STUDENT AUTH & EXAM DEPENDENCIES
//
// Do not use Promise.all inside transactions.
// Every database query uses the same session.
// ==========================================

export async function getStudentDependencies(
  studentId,
  session
) {

  requireTransaction(session);

  const id = objectId.parse(
    String(studentId)
  );

  const studentCredential =
    await StudentCredential.exists({
      studentId: id
    }).session(session);

  const studentSession =
    await StudentSession.exists({
      studentId: id
    }).session(session);

  const legacyCredential =
    await ExamCredential.exists({
      studentId: id
    }).session(session);

  const legacySession =
    await ExamSession.exists({
      studentId: id
    }).session(session);

  const examAttempt =
    await ExamAttempt.exists({
      studentId: id
    }).session(session);

  const payment =
    await models.payments.exists({
      studentId: id
    }).session(session);

  return {

    studentCredential:
      Boolean(studentCredential),

    studentSession:
      Boolean(studentSession),

    legacyCredential:
      Boolean(legacyCredential),

    legacySession:
      Boolean(legacySession),

    examAttempt:
      Boolean(examAttempt),

    payment:
      Boolean(payment)

  };

}

// ==========================================
// 8. CHECK AUTHENTICATION & EXAM HISTORY
// ==========================================

export function hasAuthenticationHistory(
  dependencies
) {

  return Boolean(

    dependencies.studentCredential ||

    dependencies.studentSession ||

    dependencies.legacyCredential ||

    dependencies.legacySession ||

    dependencies.examAttempt

  );

}

// ==========================================
// 9. ASSERT STUDENT IS ENROLLED
// ==========================================

export function assertStudentEnrolled(
  student
) {

  if (
    !student ||
    student.status !== 'enrolled'
  ) {

    throw fail(
      409,
      'Student must be enrolled'
    );

  }

}

// ==========================================
// 10. ASSERT STUDENT CAN BE DELETED
// ==========================================

export function assertStudentDeletable(
  dependencies
) {

  if (
    hasAuthenticationHistory(dependencies)
  ) {

    throw fail(

      409,

      'Student has authentication or exam records and cannot be deleted'

    );

  }

  if (dependencies.payment) {

    throw fail(

      409,

      'Student has payment records'

    );

  }

}

// ==========================================
// 11. ASSERT STUDENT CAN CHANGE BATCH
// ==========================================

export function assertStudentBatchChangeAllowed(
  student,
  newBatchId,
  dependencies
) {

  const currentBatchId =
    String(student.batchId);

  const targetBatchId =
    objectId.parse(
      String(newBatchId)
    );

  // No batch change requested.

  if (
    currentBatchId.toLowerCase() ===
    targetBatchId.toLowerCase()
  ) {

    return;

  }

  if (
    hasAuthenticationHistory(dependencies)
  ) {

    throw fail(

      409,

      'Cannot change batch after student credentials, sessions or exam attempts exist'

    );

  }

  // Existing payment records must be
  // checked against the target batch
  // by the coordinated update operation.

}

// ==========================================
// 12. SAFE STUDENT RESPONSE SERIALIZER
//
// Explicit allowlist.
// Never expose dependencyVersion.
// ==========================================

export function serializeStudent(student) {

  if (!student) {

    return null;

  }

  return {

    _id: String(student._id),

    name: student.name,

    phone: student.phone,

    telegram: student.telegram,

    batchId: String(student.batchId),

    status: student.status,

    createdAt: student.createdAt,

    updatedAt: student.updatedAt

  };

}
