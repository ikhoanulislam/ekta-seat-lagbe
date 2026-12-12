
import mongoose from 'mongoose';

const { Schema } = mongoose;
const O = Schema.Types.ObjectId;

const schemaOptions = {
  timestamps: true,
  strict: 'throw'
};

const choices = ['A', 'B', 'C', 'D'];

// Marks are stored as integer hundredths.
// 100 = 1 mark, 25 = 0.25 marks.

const points = (max, min = 0) => ({
  type: Number,
  required: true,
  min,
  max,
  validate: Number.isInteger
});

// ==========================================
// 1. QUESTION CONTENT
// ==========================================

const questionContent = {
  text: {
    type: String,
    required: true,
    trim: true,
    maxlength: 5000
  },

  imageUrl: {
    type: String,
    default: '',
    maxlength: 2000
  },

  options: {
    type: [String],
    required: true,
    validate: {
      validator: values =>
        values.length === 4 &&
        values.every(v => v.trim().length > 0),
      message: 'Exactly four options are required'
    }
  },

  correctAnswer: {
    type: String,
    enum: choices,
    required: true,
    select: false
  },

  explanation: {
    type: String,
    default: '',
    maxlength: 10000,
    select: false
  },

  order: points(10000, 1)
};

const snapshotSchema = new Schema(
  {
    questionId: {
      type: O,
      required: true
    },

    ...questionContent
  },
  {
    _id: false,
    strict: 'throw'
  }
);

// ==========================================
// 2. EXAM MODEL
// ==========================================

const examSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 150
    },

    description: {
      type: String,
      default: '',
      maxlength: 5000
    },

    batchId: {
      type: O,
      ref: 'batches',
      required: true,
      index: true
    },

    startAt: {
      type: Date,
      required: true
    },

    endAt: {
      type: Date,
      required: true
    },

    durationMinutes: points(360, 1),

    marksPerCorrectUnits: points(10000, 1),

    negativeMarkUnits: points(10000),

    totalMarksUnits: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isInteger
    },

    questionCount: {
      type: Number,
      default: 0,
      min: 0,
      max: 200,
      validate: Number.isInteger
    },

    status: {
      type: String,
      enum: [
        'draft',
        'published',
        'closed',
        'archived'
      ],
      default: 'draft',
      index: true
    },

    version: {
      type: Number,
      default: 0,
      min: 0
    },

    // Frozen copy created during publication.
    questionSnapshot: {
      type: [snapshotSchema],
      default: [],
      select: false
    },

    publishedAt: Date,

    createdBy: {
      type: O,
      ref: 'Admin',
      required: true
    }
  },
  schemaOptions
);

examSchema.index({
  batchId: 1,
  status: 1,
  startAt: 1
});

examSchema.pre('validate', function () {
  if (
    this.startAt &&
    this.endAt &&
    this.endAt <= this.startAt
  ) {
    this.invalidate(
      'endAt',
      'Exam end time must be after start time'
    );
  }

  if (this.negativeMarkUnits > this.marksPerCorrectUnits) {
    this.invalidate(
      'negativeMarkUnits',
      'Negative marks cannot exceed correct marks'
    );
  }
});

// ==========================================
// 3. EXAM QUESTION MODEL
// ==========================================

const examQuestionSchema = new Schema(
  {
    examId: {
      type: O,
      ref: 'Exam',
      required: true
    },

    ...questionContent
  },
  schemaOptions
);

examQuestionSchema.index(
  { examId: 1, order: 1 },
  { unique: true }
);

// ==========================================
// 4. STUDENT EXAM CREDENTIAL
// ==========================================

const examCredentialSchema = new Schema(
  {
    examId: {
      type: O,
      ref: 'Exam',
      required: true
    },

    studentId: {
      type: O,
      ref: 'students',
      required: true,
      index: true
    },

    loginId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 64
    },

    pinHash: {
      type: String,
      required: true,
      select: false
    },

    active: {
      type: Boolean,
      default: true
    },

    version: {
      type: Number,
      default: 0,
      min: 0
    },

    issuedBy: {
      type: O,
      ref: 'Admin',
      required: true
    }
  },
  schemaOptions
);

