
import express from 'express';
import mongoose from 'mongoose';

import {
  Exam,
  ExamQuestion
} from './exam-models.js';

import {
  objectId,
  models
} from '../models.js';

const MAX_QUESTIONS = 200;

// ==========================================
// EXAM LIFECYCLE ROUTER
// ==========================================

export function createExamLifecycleRouter({
  wrap,
  fail,
  audit
}) {

  const router = express.Router({
    mergeParams: true
  });

  // ========================================
  // PUBLISH EXAM
  // POST /api/admin/exams/:id/publish
  // ========================================

  router.post(
    '/publish',

    wrap(async (req, res) => {

      const examId = objectId.parse(
        req.params.id
      );

      const session = await mongoose.startSession();

      let publishedExam;

      try {

        await session.withTransaction(async () => {

          // ==================================
          // LOCK DRAFT EXAM
          // ==================================

          const exam = await Exam.findOneAndUpdate(
            {
              _id: examId,
              status: 'draft'
            },

            {
              $inc: {
                version: 1
              }
            },

            {
              new: true,
              session,
              runValidators: true
            }
          );

          if (!exam) {

            const exists = await Exam.exists({
              _id: examId
            }).session(session);

            if (!exists) {

              throw fail(
                404,
                'Exam not found'
              );
            }

            throw fail(
              409,
              'Only draft exams can be published'
            );
          }

          // ==================================
          // VALIDATE EXAM SCHEDULE
          // ==================================

          const now = new Date();

          if (
            exam.startAt.getTime() >=
            exam.endAt.getTime()
          ) {

            throw fail(
              400,
              'Invalid exam schedule'
            );
          }

          if (
            exam.endAt.getTime() <=
            now.getTime()
          ) {

            throw fail(
              409,
              'Exam window has already ended'
            );
          }

          const windowMinutes =
            (
              exam.endAt.getTime() -
              exam.startAt.getTime()
            ) / 60000;

          if (
            !Number.isInteger(
              exam.durationMinutes
            ) ||
            exam.durationMinutes < 1 ||
            exam.durationMinutes > 360
          ) {

            throw fail(
              400,
              'Invalid exam duration'
            );
          }

          if (
            exam.durationMinutes >
            windowMinutes
          ) {

            throw fail(
              400,
              'Exam duration exceeds exam window'
            );
          }

          // ==================================
          // VERIFY BATCH
          // ==================================

          const batchExists =
            await models.batches.exists({
              _id: exam.batchId
            }).session(session);

          if (!batchExists) {

            throw fail(
              409,
              'Exam batch no longer exists'
            );
          }

          // ==================================
          // LOAD ALL QUESTIONS
          // ==================================

          const questions =
            await ExamQuestion.find({
              examId
            })
              .select('+correctAnswer +explanation')
              .sort({
                order: 1
              })
              .limit(MAX_QUESTIONS + 1)
              .session(session)
              .lean();

          if (questions.length === 0) {

            throw fail(
              409,
              'Cannot publish an exam without questions'
            );
          }

          if (
            questions.length >
            MAX_QUESTIONS
          ) {

            throw fail(
              409,
              `Maximum ${MAX_QUESTIONS} questions allowed`
            );
          }

          // ==================================
          // QUESTION INTEGRITY VALIDATION
          // ==================================

          const usedOrders = new Set();

          for (const question of questions) {

            if (
              typeof question.text !== 'string' ||
              !question.text.trim() ||

              !Array.isArray(question.options) ||

              question.options.length !== 4 ||

              question.options.some(
                option =>
                  typeof option !== 'string' ||
                  !option.trim()
              ) ||

              new Set(
                question.options.map(
                  option => option.trim()
                )
              ).size !== 4 ||

              !['A', 'B', 'C', 'D'].includes(
                question.correctAnswer
              ) ||

              !Number.isInteger(
                question.order
              ) ||

              question.order < 1 ||

              question.order > 10000
            ) {

              throw fail(
                409,
                'Invalid question content detected'
              );
            }

            if (
              usedOrders.has(question.order)
            ) {

              throw fail(
                409,
                'Duplicate question order detected'
              );
            }

            usedOrders.add(
              question.order
            );
          }

          // ==================================
          // VALIDATE MARKING RULES
          // ==================================

          if (
            !Number.isInteger(
              exam.marksPerCorrectUnits
            ) ||

            exam.marksPerCorrectUnits <= 0 ||

            exam.marksPerCorrectUnits > 10000 ||

            !Number.isInteger(
              exam.negativeMarkUnits
            ) ||

            exam.negativeMarkUnits < 0 ||

            exam.negativeMarkUnits >
              exam.marksPerCorrectUnits
          ) {

            throw fail(
              409,
              'Invalid exam marking rules'
            );
          }

          // ==================================
          // VERIFY QUESTION COUNT AND MARKS
          // ==================================

          const questionCount =
            questions.length;

          const totalMarksUnits =
            questionCount *
            exam.marksPerCorrectUnits;

          if (
            exam.questionCount !== questionCount ||

            exam.totalMarksUnits !== totalMarksUnits
          ) {

            throw fail(
              409,
              'Exam question count or marks are inconsistent'
            );
          }

          // ==================================
          // BUILD IMMUTABLE QUESTION SNAPSHOT
          // ==================================

          const questionSnapshot =
            questions.map(question => ({

              questionId: question._id,

              text: question.text,

              imageUrl:
                question.imageUrl || '',

              options: [
                ...question.options
              ],

              correctAnswer:
                question.correctAnswer,

              explanation:
                question.explanation || '',

              order: question.order

            }));

          // ==================================
          // PUBLISH EXAM
          // ==================================

          publishedExam =
            await Exam.findOneAndUpdate(
              {
                _id: examId,

                status: 'draft',

                version: exam.version
              },

              {
                $set: {

                  status: 'published',

                  questionSnapshot,

                  questionCount,

                  totalMarksUnits,

                  publishedAt: new Date()

                }
              },

              {
                new: true,

                session,

                runValidators: true
              }
            )
              .select('-questionSnapshot')
              .lean();

          if (!publishedExam) {

            throw fail(
              409,
              'Exam changed. Refresh and try again'
            );
          }

        }, {

          readPreference: 'primary',

          readConcern: {
            level: 'snapshot'
          },

          writeConcern: {
            w: 'majority'
          }

        });

      }
      finally {

        await session.endSession();

      }

      // ====================================
      // AUDIT LOG AFTER TRANSACTION COMMIT
      // ====================================

      await audit(
        req.admin._id,
        'publish',
        'exams',
        examId
      );

      // ====================================
      // SAFE RESPONSE
      // ====================================

      res.json({

        ok: true,

        message: 'Exam published successfully',

        exam: publishedExam

      });

    })
  );

  return router;
}
