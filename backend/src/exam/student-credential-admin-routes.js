import express from 'express';
import { z } from 'zod';
import { objectId } from '../models.js';

import {
  StudentCredential
} from './student-auth-models.js';

import {
  issueStudentCredential,
  serializeStudentCredential
} from './student-credential-service.js';

export const issueStudentCredentialRule =
  z.object({
    studentId: objectId
  }).strict();

export const credentialListRule =
  z.object({
    studentId: objectId.optional(),
    page: z.coerce.number().int().min(1).max(10000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(50)
  }).strict();

const fields =
  '_id studentId loginId active issuedBy pinChangedAt revokedAt createdAt updatedAt';

export function createStudentCredentialAdminRouter({
  wrap,
  fail,
  audit
}) {

  const router = express.Router();

  router.use((req, res, next) => {

    res.setHeader('Cache-Control', 'no-store, private');

    if (!req.admin?._id) {
      return next(
        fail(401, 'Administrator authentication required')
      );
    }

    next();

  });

  router.post('/', wrap(async (req, res) => {

    const { studentId } =
      issueStudentCredentialRule.parse(req.body);

    const result = await issueStudentCredential(
      studentId,
      req.admin._id
    );

    await audit(
      req.admin._id,
      'issue',
      'student-credentials',
      result.credential._id
    );

    res.status(201).json({
      ok: true,
      credential: result.credential,
      pin: result.pin
    });

  }));

  router.get('/', wrap(async (req, res) => {

    const query = credentialListRule.parse(req.query);

    const filter = query.studentId
      ? { studentId: query.studentId }
      : {};

    const [records, total] = await Promise.all([
      StudentCredential.find(filter)
        .select(fields)
        .sort({ createdAt: -1, _id: -1 })
        .skip((query.page - 1) * query.limit)
        .limit(query.limit)
        .lean(),

      StudentCredential.countDocuments(filter)
    ]);

    res.json({
      credentials: records.map(serializeStudentCredential),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit)
      }
    });

  }));

  router.get('/:id', wrap(async (req, res) => {

    const id = objectId.parse(req.params.id);

    const record = await StudentCredential
      .findById(id)
      .select(fields)
      .lean();

    if (!record) {
      throw fail(404, 'Student credential not found');
    }

    res.json(serializeStudentCredential(record));

  }));

  return router;

}