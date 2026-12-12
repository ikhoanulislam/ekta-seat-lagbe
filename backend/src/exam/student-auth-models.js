
import mongoose from 'mongoose';

const { Schema } = mongoose;

const ObjectId = Schema.Types.ObjectId;

// ==========================================
// SHARED SCHEMA OPTIONS
// ==========================================

const schemaOptions = {
  timestamps: true,
  strict: 'throw'
};

// ==========================================
// STUDENT CREDENTIAL MODEL
//
// One student = One permanent credential
// ==========================================

const studentCredentialSchema = new Schema(
  {

    studentId: {

      type: ObjectId,

      ref: 'students',

      required: true,

      unique: true,

      immutable: true

    },

    loginId: {

      type: String,

      required: true,

      unique: true,

      immutable: true,

      trim: true,

      uppercase: true,

      minlength: 8,

      maxlength: 64,

      match: /^[A-Z0-9-]+$/

    },

    pinHash: {

      type: String,

      required: true,

      select: false,

      minlength: 60,

      maxlength: 60,

      match: /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/

    },

    active: {

      type: Boolean,

      default: true,

      required: true

    },

    version: {

      type: Number,

      default: 0,

      min: 0,

      required: true,

      validate: {
        validator: Number.isSafeInteger,
        message: 'Invalid credential version'
      }

    },

    issuedBy: {

      type: ObjectId,

      ref: 'Admin',

      required: true

    },

    pinChangedAt: {

      type: Date,

      default: Date.now,

      required: true

    },

    revokedAt: {

      type: Date,

      default: null

    }

  },

  schemaOptions
);

// ==========================================
// STUDENT SESSION MODEL
//
// Session is student-specific,
// not exam-specific.
// ==========================================

const studentSessionSchema = new Schema(
  {

    digest: {

      type: String,

      required: true,

      unique: true,

      immutable: true,

      select: false,

      match: /^[a-f0-9]{64}$/

    },

    credentialId: {

      type: ObjectId,

      ref: 'StudentCredential',

      required: true,

      index: true,

      immutable: true

    },

    studentId: {

      type: ObjectId,

      ref: 'students',

      required: true,

      index: true,

      immutable: true

    },

    version: {

      type: Number,

      required: true,

      min: 0,

      immutable: true,

      validate: {
        validator: Number.isSafeInteger,
        message: 'Invalid session version'
      }

    },

    expiresAt: {

      type: Date,

      required: true,

      immutable: true

    }

  },

  schemaOptions
);

// ==========================================
// TTL INDEX
//
// Expired sessions are eventually
// removed by MongoDB.
// ==========================================

studentSessionSchema.index(
  {
    expiresAt: 1
  },
  {
    expireAfterSeconds: 0
  }
);

// ==========================================
// MODEL EXPORTS
// ==========================================

export const StudentCredential =
  mongoose.models.StudentCredential ||

  mongoose.model(
    'StudentCredential',
    studentCredentialSchema,
    'studentcredentials'
  );

export const StudentSession =
  mongoose.models.StudentSession ||

  mongoose.model(
    'StudentSession',
    studentSessionSchema,
    'studentsessions'
  );

// ==========================================
// MODEL INITIALIZATION LIST
// ==========================================

export const studentAuthModels = [

  StudentCredential,

  StudentSession

];
