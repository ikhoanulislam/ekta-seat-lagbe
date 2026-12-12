
import express from 'express';
import mongoose from 'mongoose';

import {
  Admin,
  Session,
  Audit,
  models
} from './models.js';

import { readConfig } from './security.js';
import { createApp } from './create-app.js';

// ==========================================
// EXAM MODELS
// ==========================================

import {
  examModels
} from './exam/exam-models.js';

// ==========================================
// UNIFIED STUDENT AUTHENTICATION MODELS
// ==========================================

import {
  studentAuthModels
} from './exam/student-auth-models.js';

// ==========================================
// SERVER CONFIGURATION
// ==========================================

const config = readConfig();

mongoose.set('bufferCommands', false);

// ==========================================
// MONGODB CONNECTION
// ==========================================

await mongoose.connect(config.uri, {
  serverSelectionTimeoutMS: 10000,
  maxPoolSize: 10
});

console.log('MongoDB connected successfully');

// ==========================================
// INITIALIZE ALL DATABASE MODELS
// ==========================================

await Promise.all(
  [
    Admin,
    Session,
    Audit,
    ...Object.values(models),
    ...examModels,
    ...studentAuthModels
  ].map(m => m.init())
);

console.log('All database models initialized');

// ==========================================
// EXAM MODEL REPORT
// ==========================================

console.log(
  'Exam models:',
  examModels.map(m => m.modelName)
);

// ==========================================
// STUDENT AUTHENTICATION MODEL REPORT
// ==========================================

console.log(
  'Student authentication models:',
  studentAuthModels.map(m => m.modelName)
);

// ==========================================
// CREATE EXPRESS APPLICATION
// ==========================================

const app = await createApp(config);

// ==========================================
// START SERVER
// ==========================================

const server = app.listen(
  config.port,
  () => {
    console.log(
      'ESL API listening on ' + config.port
    );
  }
);

// ==========================================
// GRACEFUL SHUTDOWN
// ==========================================

let stopping = false;

for (const signal of ['SIGINT', 'SIGTERM']) {

  process.on(signal, () => {

    if (stopping) return;

    stopping = true;

    const timeout = setTimeout(
      () => process.exit(1),
      10000
    );

    timeout.unref();

    server.close(async () => {

      await mongoose.disconnect();

      clearTimeout(timeout);

      process.exit(0);

    });

  });

}
