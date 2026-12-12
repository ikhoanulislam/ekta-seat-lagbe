import { createStudentCredentialAdminRouter } from './exam/student-credential-admin-routes.js';

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

import {
  models,
  rules,
  Admin,
  Session,
  Audit,
  objectId
} from './models.js';

import {
  newToken,
  tokenDigest,
  readBearer,
  validPassword,
  sessionValid
} from './security.js';

import {
  createExamAdminRouter
} from './exam/exam-admin-routes.js';

import {
  Exam,
  ExamCredential,
  ExamSession,
  ExamAttempt
} from './exam/exam-models.js';

import {
  StudentCredential,
  StudentSession
} from './exam/student-auth-models.js';

import {
  updateStudent,
  deleteStudent
} from './exam/student-crud-service.js';

// ==========================================
// COMMON HELPERS
// ==========================================

const wrap = fn => (req, res, next) =>
  Promise.resolve(fn(req, res, next))
    .catch(next);

const fail = (status, message) =>
  Object.assign(Error(message), { status });

// ==========================================
// AUTHENTICATION VALIDATION
// ==========================================

const password = z.string()
  .min(1)
  .refine(
    value => Buffer.byteLength(value) <= 72,
    'Password exceeds 72 bytes'
  );

const email = z.string()
  .trim()
  .email()
  .max(254)
  .transform(value => value.toLowerCase());

const loginRule = z.object({
  email,
  password
}).strict();

const changeRule = z.object({

  current: password,

  newPassword: z.string().refine(
    validPassword,
    'Use 12 or more characters, at most 72 UTF-8 bytes'
  )

}).strict();

// ==========================================
// AUDIT LOGGING
// ==========================================

async function audit(
  actor,
  action,
  resource,
  recordId,
  outcome = 'success'
) {

  try {

    await Audit.create({
      actor,
      action,
      resource,
      recordId,
      outcome
    });

  } catch (error) {

    console.error(
      'AUDIT_WRITE_FAILED',
      action,
      error.name
    );

  }

}

// ==========================================
// CREATE EXPRESS APPLICATION
// ==========================================

