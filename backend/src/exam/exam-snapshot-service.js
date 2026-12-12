
import {
  Exam
} from './exam-models.js';

import {
  objectId
} from '../models.js';

// ==========================================
// SNAPSHOT CONFIGURATION
// ==========================================

const MAX_QUESTIONS = 200;

const VALID_ANSWERS = new Set([
  'A',
  'B',
  'C',
  'D'
]);

const FROZEN_EXAM_STATUSES = new Set([
  'published',
  'closed',
  'archived'
]);

const PRIVATE_SNAPSHOT_SELECTION = [
  '+questionSnapshot',
  '+questionSnapshot.correctAnswer',
  '+questionSnapshot.explanation'
].join(' ');

// ==========================================
// SERVICE ERROR
// ==========================================

function serviceError(status, message) {

  return Object.assign(
    new Error(message),
    { status }
  );
}

// ==========================================
// VALIDATE SNAPSHOT INTEGRITY
// ==========================================

export function validateExamSnapshot(exam) {

  if (!exam) {

    throw serviceError(
      404,
      'Exam not found'
    );
  }

  if (
    !FROZEN_EXAM_STATUSES.has(exam.status)
  ) {

    throw serviceError(
      409,
      'Exam has not been published'
    );
  }

  const snapshot = exam.questionSnapshot;

  if (
    !Array.isArray(snapshot) ||
    snapshot.length === 0 ||
    snapshot.length > MAX_QUESTIONS
  ) {

    throw serviceError(
      500,
      'Invalid exam snapshot'
    );
  }

  if (
    snapshot.length !== exam.questionCount
  ) {

    throw serviceError(
      500,
      'Exam snapshot count mismatch'
    );
  }

  // ========================================
  // MARKING RULES VALIDATION
  // ========================================

  if (
    !Number.isInteger(
      exam.marksPerCorrectUnits
    ) ||

    exam.marksPerCorrectUnits < 1 ||

    exam.marksPerCorrectUnits > 10000 ||

    !Number.isInteger(
      exam.negativeMarkUnits
    ) ||

    exam.negativeMarkUnits < 0 ||

    exam.negativeMarkUnits >
      exam.marksPerCorrectUnits
  ) {

    throw serviceError(
      500,
      'Invalid exam marking rules'
    );
  }

  if (
    exam.totalMarksUnits !==
    snapshot.length *
    exam.marksPerCorrectUnits
  ) {

    throw serviceError(
      500,
      'Exam total marks mismatch'
    );
  }

  // ========================================
  // QUESTION VALIDATION
  // ========================================

  const questionIds = new Set();

  const questionOrders = new Set();

  for (const question of snapshot) {

    const id = String(
      question.questionId || ''
    ).toLowerCase();

    if (
      !objectId.safeParse(id).success
    ) {

      throw serviceError(
        500,
        'Invalid snapshot question ID'
      );
    }

    if (
      questionIds.has(id)
    ) {

      throw serviceError(
        500,
        'Duplicate snapshot question ID'
      );
    }

    questionIds.add(id);

    if (
      typeof question.text !== 'string' ||
      !question.text.trim()
    ) {

      throw serviceError(
        500,
        'Invalid snapshot question text'
      );
    }

    if (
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
      ).size !== 4
    ) {

      throw serviceError(
        500,
        'Invalid snapshot options'
      );
    }

    if (
      !VALID_ANSWERS.has(
        question.correctAnswer
      )
    ) {

      throw serviceError(
        500,
        'Snapshot correct answer missing or invalid'
      );
    }

    if (
      typeof question.explanation !== 'string'
    ) {

      throw serviceError(
        500,
        'Snapshot explanation field missing'
      );
    }

    if (
      !Number.isInteger(question.order) ||
      question.order < 1 ||
      question.order > 10000 ||
      questionOrders.has(question.order)
    ) {

      throw serviceError(
        500,
        'Invalid snapshot question order'
      );
    }

    questionOrders.add(
      question.order
    );
  }

  return true;
}

// ==========================================
// PRIVATE SNAPSHOT LOADER
//
// SERVER-SIDE ONLY
// Never send the returned document directly
// to the student browser.
// ==========================================

export async function loadPrivateExamSnapshot(
  examId,
  { session = null } = {}
) {

  const id = objectId.parse(
    String(examId)
  );

  let query = Exam.findById(id)
    .select(PRIVATE_SNAPSHOT_SELECTION)
    .lean();

  if (session) {

    query = query.session(
      session
    );
  }

  const exam = await query;

  validateExamSnapshot(exam);

  return exam;
}

// ==========================================
// SAFE STUDENT QUESTION SERIALIZER
//
// Explicit allowlist.
// No correctAnswer.
// No explanation.
// No complete private snapshot.
// ==========================================

export function serializeStudentQuestions(exam) {

  validateExamSnapshot(exam);

  return [...exam.questionSnapshot]

    .sort(
      (a, b) => a.order - b.order
    )

    .map(question => ({

      questionId: String(
        question.questionId
      ),

      text: question.text,

      imageUrl:
        question.imageUrl || '',

      options: [
        ...question.options
      ],

      order: question.order

    }));
}
