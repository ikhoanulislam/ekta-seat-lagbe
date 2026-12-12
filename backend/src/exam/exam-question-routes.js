
import express from 'express';
import mongoose from 'mongoose';

import {
  Exam,
  ExamQuestion
} from './exam-models.js';

import {
  questionRule,
  bulkQuestionRule
} from './exam-validation.js';

import {
  objectId
} from '../models.js';

const MAX_QUESTIONS = 200;

// ==========================================
// QUESTION ADMIN ROUTER
// ==========================================

export function createExamQuestionRouter({
  wrap,
  fail,
  audit
}) {

  const router = express.Router({
    mergeParams: true
  });

  // ========================================
  // GET EXISTING EXAM
  // ========================================

  async function getExam(examId) {

    const exam = await Exam.findById(examId)
      .select('-questionSnapshot')
      .lean();

    if (!exam) {
      throw fail(
        404,
        'Exam not found'
      );
    }

    return exam;
  }

  // ========================================
  // ADMIN QUESTION RESPONSE
  // ========================================

  function serializeQuestion(question) {

    const data =
      typeof question.toObject === 'function'
        ? question.toObject()
        : question;

    return {
      _id: data._id,
      examId: data.examId,
      text: data.text,
      imageUrl: data.imageUrl || '',
      options: data.options,
      correctAnswer: data.correctAnswer,
      explanation: data.explanation || '',
      order: data.order,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt
    };
  }

  // ========================================
  // TRANSACTIONAL QUESTION MUTATION
  // ========================================

  async function mutateDraftExam(
    examId,
    operation
  ) {

    const session = await mongoose.startSession();

    let response;

    try {

      await session.withTransaction(async () => {

        // Lock the parent exam through a write.
        // This coordinates concurrent question changes.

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
            'Only draft exams can be modified'
          );
        }

        // Perform question operation.

        const result = await operation({
          exam,
          session
        });

        // Recalculate actual question count.

        const questionCount =
          await ExamQuestion.countDocuments({
            examId
          }).session(session);

        if (questionCount > MAX_QUESTIONS) {

          throw fail(
            409,
            `Maximum ${MAX_QUESTIONS} questions allowed`
          );
        }

        // Recalculate total marks.

        const totalMarksUnits =
          questionCount *
          exam.marksPerCorrectUnits;

        const updatedExam =
          await Exam.findOneAndUpdate(
            {
              _id: examId,
              status: 'draft',
              version: exam.version
            },
            {
              $set: {
                questionCount,
                totalMarksUnits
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

        if (!updatedExam) {

          throw fail(
            409,
            'Exam changed. Refresh and try again'
          );
        }

        response = {
          ...result,
          exam: updatedExam
        };

      }, {
        readPreference: 'primary',
        readConcern: {
          level: 'snapshot'
        },
        writeConcern: {
          w: 'majority'
        }
      });

      return response;

    } finally {

      await session.endSession();

    }
  }

  // ========================================
  // GET ALL QUESTIONS
  // GET /api/admin/exams/:id/questions
  // ========================================

  router.get(
    '/',

    wrap(async (req, res) => {

      const examId = objectId.parse(
        req.params.id
      );

      const exam = await getExam(examId);

      const questions =
        await ExamQuestion.find({
          examId
        })
          .select('+correctAnswer +explanation')
          .sort({
            order: 1
          })
          .limit(MAX_QUESTIONS)
          .lean();

      res.json({
        exam,
        questions: questions.map(
          serializeQuestion
        )
      });

    })
  );

  // ========================================
  // CREATE SINGLE QUESTION
  // POST /api/admin/exams/:id/questions
  // ========================================

  router.post(
    '/',

    wrap(async (req, res) => {

      const examId = objectId.parse(
        req.params.id
      );

      const data = questionRule.parse(
        req.body
      );

      const result = await mutateDraftExam(
        examId,

        async ({ session }) => {

          const count =
            await ExamQuestion.countDocuments({
              examId
            }).session(session);

          if (count >= MAX_QUESTIONS) {

            throw fail(
              409,
              `Maximum ${MAX_QUESTIONS} questions allowed`
            );
          }

          const orderExists =
            await ExamQuestion.exists({
              examId,
              order: data.order
            }).session(session);

          if (orderExists) {

            throw fail(
              409,
              'Question order already exists'
            );
          }

          const question = new ExamQuestion({
            ...data,
            examId
          });

          await question.save({
            session
          });

          return {
            question: serializeQuestion(question)
          };
        }
      );

      await audit(
        req.admin._id,
        'create',
        'exam_questions',
        String(result.question._id)
      );

      res.status(201).json(result);

    })
  );

  // ========================================
  // BULK CREATE QUESTIONS
  // POST /api/admin/exams/:id/questions/bulk
  // ========================================

  router.post(
    '/bulk',

    wrap(async (req, res) => {

      const examId = objectId.parse(
        req.params.id
      );

      const data = bulkQuestionRule.parse(
        req.body
      );

      // Accept the validated array directly,
      // or the validated questions property.

      const questions = Array.isArray(data)
        ? data
        : data.questions;

      if (!Array.isArray(questions)) {

        throw fail(
          400,
          'Invalid bulk question format'
        );
      }

      const orders = questions.map(
        question => question.order
      );

      if (
        new Set(orders).size !== orders.length
      ) {

        throw fail(
          400,
          'Duplicate question orders in request'
        );
      }

      const result = await mutateDraftExam(
        examId,

        async ({ session }) => {

          const count =
            await ExamQuestion.countDocuments({
              examId
            }).session(session);

          if (
            count + questions.length >
            MAX_QUESTIONS
          ) {

            throw fail(
              409,
              `Maximum ${MAX_QUESTIONS} questions allowed`
            );
          }

          const existing =
            await ExamQuestion.exists({
              examId,
              order: {
                $in: orders
              }
            }).session(session);

          if (existing) {

            throw fail(
              409,
              'One or more question orders already exist'
            );
          }

          const created =
            await ExamQuestion.insertMany(
              questions.map(question => ({
                ...question,
                examId
              })),
              {
                session,
                ordered: true
              }
            );

          return {
            insertedCount: created.length,
            questions: created.map(
              serializeQuestion
            )
          };

        }
      );

      await audit(
        req.admin._id,
        'bulk_create',
        'exam_questions',
        examId
      );

      res.status(201).json(result);

    })
  );

  // ========================================
  // GET SINGLE QUESTION
  // GET /api/admin/exams/:id/questions/:questionId
  // ========================================

  router.get(
    '/:questionId',

    wrap(async (req, res) => {

      const examId = objectId.parse(
        req.params.id
      );

      const questionId = objectId.parse(
        req.params.questionId
      );

      await getExam(examId);

      const question =
        await ExamQuestion.findOne({
          _id: questionId,
          examId
        })
          .select('+correctAnswer +explanation')
          .lean();

      if (!question) {

        throw fail(
          404,
          'Question not found in this exam'
        );
      }

      res.json(
        serializeQuestion(question)
      );

    })
  );

  // ========================================
  // UPDATE QUESTION
  // PUT /api/admin/exams/:id/questions/:questionId
  // ========================================

  router.put(
    '/:questionId',

    wrap(async (req, res) => {

      const examId = objectId.parse(
        req.params.id
      );

      const questionId = objectId.parse(
        req.params.questionId
      );

      const data = questionRule.parse(
        req.body
      );

      const result = await mutateDraftExam(
        examId,

        async ({ session }) => {

          const existing =
            await ExamQuestion.findOne({
              _id: questionId,
              examId
            })
              .select('+correctAnswer +explanation')
              .session(session);

          if (!existing) {

            throw fail(
              404,
              'Question not found in this exam'
            );
          }

          const orderExists =
            await ExamQuestion.exists({
              examId,
              order: data.order,
              _id: {
                $ne: questionId
              }
            }).session(session);

          if (orderExists) {

            throw fail(
              409,
              'Question order already exists'
            );
          }

          existing.set(data);

          await existing.save({
            session
          });

          return {
            question: serializeQuestion(
              existing
            )
          };

        }
      );

      await audit(
        req.admin._id,
        'update',
        'exam_questions',
        questionId
      );

      res.json(result);

    })
  );

  // ========================================
  // DELETE QUESTION
  // DELETE /api/admin/exams/:id/questions/:questionId
  // ========================================

  router.delete(
    '/:questionId',

    wrap(async (req, res) => {

      const examId = objectId.parse(
        req.params.id
      );

      const questionId = objectId.parse(
        req.params.questionId
      );

      const result = await mutateDraftExam(
        examId,

        async ({ session }) => {

          const deleted =
            await ExamQuestion.findOneAndDelete(
              {
                _id: questionId,
                examId
              },
              {
                session
              }
            );

          if (!deleted) {

            throw fail(
              404,
              'Question not found in this exam'
            );
          }

          return {
            ok: true,
            deletedQuestionId: questionId
          };

        }
      );

      await audit(
        req.admin._id,
        'delete',
        'exam_questions',
        questionId
      );

      res.json(result);

    })
  );

  return router;
}
