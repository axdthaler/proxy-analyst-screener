require('dotenv').config();

const express = require('express');
const session = require('express-session');
const path = require('path');
const fs = require('fs');

const db = require('./db');
const { SECTIONS, VALID_FIELD_IDS, FIELD_LOOKUP } = require('./fields');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const SESSION_SECRET = process.env.SESSION_SECRET || 'dev-secret-change-in-production';

// --- Middleware ---

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Sessions use in-memory store — candidates simply re-enter their email after a server restart.
app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 8 * 60 * 60 * 1000 }, // 8 hours
}));

// --- Auth middleware ---

function requireCandidate(req, res, next) {
  if (req.session.candidateEmail) return next();
  res.status(401).json({ error: 'Not authenticated' });
}

function requireAdmin(req, res, next) {
  if (req.session.isAdmin) return next();
  res.status(401).json({ error: 'Admin access required' });
}

// --- Scoring ---

function normalizeValue(val) {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/^\$/, '')
    .replace(/,/g, '')
    .replace(/%$/, '')
    .trim()
    .toLowerCase();
}

function scoreSubmission(candidateAnswers, answerKey, overrides = {}) {
  let correct = 0;
  let total = 0;
  const details = [];

  // Iterate ALL known fields so the detail view covers every attribute
  for (const [fieldId, info] of Object.entries(FIELD_LOOKUP)) {
    const answerKeyValue = answerKey[fieldId];
    const candidateValue = candidateAnswers[fieldId] ?? '';
    const hasAnswerKey = answerKeyValue !== undefined && answerKeyValue !== null && answerKeyValue !== '';

    let isCorrect = null;
    let overridden = false;

    if (hasAnswerKey) {
      total++;
      const naturalCorrect = normalizeValue(candidateValue) === normalizeValue(answerKeyValue);
      isCorrect = naturalCorrect;
      if (overrides[fieldId] === 'correct')        { isCorrect = true;  overridden = true; }
      else if (overrides[fieldId] === 'incorrect') { isCorrect = false; overridden = true; }
      if (isCorrect) correct++;
    }

    details.push({
      field_id: fieldId,
      label: info.label,
      category: info.sectionLabel,
      candidate_value: candidateValue,
      correct_value: hasAnswerKey ? answerKeyValue : null,
      is_correct: isCorrect,
      overridden,
      has_answer_key: hasAnswerKey,
    });
  }

  return { correct, total, score: total > 0 ? Math.round((correct / total) * 100) : null, details };
}

// --- Candidate routes ---

// Get fields definition (for building the form)
app.get('/api/fields', (req, res) => {
  res.json(SECTIONS);
});

// Candidate login
app.post('/api/auth/login', (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  if (!email) return res.status(400).json({ error: 'Email is required' });

  const candidate = db.getCandidate(email);
  if (!candidate) return res.status(403).json({ error: 'This email is not on the approved list. Please contact the administrator.' });

  req.session.candidateEmail = email;
  res.json({ ok: true, email });
});

// Candidate logout
app.post('/api/auth/logout', (req, res) => {
  req.session.destroy();
  res.json({ ok: true });
});

// Check session
app.get('/api/auth/me', (req, res) => {
  if (req.session.candidateEmail) {
    return res.json({ role: 'candidate', email: req.session.candidateEmail });
  }
  if (req.session.isAdmin) {
    return res.json({ role: 'admin' });
  }
  res.json({ role: null });
});

// Get candidate's saved answers
app.get('/api/submission', requireCandidate, (req, res) => {
  const answers = db.getSubmissionsForCandidate(req.session.candidateEmail);
  res.json(answers);
});

// Save candidate answers (auto-save + final submit both use this)
app.post('/api/submission', requireCandidate, (req, res) => {
  const { answers } = req.body;
  if (!answers || typeof answers !== 'object') {
    return res.status(400).json({ error: 'Invalid payload' });
  }

  const email = req.session.candidateEmail;
  for (const [fieldId, value] of Object.entries(answers)) {
    // Only accept known field IDs to prevent injection
    if (VALID_FIELD_IDS.has(fieldId)) {
      db.upsertSubmission(email, fieldId, String(value));
    }
  }

  res.json({ ok: true });
});

// Mark submission as officially submitted
app.post('/api/submission/submit', requireCandidate, (req, res) => {
  db.markSubmitted(req.session.candidateEmail);
  res.json({ ok: true });
});

// --- Admin routes ---

// Admin login
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    req.session.isAdmin = true;
    return res.json({ ok: true });
  }
  res.status(401).json({ error: 'Incorrect password' });
});

// Admin logout
app.post('/api/admin/logout', (req, res) => {
  req.session.destroy();
  res.json({ ok: true });
});

// List candidates
app.get('/api/admin/candidates', requireAdmin, (req, res) => {
  res.json(db.getAllCandidates());
});

// Add candidate
app.post('/api/admin/candidates', requireAdmin, (req, res) => {
  const { email, name } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });
  db.addCandidate(email, name);
  res.json({ ok: true });
});

// Remove candidate
app.delete('/api/admin/candidates/:email', requireAdmin, (req, res) => {
  db.removeCandidate(decodeURIComponent(req.params.email));
  res.json({ ok: true });
});

