import {
  models,
  rules,
  objectId
} from '../models.js';

import {
  withStudentTransaction,
  lockStudent,
  getStudentDependencies,
  assertStudentDeletable,
  assertStudentBatchChangeAllowed,
  serializeStudent
} from './student-dependency-service.js';

// ==========================================
// APPLICATION ERROR
// ==========================================

function fail(status, message) {

  return Object.assign(
    new Error(message),
    { status }
  );

}

// ==========================================
// TRANSACTION-SAFE STUDENT UPDATE
// ==========================================

export async function updateStudent(
  studentId,
  input
) {

  const id = objectId.parse(
    String(studentId)
  );

  const data = rules.students.parse(input);

  return await withStudentTransaction(

    async session => {

      const student = await lockStudent(
        id,
        session
      );

      const batchExists =
        await models.batches.exists({
          _id: data.batchId
        }).session(session);

      if (!batchExists) {

        throw fail(
          400,
          'Batch not found'
        );

      }

      const dependencies =
        await getStudentDependencies(
          id,
          session
        );

      assertStudentBatchChangeAllowed(
        student,
        data.batchId,
        dependencies
      );

      const incompatiblePayment =
        await models.payments.exists({

          studentId: id,

          batchId: {
            $ne: data.batchId
          }

        }).session(session);

      if (incompatiblePayment) {

        throw fail(
          409,
          'Student has payments in another batch'
        );

      }

      const updated =
        await models.students.findOneAndUpdate(

          {
            _id: id,
            dependencyVersion:
              student.dependencyVersion
          },

          {
            $set: data
          },

          {
            session,
            new: true,
            runValidators: true
          }

        ).lean();

      if (!updated) {

        throw fail(
          409,
          'Student changed. Refresh and try again'
        );

      }

      return serializeStudent(updated);

    }

  );

}

// ==========================================
// TRANSACTION-SAFE STUDENT DELETE
// ==========================================

export async function deleteStudent(
  studentId
) {

  const id = objectId.parse(
    String(studentId)
  );

  return await withStudentTransaction(

    async session => {

      const student = await lockStudent(
        id,
        session
      );

      const dependencies =
        await getStudentDependencies(
          id,
          session
        );

      assertStudentDeletable(
        dependencies
      );

      const deleted =
        await models.students.deleteOne(

          {
            _id: id,
            dependencyVersion:
              student.dependencyVersion
          },

          {
            session
          }

        );

      if (deleted.deletedCount !== 1) {

        throw fail(
          409,
          'Student changed. Refresh and try again'
        );

      }

      return {
        ok: true
      };

    }

  );

}