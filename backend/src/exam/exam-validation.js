
import { z } from 'zod';

// Reuse the existing ObjectId validation.
import { objectId } from '../models.js';

// ==========================================
// COMMON VALIDATION
// ==========================================

const option = z.enum(['A', 'B', 'C', 'D']);

const shortText = z
  .string()
  .trim()
  .min(1)
  .max(300);

const longText = z
  .string()
  .trim()
  .max(5000);

const dateTime = z
  .string()
  .datetime({ offset: true })
  .transform(value => new Date(value));

const imageUrl = z.union([
  z.literal(''),

  z.string()
    .max(2000)
    .url()
    .refine(
      value => value.startsWith('https://'),
      'HTTPS image URL required'
    )
]);

// Convert decimal marks into integer units.
const mark = z
  .number()
  .finite()
  .min(0)
  .max(100)
  .refine(
    value =>
      Math.abs(
        value * 100 - Math.round(value * 100)
      ) < 0.000001,
    'At most two decimal places are allowed'
  );

// ==========================================
// 1. CREATE / EDIT EXAM
// ==========================================

export const examRule = z.object({
  title: shortText,

  slug: z
    .string()
    .trim()
    .min(3)
    .max(150)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      'Invalid exam slug'
    ),

  description: longText.default(''),

  batchId: objectId,

  startAt: dateTime,

  endAt: dateTime,

  durationMinutes: z
    .number()
    .int()
    .min(1)
    .max(360),

  marksPerCorrect: mark.refine(
    value => value > 0,
    'Correct marks must be greater than zero'
  ),

  negativeMark: mark.default(0.25)
})
.strict()
.superRefine((data, ctx) => {
  if (data.endAt <= data.startAt) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['endAt'],
      message: 'End time must be after start time'
    });
  }

  if (
    data.negativeMark >
    data.marksPerCorrect
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['negativeMark'],
      message: 'Negative marks exceed correct marks'
    });
  }
})
.transform(data => {
  const {
    marksPerCorrect,
    negativeMark,
    ...rest
  } = data;

  return {
    ...rest,

    marksPerCorrectUnits:
      Math.round(marksPerCorrect * 100),

    negativeMarkUnits:
      Math.round(negativeMark * 100)
  };
});

// ==========================================
// 2. CREATE / EDIT QUESTION
// ==========================================

export const questionRule = z.object({
  text: z
    .string()
    .trim()
    .min(1)
    .max(5000),

  imageUrl: imageUrl.default(''),

  options: z.array(
    z.string()
      .trim()
      .min(1)
      .max(2000)
  ).length(4),

  correctAnswer: option,

  explanation: z
    .string()
    .trim()
    .max(10000)
    .default(''),

  order: z
    .number()
    .int()
    .min(1)
    .max(10000)
})
.strict()
.superRefine((data, ctx) => {
  if (
    new Set(data.options).size !== 4
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['options'],
      message: 'Options must be different'
    });
  }
});

// ==========================================
// 3. GENERATE STUDENT CREDENTIAL
// ==========================================

export const credentialRule = z.object({
  studentId: objectId
}).strict();

// ==========================================
// 4. STUDENT LOGIN
// ==========================================

// ==========================================
// UNIFIED STUDENT LOGIN VALIDATION
// ==========================================

export const studentLoginRule = z.object({

  loginId: z
    .string()
    .trim()
    .transform(
      value => value.toUpperCase()
    )
    .pipe(
      z.string().regex(
        /^ESL-[A-F0-9]{12}$/,
        'Invalid student login ID'
      )
    ),

  pin: z
    .string()
    .regex(
      /^[0-9]{8}$/,
      'PIN must contain exactly eight digits'
    )

}).strict();

// Backward-compatible export
export const examLoginRule = studentLoginRule;

// ==========================================
// 5. ANSWER AUTOSAVE
// ==========================================

const answerRule = z.object({
  questionId: objectId,

  selectedOption: option.nullable()
}).strict();

export const saveAnswersRule = z.object({
  revision: z
    .number()
    .int()
    .nonnegative(),

  answers: z
    .array(answerRule)
    .max(200)
})
.strict()
.superRefine((data, ctx) => {
  const ids = data.answers.map(
    answer => answer.questionId.toLowerCase()
  );

  if (new Set(ids).size !== ids.length) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['answers'],
      message: 'Duplicate question answers'
    });
  }
});

// ==========================================
// 6. EXAM SUBMISSION
// ==========================================

export const submitExamRule = saveAnswersRule;

// ==========================================
// 7. BULK QUESTION IMPORT
// ==========================================

export const bulkQuestionRule = z.object({
  questions: z
    .array(questionRule)
    .min(1)
    .max(20)
})
.strict()
.superRefine((data, ctx) => {
  const orders = data.questions.map(
    question => question.order
  );

  if (new Set(orders).size !== orders.length) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['questions'],
      message: 'Duplicate question order'
    });
  }
});