// Set candidate status: 'proceed' | 'pass' | null (clears decision)
app.patch('/api/admin/candidates/:email/status', requireAdmin, (req, res) => {
  const email = decodeURIComponent(req.params.email);
  const { status } = req.body;
  if (status !== 'proceed' && status !== 'pass' && status !== null) {
    return res.status(400).json({ error: 'status must be proceed, pass, or null' });
  }
  db.updateCandidateStatus(email, status);
  res.json({ ok: true });
});

// Get answer key
app.get('/api/admin/answer-key', requireAdmin, (req, res) => {
  res.json(db.getAnswerKey());
});

// Save answer key
app.post('/api/admin/answer-key', requireAdmin, (req, res) => {
  const { answers } = req.body;
  if (!answers || typeof answers !== 'object') {
    return res.status(400).json({ error: 'Invalid payload' });
  }
  db.setAnswerKey(answers);
  res.json({ ok: true });
});

// Get results dashboard
app.get('/api/admin/results', requireAdmin, (req, res) => {
  const candidates = db.getAllCandidates();
  const answerKey = db.getAnswerKey();
  const allSubmissions = db.getAllSubmissions();
  const allOverrides = db.getAllOverrides();

  // Group submissions by candidate
  const byCandidate = {};
  for (const row of allSubmissions) {
    if (!byCandidate[row.candidate_email]) byCandidate[row.candidate_email] = {};
    byCandidate[row.candidate_email][row.field_id] = row.value;
  }

  const results = candidates.map(c => {
    const answers = byCandidate[c.email] || {};
    const scored = scoreSubmission(answers, answerKey, allOverrides[c.email] || {});
    return {
      email: c.email,
      name: c.name,
      added_at: c.added_at,
      last_submission: c.last_submission,
      fields_submitted: c.fields_submitted,
      submitted: c.submitted,
      ...scored,
    };
  });

  // Sort by score descending (nulls last)
  results.sort((a, b) => {
    if (a.score === null && b.score === null) return 0;
    if (a.score === null) return 1;
    if (b.score === null) return -1;
    return b.score - a.score;
  });

  res.json({ results, sections: SECTIONS, answerKey });
});

// Detailed result for one candidate
app.get('/api/admin/results/:email', requireAdmin, (req, res) => {
  const email = decodeURIComponent(req.params.email).toLowerCase();
  const answers = db.getSubmissionsForCandidate(email);
  const answerKey = db.getAnswerKey();
  const overrides = db.getOverridesForCandidate(email);
  const scored = scoreSubmission(answers, answerKey, overrides);
  const candidate = db.getCandidate(email);
  res.json({ candidate, ...scored });
});

// Set or clear a score override for one field
app.post('/api/admin/results/:email/override', requireAdmin, (req, res) => {
  const email = decodeURIComponent(req.params.email).toLowerCase();
  const { field_id, value } = req.body; // value: 'correct' | 'incorrect' | 'clear'
  if (!field_id) return res.status(400).json({ error: 'field_id required' });
  if (value === 'clear') {
    db.clearOverride(email, field_id);
  } else if (value === 'correct' || value === 'incorrect') {
    db.setOverride(email, field_id, value);
  } else {
    return res.status(400).json({ error: 'value must be correct, incorrect, or clear' });
  }
  // Return the updated scored result
  const answers = db.getSubmissionsForCandidate(email);
  const answerKey = db.getAnswerKey();
  const overrides = db.getOverridesForCandidate(email);
  const scored = scoreSubmission(answers, answerKey, overrides);
  const candidate = db.getCandidate(email);
  res.json({ candidate, ...scored });
});

// Admin: read a candidate's sheet (answers + comments) without impersonating them
app.get('/api/admin/candidate-sheet/:email', requireAdmin, (req, res) => {
  const email = decodeURIComponent(req.params.email).toLowerCase();
  const answers  = db.getSubmissionsForCandidate(email);
  const comments = db.getCommentsForCandidate(email);
  res.json({ answers, comments });
});

// --- Comments (candidate) ---

app.get('/api/comments', requireCandidate, (req, res) => {
  res.json(db.getCommentsForCandidate(req.session.candidateEmail));
});

app.post('/api/comments', requireCandidate, (req, res) => {
  const { fieldId, fieldLabel, contextLabel, text } = req.body;
  if (!fieldId || !text || !String(text).trim()) {
    return res.status(400).json({ error: 'fieldId and text are required' });
  }
  if (!VALID_FIELD_IDS.has(fieldId)) {
    return res.status(400).json({ error: 'Invalid field' });
  }
  const comment = db.addComment(req.session.candidateEmail, {
    fieldId, fieldLabel, contextLabel, text: String(text).trim(),
  });
  res.json(comment);
});

app.delete('/api/comments/:id', requireCandidate, (req, res) => {
  db.deleteComment(req.session.candidateEmail, req.params.id);
  res.json({ ok: true });
});

// --- SPA fallback (serve index for unknown routes) ---
app.get('/form', (req, res) => res.sendFile(path.join(__dirname, 'public', 'form.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));

app.listen(PORT, () => {
  console.log(`Proxy Review Tool running at http://localhost:${PORT}`);
  console.log(`Admin password: ${ADMIN_PASSWORD}`);
});
