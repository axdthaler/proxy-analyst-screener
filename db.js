// Simple JSON-file persistence layer.
// All data is stored in ./data/*.json — no native compilation required.

const fs   = require('fs');
const path = require('path');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

// --- Helpers ---

function filePath(name) {
  return path.join(DATA_DIR, `${name}.json`);
}

function load(name) {
  try {
    return JSON.parse(fs.readFileSync(filePath(name), 'utf8'));
  } catch {
    return null;
  }
}

function save(name, data) {
  fs.writeFileSync(filePath(name), JSON.stringify(data, null, 2), 'utf8');
}

// --- Initialise default structures ---

function initFile(name, defaultValue) {
  if (!fs.existsSync(filePath(name))) save(name, defaultValue);
}

initFile('candidates',  []);
initFile('submissions', {});   // { email: { field_id: value } }
initFile('answer_key',  {});   // { field_id: value }

// --- Candidates ---

function addCandidate(email, name) {
  email = email.trim().toLowerCase();
  const candidates = load('candidates');
  const idx = candidates.findIndex(c => c.email === email);
  if (idx !== -1) {
    candidates[idx].active = true;
    if (name) candidates[idx].name = name.trim();
  } else {
    candidates.push({
      email,
      name: name ? name.trim() : null,
      added_at: new Date().toISOString(),
      active: true,
    });
  }
  save('candidates', candidates);
}

function removeCandidate(email) {
  email = email.trim().toLowerCase();
  const candidates = load('candidates');
  const idx = candidates.findIndex(c => c.email === email);
  if (idx !== -1) {
    candidates[idx].active = false;
    save('candidates', candidates);
  }
}

function getCandidate(email) {
  email = email.trim().toLowerCase();
  return (load('candidates') || []).find(c => c.email === email && c.active) || null;
}

function getAllCandidates() {
  const candidates = (load('candidates') || []).filter(c => c.active);
  const submissions = load('submissions') || {};
  return candidates.map(c => {
    const fields = submissions[c.email] || {};
    const fieldValues = Object.values(fields);
    const submittedCount = fieldValues.filter(v => v !== '' && v != null).length;
    const lastEntry = Object.entries(fields).length > 0
      ? (fields._last_saved || null)
      : null;
    return {
      ...c,
      fields_submitted: submittedCount,
      last_submission: lastEntry,
      submitted: fields._submitted === true,
    };
  }).sort((a, b) => new Date(b.added_at) - new Date(a.added_at));
}

// --- Submissions ---

function markSubmitted(email) {
  email = email.trim().toLowerCase();
  const submissions = load('submissions') || {};
  if (!submissions[email]) submissions[email] = {};
  submissions[email]._submitted = true;
  submissions[email]._submitted_at = new Date().toISOString();
  save('submissions', submissions);
}

function upsertSubmission(email, fieldId, value) {
  email = email.trim().toLowerCase();
  const submissions = load('submissions') || {};
  if (!submissions[email]) submissions[email] = {};
  submissions[email][fieldId] = value;
  submissions[email]._last_saved = new Date().toISOString();
  save('submissions', submissions);
}

function getSubmissionsForCandidate(email) {
  email = email.trim().toLowerCase();
  const all = load('submissions') || {};
  const candidateData = { ...(all[email] || {}) };
  delete candidateData._last_saved;
  delete candidateData._submitted;
  delete candidateData._submitted_at;
  return candidateData;
}

function getAllSubmissions() {
  const all = load('submissions') || {};
  const rows = [];
  for (const [email, fields] of Object.entries(all)) {
    for (const [fieldId, value] of Object.entries(fields)) {
      if (fieldId.startsWith('_')) continue;
      rows.push({ candidate_email: email, field_id: fieldId, value });
    }
  }
  return rows;
}

// --- Answer Key ---

function getAnswerKey() {
  return load('answer_key') || {};
}

function setAnswerKey(answers) {
  save('answer_key', answers);
}

function updateCandidateStatus(email, status) {
  // status: 'proceed' | 'pass' | null (clears decision)
  email = email.trim().toLowerCase();
  const candidates = load('candidates');
  const idx = candidates.findIndex(c => c.email === email);
  if (idx !== -1) {
    candidates[idx].status = status || null;
    candidates[idx].status_at = status ? new Date().toISOString() : null;
    save('candidates', candidates);
  }
}

// --- Overrides ---
// Structure: { email: { field_id: 'correct' | 'incorrect' } }

initFile('overrides', {});

function setOverride(email, fieldId, value) {
  email = email.trim().toLowerCase();
  const overrides = load('overrides') || {};
  if (!overrides[email]) overrides[email] = {};
  overrides[email][fieldId] = value; // 'correct' | 'incorrect'
  save('overrides', overrides);
}

function clearOverride(email, fieldId) {
  email = email.trim().toLowerCase();
  const overrides = load('overrides') || {};
  if (overrides[email]) delete overrides[email][fieldId];
  save('overrides', overrides);
}

function getOverridesForCandidate(email) {
  email = email.trim().toLowerCase();
  return (load('overrides') || {})[email] || {};
}

function getAllOverrides() {
  return load('overrides') || {};
}

// --- Comments ---

initFile('comments', []);

function addComment(email, { fieldId, fieldLabel, contextLabel, text }) {
  email = email.trim().toLowerCase();
  const comments = load('comments') || [];
  const comment = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    candidate_email: email,
    field_id: fieldId,
    field_label: fieldLabel,
    context_label: contextLabel,
    text: text.trim(),
    created_at: new Date().toISOString(),
  };
  comments.push(comment);
  save('comments', comments);
  return comment;
}

function getCommentsForCandidate(email) {
  email = email.trim().toLowerCase();
  return (load('comments') || [])
    .filter(c => c.candidate_email === email)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

function deleteComment(email, id) {
  email = email.trim().toLowerCase();
  const comments = (load('comments') || []).filter(c => !(c.id === id && c.candidate_email === email));
  save('comments', comments);
}

function getAllComments() {
  return (load('comments') || []).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

module.exports = {
  addCandidate,
  removeCandidate,
  getCandidate,
  getAllCandidates,
  updateCandidateStatus,
  upsertSubmission,
  markSubmitted,
  getSubmissionsForCandidate,
  getAllSubmissions,
  getAnswerKey,
  setAnswerKey,
  setOverride,
  clearOverride,
  getOverridesForCandidate,
  getAllOverrides,
  addComment,
  getCommentsForCandidate,
  deleteComment,
  getAllComments,
};