examCredentialSchema.index(
  { examId: 1, studentId: 1 },
  { unique: true }
);

// ==========================================
// 5. STUDENT EXAM SESSION
// ==========================================

const examSessionSchema = new Schema(
  {
    digest: {
      type: String,
      required: true,
      unique: true,
      select: false
    },

    credentialId: {
      type: O,
      ref: 'ExamCredential',
      required: true,
      index: true
    },

    studentId: {
      type: O,
      ref: 'students',
      required: true
    },

    examId: {
      type: O,
      ref: 'Exam',
      required: true
    },

    version: {
      type: Number,
      required: true
    },

    expiresAt: {
      type: Date,
      required: true,
      index: {
        expireAfterSeconds: 0
      }
    }
  },
  schemaOptions
);

// ==========================================
// 6. STUDENT ANSWER
// ==========================================

const answerSchema = new Schema(
  {
    questionId: {
      type: O,
      required: true
    },

    selectedOption: {
      type: String,
      enum: choices,
      default: null
    }
  },
  {
    _id: false,
    strict: 'throw'
  }
);

// ==========================================
// 7. RESULT SNAPSHOT
// ==========================================

const resultSchema = new Schema(
  {
    totalQuestions: points(200),

    correct: points(200),

    wrong: points(200),

    skipped: points(200),

    totalMarksUnits: points(2000000),

    positiveMarksUnits: points(2000000),

    negativeMarksUnits: points(2000000),

    finalScoreUnits: points(
      2000000,
      -2000000
    ),

    percentage: {
      type: Number,
      required: true
    },

    accuracy: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },

    timeTakenSeconds: points(21600)
  },
  {
    _id: false,
    strict: 'throw'
  }
);

// ==========================================
// 8. EXAM ATTEMPT MODEL
// ==========================================

const examAttemptSchema = new Schema(
  {
    examId: {
      type: O,
      ref: 'Exam',
      required: true
    },

    studentId: {
      type: O,
      ref: 'students',
      required: true,
      index: true
    },

    credentialId: {
      type: O,
      ref: 'StudentCredential',
      required: true
    },

    examVersion: {
      type: Number,
      required: true
    },

    startedAt: {
      type: Date,
      required: true
    },

    deadlineAt: {
      type: Date,
      required: true
    },

    submittedAt: Date,

    lastSavedAt: Date,

    revision: {
      type: Number,
      default: 0,
      min: 0
    },

    status: {
      type: String,
      enum: [
        'in_progress',
        'submitted',
        'auto_submitted',
        'invalidated'
      ],
      default: 'in_progress'
    },

    answers: {
      type: [answerSchema],
      default: [],
      validate: {
        validator: values => {
          const ids = values.map(
            value => String(value.questionId)
          );

          return values.length <= 200 &&
            new Set(ids).size === ids.length;
        },
        message: 'Duplicate or excessive answers'
      }
    },

    result: {
      type: resultSchema,
      default: undefined
    }
  },
  schemaOptions
);

// Prevent multiple attempts for one student.
examAttemptSchema.index(
  { examId: 1, studentId: 1 },
  { unique: true }
);

// Find expired attempts.
examAttemptSchema.index({
  status: 1,
  deadlineAt: 1
});

// Support exam-wise merit lists.
examAttemptSchema.index({
  examId: 1,
  status: 1,
  'result.finalScoreUnits': -1,
  'result.correct': -1,
  'result.wrong': 1,
  'result.timeTakenSeconds': 1
});

// ==========================================
// 9. EXPORT MODELS
// ==========================================

export const Exam = mongoose.model(
  'Exam',
  examSchema
);

export const ExamQuestion = mongoose.model(
  'ExamQuestion',
  examQuestionSchema
);

export const ExamCredential = mongoose.model(
  'ExamCredential',
  examCredentialSchema
);

export const ExamSession = mongoose.model(
  'ExamSession',
  examSessionSchema
);

export const ExamAttempt = mongoose.model(
  'ExamAttempt',
  examAttemptSchema
);

export const examModels = [
  Exam,
  ExamQuestion,
  ExamCredential,
  ExamSession,
  ExamAttempt
];
