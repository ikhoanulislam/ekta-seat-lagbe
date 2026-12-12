
import express from 'express';

import {
  Exam
} from './exam-models.js';

import {
  examRule
} from './exam-validation.js';

import {
  models,
  objectId
} from '../models.js';

// =========================================
// QUESTION MANAGEMENT ROUTER
// =========================================

import {
  createExamQuestionRouter
} from './exam-question-routes.js';

// =========================================
// NEW: EXAM LIFECYCLE ROUTER
// =========================================

import {
  createExamLifecycleRouter
} from './exam-lifecycle-routes.js';

// =========================================
// ADMIN EXAM ROUTER
// =========================================

export function createExamAdminRouter({
  wrap,
  fail,
  audit
}) {

  const router = express.Router();

  // =====================================
  // QUESTION MANAGEMENT ROUTES
  // =====================================

  router.use(
    '/:id/questions',

    createExamQuestionRouter({
      wrap,
      fail,
      audit
    })
  );

  // =====================================
  // NEW: EXAM LIFECYCLE MANAGEMENT
  // =====================================

  router.use(
    '/:id',

    createExamLifecycleRouter({
      wrap,
      fail,
      audit
    })
  );

  // =====================================
  // GET ALL EXAMS
  // =====================================

  router.get(
    '/',

    wrap(async (req, res) => {

      const exams = await Exam.find()
        .select('-questionSnapshot')
        .sort({
          createdAt: -1
        })
        .limit(1000)
        .lean();

      res.json(exams);

    })
  );

  // =====================================
  // GET SINGLE EXAM
  // =====================================

  router.get(
    '/:id',

    wrap(async (req, res) => {

      const id = objectId.parse(
        req.params.id
      );

      const exam = await Exam.findById(id)
        .select('-questionSnapshot')
        .lean();

      if (!exam) {

        throw fail(
          404,
          'Exam not found'
        );
      }

      res.json(exam);

    })
  );

  // =====================================
  // CREATE EXAM
  // =====================================

  router.post(
    '/',

    wrap(async (req, res) => {

      const data = examRule.parse(
        req.body
      );

      const batchExists =
        await models.batches.exists({
          _id: data.batchId
        });

      if (!batchExists) {

        throw fail(
          400,
          'Batch not found'
        );
      }

      const exam = await Exam.create({
        ...data,
        status: 'draft',
        version: 0,
        createdBy: req.admin._id
      });

      await audit(
        req.admin._id,
        'create',
        'exams',
        String(exam._id)
      );

      const result = await Exam.findById(
        exam._id
      )
        .select('-questionSnapshot')
        .lean();

      res.status(201).json(result);

    })
  );

  // =====================================
  // UPDATE DRAFT EXAM
  // =====================================

  router.put(
    '/:id',

    wrap(async (req, res) => {

      const id = objectId.parse(
        req.params.id
      );

      const data = examRule.parse(
        req.body
      );

      const existing = await Exam.findById(id)
        .select('-questionSnapshot')
        .lean();

      if (!existing) {

        throw fail(
          404,
          'Exam not found'
        );
      }

      // Published, closed and archived
      // exams cannot be edited.

      if (existing.status !== 'draft') {

        throw fail(
          409,
          'Only draft exams can be edited'
        );
      }

      // Prevent changing the batch
      // associated with the exam.

      if (
        String(existing.batchId) !==
        String(data.batchId)
      ) {

        throw fail(
          409,
          'Exam batch cannot be changed'
        );
      }

      const batchExists =
        await models.batches.exists({
          _id: data.batchId
        });

      if (!batchExists) {

        throw fail(
          400,
          'Batch not found'
        );
      }

      // Optimistic concurrency protection.
      // Update only if the exam is still a
      // draft and its version has not changed.

      const updated =
        await Exam.findOneAndUpdate(
          {
            _id: id,
            status: 'draft',
            version: existing.version
          },
          {
            $set: {
              ...data,

              totalMarksUnits:
                existing.questionCount *
                data.marksPerCorrectUnits
            },

            $inc: {
              version: 1
            }
          },
          {
            new: true,
            runValidators: true
          }
        )
          .select('-questionSnapshot')
          .lean();

      if (!updated) {

        throw fail(
          409,
          'Exam changed. Refresh and try again'
        );
      }

      await audit(
        req.admin._id,
        'update',
        'exams',
        id
      );

      res.json(updated);

    })
  );

  return router;
}
