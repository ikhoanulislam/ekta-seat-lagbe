
import mongoose from 'mongoose';
import { z } from 'zod';

// ==========================================
// 1. SHARED VALIDATION RULES
// ==========================================

export const objectId = z.string()
  .regex(/^[a-f\d]{24}$/i);

const s = z.string()
  .trim()
  .min(1)
  .max(300);

const long = z.string()
  .trim()
  .min(1)
  .max(5000);

const money = z.number()
  .int()
  .min(0)
  .max(10000000);

const url = z.string()
  .max(2000)

  .refine(
    value =>
      /^https:\/\//i.test(value) &&
      URL.canParse(value),

    'HTTPS URL required'
  )

  .refine(
    value => {

      if (!URL.canParse(value)) {
        return false;
      }

      const parsed = new URL(value);

      const telegramHosts = [
        't.me',
        'telegram.me',
        'www.t.me',
        'www.telegram.me'
      ];

      return !(

        telegramHosts.includes(
          parsed.hostname.toLowerCase()
        ) &&

        /^\/(?:\+|joinchat(?:\/|$)|c(?:\/|$))/i
          .test(parsed.pathname)

      );

    },

    'Private Telegram links are not permitted'
  );

const asset = z.union([

  url,

  z.string().regex(
    /^\/images\/[a-zA-Z0-9._-]+$/
  )

]);

const optionalUrl = z.union([
  url,
  z.literal('')
]);

const id = z.string()
  .regex(/^[a-f\d]{24}$/i);

// ==========================================
// 2. PUBLIC INPUT VALIDATION
// ==========================================

export const rules = {

  // ========================================
  // BATCH VALIDATION
  // ========================================

  batches: z.object({

    name: s,

    regularPrice: money,

    offerPrice: money,

    status: z.enum([
      'open',
      'closed',
      'draft'
    ]),

    image: asset,

    features: z.array(s)
      .min(1)
      .max(30),

    examCount: s,

    chapterCount: s,

    support: s,

    bonus: s

  })
    .strict()
    .refine(

      value =>
        value.offerPrice <= value.regularPrice,

      'Offer cannot exceed regular price'

    ),

  // ========================================
  // STUDENT VALIDATION
  //
  // dependencyVersion is intentionally
  // excluded from client-controlled fields.
  // ========================================

  students: z.object({

    name: s,

    phone: z.string()
      .regex(/^\+?\d{10,15}$/),

    telegram: z.string()
      .max(100),

    batchId: id,

    status: z.enum([
      'pending',
      'enrolled',
      'cancelled'
    ])

  }).strict(),

  // ========================================
  // PAYMENT VALIDATION
  // ========================================

  payments: z.object({

    studentId: id,

    batchId: id,

    method: z.enum([
      'bKash',
      'Nagad'
    ]),

    transactionId: z.string()
      .trim()
      .min(3)
      .max(100)
      .regex(/^[A-Za-z0-9-]+$/)
      .transform(
        value => value.toUpperCase()
      ),

    amount: money,

    status: z.enum([
      'pending',
      'verified',
      'rejected'
    ])

  }).strict(),

  // ========================================
  // NOTICE VALIDATION
  // ========================================

  notices: z.object({

    title: s,

    body: long,

    published: z.boolean()

  }).strict(),

  // ========================================
  // RESOURCE VALIDATION
  // ========================================

  resources: z.object({

    title: s,

    kind: z.enum([
      'routine',
      'demo',
      'portal',
      'results',
      'pdf',
      'other'
    ]),

    url,

    published: z.boolean()

  }).strict(),

  // ========================================
  // MEDIA VALIDATION
  // ========================================

  media: z.object({

    title: s,

    url: asset

  }).strict(),

  // ========================================
  // WEBSITE SETTINGS VALIDATION
  // ========================================

  settings: z.object({

    heroTitle: s,

    heroDescription: long,

    heroImage: asset,

    logo: asset,

    communityImage: asset,

    facebook: url,

    youtube: url,

    telegram: url,

    whatsapp: z.string()
      .regex(/^\d{10,15}$/),

    email: z.string()
      .email(),

    faq: z.array(

      z.object({

        question: s,

        answer: long

      })

    ).max(30)

  }).strict()

};

// ==========================================
// 3. DATABASE FIELD DEFINITIONS
// ==========================================

const O = mongoose.Schema.Types.ObjectId;