export async function createApp(config) {

  const app = express();

  app.disable('x-powered-by');

  if (config.trustProxy) {
    app.set('trust proxy', 1);
  }

  // ========================================
  // SECURITY MIDDLEWARE
  // ========================================

  app.use(helmet());

  app.use(cors({

    origin: (origin, callback) =>
      callback(
        null,
        !origin || config.origins.includes(origin)
      ),

    methods: [
      'GET',
      'POST',
      'PUT',
      'DELETE',
      'OPTIONS'
    ],

    allowedHeaders: [
      'Authorization',
      'Content-Type'
    ]

  }));

  // ========================================
  // ORIGIN VALIDATION
  // ========================================

  app.use('/api', (req, res, next) => {

    if (
      req.headers.origin &&
      !config.origins.includes(req.headers.origin)
    ) {

      return next(
        fail(403, 'Origin not allowed')
      );

    }

    next();

  });

  // ========================================
  // JSON BODY PARSER
  // ========================================

  app.use(express.json({
    limit: '128kb'
  }));

  // ========================================
  // GLOBAL API RATE LIMIT
  // ========================================

  app.use('/api', rateLimit({

    windowMs: 60000,

    limit: 600,

    standardHeaders: 'draft-7',

    legacyHeaders: false,

    message: {
      error: 'Too many requests; retry shortly'
    }

  }));

  // ========================================
  // PRIVATE RESPONSE CACHE PROTECTION
  // ========================================

  app.use(

    ['/api/auth', '/api/admin'],

    (req, res, next) => {

      res.set('Cache-Control', 'no-store');

      next();

    }

  );

  const dummyHash = await bcrypt.hash(
    newToken(),
    12
  );

  // ========================================
  // ADMIN AUTHENTICATION MIDDLEWARE
  // ========================================

  const auth = wrap(async (req, res, next) => {

    const token = readBearer(
      req.headers.authorization
    );

    if (!token) {

      throw fail(
        401,
        'Please sign in'
      );

    }

    const session = await Session.findOne({

      digest: tokenDigest(token),

      expiresAt: {
        $gt: new Date()
      }

    }).lean();

    if (!session) {

      throw fail(
        401,
        'Session expired'
      );

    }

    const admin = await Admin
      .findById(session.adminId)
      .lean();

    if (!sessionValid(session, admin)) {

      throw fail(
        401,
        'Session expired'
      );

    }

    req.admin = admin;

    req.session = session;

    next();

  });

  // ========================================
  // HEALTH CHECK
  // ========================================

  app.get('/api/health', (req, res) => {

    const ok =
      mongoose.connection.readyState === 1;

    res.status(ok ? 200 : 503).json({
      ok
    });

  });

  // ========================================
  // ADMIN LOGIN
  // ========================================

  app.post(

    '/api/auth/login',

    rateLimit({

      windowMs: 900000,

      limit: 10,

      standardHeaders: 'draft-7',

      legacyHeaders: false,

      message: {

        error:
          'Too many sign-in attempts; retry in 15 minutes'

      }

    }),

    wrap(async (req, res) => {

      const data = loginRule.parse(req.body);

      const admin = await Admin.findOne({

        email: data.email

      }).select('+passwordHash');

      const matched = await bcrypt.compare(

        data.password,

        admin?.passwordHash || dummyHash

      );

      if (
        !admin ||
        admin.disabled ||
        !matched
      ) {

        await audit(

          admin?._id,

          'login',

          'admin',

          undefined,

          'denied'

        );

        throw fail(
          401,
          'Invalid credentials'
        );

      }

      const token = newToken();

      await Session.create({

        digest: tokenDigest(token),

        adminId: admin._id,

        version: admin.version,

        expiresAt: new Date(
          Date.now() + 3600000
        )

      });

      await audit(

        admin._id,

        'login',

        'admin',

        String(admin._id)

      );

      res.json({

        token,

        expiresIn: 3600

      });

    })

  );

  // ========================================
  // CURRENT ADMIN
  // ========================================

  app.get(

    '/api/auth/me',

    auth,

    (req, res) => {

      res.json({

        email: req.admin.email

      });

    }

  );

  // ========================================
  // ADMIN LOGOUT
  // ========================================

  app.post(

    '/api/auth/logout',

    auth,

    wrap(async (req, res) => {

      await Session.deleteOne({

        _id: req.session._id

      });

      await audit(

        req.admin._id,

        'logout',

        'admin'

      );

      res.json({
        ok: true
      });

    })

  );

  // ========================================
  // CHANGE ADMIN PASSWORD
  // ========================================

  app.post(

    '/api/auth/password',

    auth,

    wrap(async (req, res) => {

      const data = changeRule.parse(
        req.body
      );

      const admin = await Admin
        .findById(req.admin._id)
        .select('+passwordHash');

      if (
        !admin ||
        !await bcrypt.compare(

          data.current,

          admin.passwordHash

        )
      ) {

        throw fail(
          400,
          'Incorrect current password'
        );

      }

      const changed = await Admin.updateOne(

        {

          _id: admin._id,

          version: req.admin.version

        },

        {

          $set: {

            passwordHash: await bcrypt.hash(

              data.newPassword,

              12

            )

          },

          $inc: {
            version: 1
          }

        }

      );

      if (!changed.modifiedCount) {

        throw fail(

          409,

          'Password already changed; sign in again'

        );

      }

      await Session.deleteMany({

        adminId: admin._id,

        version: req.admin.version

      });

      await audit(

        admin._id,

        'password_change',

        'admin'

      );

      res.json({
        ok: true
      });

    })

  );

  // ========================================
  // PUBLIC WEBSITE API
  // ========================================

  app.get(

    '/api/public',

    wrap(async (req, res) => {

      const [
        batches,
        notices,
        resources,
        settings
      ] = await Promise.all([

        models.batches.find({

          status: {
            $in: ['open', 'closed']
          }

        })
          .sort({
            createdAt: 1
          })
          .lean(),

        models.notices.find({

          published: true

        })
          .sort({
            createdAt: -1
          })
          .lean(),

        models.resources.find({

          published: true

        })
          .sort({
            createdAt: 1
          })
          .lean(),

        models.settings.findOne({

          key: 'site'

        }).lean()

      ]);

      res
        .set('Cache-Control', 'no-cache')
        .json({

          batches,

          notices,

          resources,

          settings

        });

    })

  );

  // ========================================
  // PROTECT ALL ADMIN ROUTES
  // ========================================

  app.use('/api/admin', auth);

app.use(
  '/api/admin/student-credentials',
  createStudentCredentialAdminRouter({ wrap, fail, audit })
);


  // ========================================
  // ADMIN EXAM MANAGEMENT
  // ========================================

  app.use(

    '/api/admin/exams',

    createExamAdminRouter({

      wrap,

      fail,

      audit

    })

  );

  // ========================================
  // ADMIN DASHBOARD
  // ========================================

  app.get(

    '/api/admin/dashboard',

    wrap(async (req, res) => {

      const [

        students,

        batches,

        pending,

        totals

      ] = await Promise.all([

        models.students.countDocuments(),

        models.batches.countDocuments({

          status: 'open'

        }),

        models.payments.countDocuments({

          status: 'pending'

        }),

        models.payments.aggregate([

          {

            $match: {

              status: 'verified'

            }

          },

          {

            $group: {

              _id: null,

              total: {

                $sum: '$amount'

              }

            }

          }

        ])

      ]);

      res.json({

        students,

        batches,

        pending,

        revenue: totals[0]?.total || 0

      });

    })

  );

  // ========================================
  // ADMIN AUDIT LOGS
  // ========================================

  app.get(

    '/api/admin/audit',

    wrap(async (req, res) => {

      const limit = z.coerce.number()

        .int()

        .min(1)

        .max(200)

        .default(50)

        .parse(req.query.limit);

      const logs = await Audit.find()

        .sort({

          createdAt: -1

        })

        .limit(limit)

        .lean();

      res.json(logs);

    })

  );

  // ========================================
  // REFERENCE VALIDATION
  // ========================================

  const checkRefs = async (key, data) => {

    // Students and payments must reference
    // an existing batch.

    if (

      ['students', 'payments'].includes(key) &&

      !await models.batches.exists({

        _id: data.batchId

      })

    ) {

      throw fail(

        400,

        'Batch not found'

      );

    }

    // Payments must reference a student
    // belonging to the selected batch.

    if (

      key === 'payments' &&

      !await models.students.exists({

        _id: data.studentId,

        batchId: data.batchId

      })

    ) {

      throw fail(

        400,

        'Student is not assigned to this batch'

      );

    }

  };

  // ========================================
  // UPDATED STUDENT AUTH & EXAM DEPENDENCY
  // HELPER
  //
  // Supports new unified credentials and
  // legacy exam-specific authentication.
  // ========================================

  const hasExamHistory = async studentId => {

    const [

      studentCredential,

      studentSession,

      legacyCredential,

      legacySession,

      attempt

    ] = await Promise.all([

      // New unified student credential

      StudentCredential.exists({

        studentId

      }),

      // New unified student session

      StudentSession.exists({

        studentId

      }),

      // Legacy exam-specific credential

      ExamCredential.exists({

        studentId

      }),

      // Legacy exam-specific session

      ExamSession.exists({

        studentId

      }),

      // Student examination attempts

      ExamAttempt.exists({

        studentId

      })

    ]);

    return Boolean(

      studentCredential ||

      studentSession ||

      legacyCredential ||

      legacySession ||

      attempt

    );

  };

  // ========================================
  // GENERIC ADMIN CRUD
  // ========================================

  for (

    const [key, Model]

    of Object.entries(models)

  ) {

    const base = '/api/admin/' + key;

    // ======================================
    // LIST RECORDS
    // ======================================

    app.get(

      base,

      wrap(async (req, res) => {

        const records = await Model.find()

          .sort({

            createdAt: -1

          })

          .limit(1000)

          .lean();

        res.json(records);

      })

    );

    // ======================================
    // WEBSITE SETTINGS
    // ======================================

    if (key === 'settings') {

      app.put(

        base,

        wrap(async (req, res) => {

          const data = rules.settings.parse(

            req.body

          );

          const result =
            await Model.findOneAndUpdate(

              {

                key: 'site'

              },

              {

                $set: data

              },

              {

                upsert: true,

                new: true,

                runValidators: true

              }

            );

          await audit(

            req.admin._id,

            'update',

            key,

            String(result._id)

          );

          res.json(result);

        })

      );

      continue;

    }

    // ======================================
    // CREATE RECORD
    // ======================================

    app.post(

      base,

      wrap(async (req, res) => {

        const data = rules[key].parse(

          req.body

        );

        await checkRefs(

          key,

          data

        );

        const result = await Model.create(

          data

        );

        await audit(

          req.admin._id,

          'create',

          key,

          String(result._id)

        );

        res.status(201).json(result);

      })

    );

    // ======================================
    // UPDATE RECORD
    // ======================================

    app.put(

      base + '/:id',

      wrap(async (req, res) => {

        const id = objectId.parse(

          req.params.id

        );

        const data = rules[key].parse(

          req.body

        );

        // Transaction-based student update.
        if (key === 'students') {

          const updated = await updateStudent(
            id,
            data
          );

          await audit(
            req.admin._id,
            'update',
            key,
            id
          );

          return res.json(updated);

        }


        await checkRefs(

          key,

          data

        );

        // ==================================
        // STUDENT BATCH TRANSFER GUARD
        // ==================================

        if (key === 'students') {

          const student = await Model

            .findById(id)

            .select('batchId')

            .lean();

          if (!student) {

            throw fail(

              404,

              'Student not found'

            );

          }

          const batchChanged =

            String(student.batchId) !==

            String(data.batchId);

          if (

            batchChanged &&

            await hasExamHistory(id)

          ) {

            throw fail(

              409,

              'Cannot change batch after student credentials, sessions or exam attempts exist'

            );

          }

        }

        // ==================================
        // STUDENT PAYMENT REFERENCE GUARD
        // ==================================

        if (

          key === 'students' &&

          await models.payments.exists({

            studentId: id,

            batchId: {

              $ne: data.batchId

            }

          })

        ) {

          throw fail(

            409,

            'Student has payments in another batch'

          );

        }

        // ==================================
        // VERIFIED PAYMENT PROTECTION
        // ==================================

        if (

          key === 'payments' &&

          await Model.exists({

            _id: id,

            status: 'verified'

          })

        ) {

          throw fail(

            409,

            'Verified payments are locked; use audited correction workflow in a later phase'

          );

        }

        // Prevent concurrent modification
        // of verified payment records.

        const filter =

          key === 'payments'

            ? {

                _id: id,

                status: {

                  $ne: 'verified'

                }

              }

            : {

                _id: id

              };

        const result =

          await Model.findOneAndUpdate(

            filter,

            {

              $set: data

            },

            {

              new: true,

              runValidators: true

            }

          );

        if (!result) {

          throw fail(

            await Model.exists({

              _id: id

            }) ? 409 : 404,

            'Record unavailable or locked'

          );

        }

        await audit(

          req.admin._id,

          'update',

          key,

          id

        );

        res.json(result);

      })

    );

    // ======================================
    // DELETE RECORD
    // ======================================

    app.delete(

      base + '/:id',

      wrap(async (req, res) => {

        const id = objectId.parse(

          req.params.id

        );

        // Transaction-based student deletion.
        if (key === 'students') {

          const result = await deleteStudent(id);

          await audit(
            req.admin._id,
            'delete',
            key,
            id
          );

          return res.json(result);

        }


        // ==================================
        // BATCH EXAM DEPENDENCY GUARD
        // ==================================

        if (

          key === 'batches' &&

          await Exam.exists({

            batchId: id

          })

        ) {

          throw fail(

            409,

            'Batch has linked exams and cannot be deleted'

          );

        }

        // ==================================
        // UPDATED STUDENT AUTH & EXAM
        // DEPENDENCY GUARD
        // ==================================

        if (

          key === 'students' &&

          await hasExamHistory(id)

        ) {

          throw fail(

            409,

            'Student has authentication or exam records and cannot be deleted'

          );

        }

        // ==================================
        // EXISTING BATCH DEPENDENCY GUARD
        // ==================================

        if (

          key === 'batches' &&

          (

            await models.students.exists({

              batchId: id

            }) ||

            await models.payments.exists({

              batchId: id

            })

          )

        ) {

          throw fail(

            409,

            'Batch has linked records'

          );

        }

        // ==================================
        // EXISTING STUDENT PAYMENT GUARD
        // ==================================

        if (

          key === 'students' &&

          await models.payments.exists({

            studentId: id

          })

        ) {

          throw fail(

            409,

            'Student has payment records'

          );

        }

        // ==================================
        // VERIFIED PAYMENT DELETE PROTECTION
        // ==================================

        const filter =

          key === 'payments'

            ? {

                _id: id,

                status: {

                  $ne: 'verified'

                }

              }

            : {

                _id: id

              };

        const deleted =

          await Model.findOneAndDelete(

            filter

          );

        if (!deleted) {

          throw fail(

            await Model.exists({

              _id: id

            }) ? 409 : 404,

            'Record unavailable or locked'

          );

        }

        await audit(

          req.admin._id,

          'delete',

          key,

          id

        );

        res.json({

          ok: true

        });

      })

    );

  }

  // ========================================
  // 404 HANDLER
  // ========================================

  app.use((req, res) => {

    res.status(404).json({

      error: 'Not found'

    });

  });

  // ========================================
  // CENTRAL ERROR HANDLER
  // ========================================

  app.use((err, req, res, next) => {

    const status =

      err instanceof z.ZodError ||

      err.name === 'CastError' ||

      err.name === 'ValidationError'

        ? 400

        : err.code === 11000

        ? 409

        : err.status === 413

        ? 413

        : err.type === 'entity.parse.failed'

        ? 400

        : err.status >= 400 &&
          err.status < 500

        ? err.status

        : 500;

    if (status === 500) {

      console.error(

        'API_ERROR',

        err.name

      );

    }

    const message =

      status === 500

        ? 'Server error'

        : err instanceof z.ZodError

        ? err.issues.map(

            issue =>

              issue.path.join('.') +

              ': ' +

              issue.message

          ).join('; ')

        : err.code === 11000

        ? 'Duplicate record'

        : err.type === 'entity.parse.failed'

        ? 'Invalid JSON'

        : err.message;

    res.status(status).json({

      error: message

    });

  });

  return app;

}