const fields = {

  // ========================================
  // BATCH MODEL
  // ========================================

  batches: {

    name: String,

    regularPrice: Number,

    offerPrice: Number,

    status: String,

    image: String,

    features: [String],

    examCount: String,

    chapterCount: String,

    support: String,

    bonus: String

  },

  // ========================================
  // STUDENT MODEL
  // ========================================

  students: {

    name: String,

    phone: String,

    telegram: String,

    batchId: O,

    status: String,

    // ======================================
    // INTERNAL CONCURRENCY VERSION
    //
    // Used by coordinated transactions.
    // Never accepted from client requests.
    // ======================================

    dependencyVersion: {

      type: Number,

      default: 0,

      min: 0,

      select: false,

      validate: {

        validator: Number.isSafeInteger,

        message: 'Invalid dependency version'

      }

    }

  },

  // ========================================
  // PAYMENT MODEL
  // ========================================

  payments: {

    studentId: O,

    batchId: O,

    method: String,

    transactionId: String,

    amount: Number,

    status: String

  },

  // ========================================
  // NOTICE MODEL
  // ========================================

  notices: {

    title: String,

    body: String,

    published: Boolean

  },

  // ========================================
  // RESOURCE MODEL
  // ========================================

  resources: {

    title: String,

    kind: String,

    url: String,

    published: Boolean

  },

  // ========================================
  // MEDIA MODEL
  // ========================================

  media: {

    title: String,

    url: String

  },

  // ========================================
  // SETTINGS MODEL
  // ========================================

  settings: {

    heroTitle: String,

    heroDescription: String,

    heroImage: String,

    logo: String,

    communityImage: String,

    facebook: String,

    youtube: String,

    telegram: String,

    whatsapp: String,

    email: String,

    faq: [

      {

        _id: false,

        question: String,

        answer: String

      }

    ],

    key: {

      type: String,

      unique: true,

      default: 'site'

    }

  }

};

// ==========================================
// 4. GENERIC DATABASE MODEL REGISTRATION
// ==========================================

export const models = Object.fromEntries(

  Object.entries(fields).map(

    ([key, shape]) => {

      const schema = new mongoose.Schema(

        shape,

        {

          timestamps: true,

          strict: 'throw'

        }

      );

      // ====================================
      // STUDENT INDEXES
      // ====================================

      if (key === 'students') {

        schema.index({

          batchId: 1,

          status: 1

        });

        // Prevent the internal field from
        // appearing in normal document output.

        const hideDependencyVersion =
          (_document, returnedObject) => {

            delete returnedObject.dependencyVersion;

            return returnedObject;

          };

        schema.set('toJSON', {

          transform: hideDependencyVersion

        });

        schema.set('toObject', {

          transform: hideDependencyVersion

        });

      }

      // ====================================
      // PAYMENT INDEXES
      // ====================================

      if (key === 'payments') {

        schema.index({

          studentId: 1,

          batchId: 1

        });

        schema.index(

          {

            method: 1,

            transactionId: 1

          },

          {

            unique: true

          }

        );

      }

      return [

        key,

        mongoose.model(key, schema)

      ];

    }

  )

);

// ==========================================
// 5. ADMIN MODEL
// ==========================================

export const Admin = mongoose.model(

  'Admin',

  new mongoose.Schema(

    {

      email: {

        type: String,

        unique: true,

        required: true

      },

      passwordHash: {

        type: String,

        required: true,

        select: false

      },

      version: {

        type: Number,

        default: 0

      },

      disabled: {

        type: Boolean,

        default: false

      }

    },

    {

      timestamps: true

    }

  )

);

// ==========================================
// 6. ADMIN SESSION MODEL
//
// Compatible with previous bcrypt-based
// admin records.
// ==========================================

export const Session = mongoose.model(

  'AdminSession',

  new mongoose.Schema(

    {

      digest: {

        type: String,

        required: true,

        unique: true,

        select: false

      },

      adminId: {

        type: O,

        required: true,

        index: true,

        ref: 'Admin'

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

    {

      timestamps: true,

      strict: 'throw'

    }

  )

);

// ==========================================
// 7. AUDIT LOG MODEL
// ==========================================

export const Audit = mongoose.model(

  'AuditLog',

  new mongoose.Schema(

    {

      actor: {

        type: O,

        ref: 'Admin',

        index: true

      },

      action: {

        type: String,

        required: true,

        maxlength: 120

      },

      resource: {

        type: String,

        maxlength: 80

      },

      recordId: {

        type: String,

        maxlength: 80

      },

      outcome: {

        type: String,

        enum: [

          'success',

          'denied'

        ],

        required: true

      }

    },

    {

      timestamps: true,

      strict: 'throw'

    }

  )

);
