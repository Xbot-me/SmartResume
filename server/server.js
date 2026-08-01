import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDb } from './db/db.js';
import { requireAuth, optionalAuth } from './middleware/auth.js';
import { registerUser, loginUser, getUserById } from './services/authService.js';
import { parseResume, parseJobDescription } from './services/parserService.js';
import { analyzeMatch } from './services/matchingService.js';
import { generateCopilotAssets, aiRewriteSingleBullet } from './services/aiService.js';
import {
  getResumesForUser,
  saveResumeForUser,
  deleteResumeForUser,
  getApplicationsForUser,
  saveApplicationForUser,
  deleteApplicationForUser
} from './services/storageService.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5001;
const HOST = process.env.HOST || '0.0.0.0';

// Initialize PostgreSQL Database schema & seed default data
initDb();

app.use(cors({
  origin: true,
  credentials: true
}));
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));

// ----------------------------------------------------
// AUTHENTICATION ENDPOINTS (PostgreSQL + JWT + Cookies)
// ----------------------------------------------------

app.post('/api/auth/register', async (req, res, next) => {
  try {
    const { email, password, fullName } = req.body || {};
    const { user, token } = await registerUser({ email, password, fullName });
    
    // Set HTTP-only cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });

    res.json({ user, token });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const { user, token } = await loginUser({ email, password });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 30 * 24 * 60 * 60 * 1000
    });

    res.json({ user, token });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ success: true, message: 'Logged out successfully.' });
});

app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const user = await getUserById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// USER-SCOPED RESUMES ENDPOINTS (PostgreSQL)
// ----------------------------------------------------

app.get('/api/resumes', requireAuth, async (req, res, next) => {
  try {
    const resumes = await getResumesForUser(req.user.id);
    res.json(resumes);
  } catch (err) {
    next(err);
  }
});

app.post('/api/resumes', requireAuth, async (req, res, next) => {
  try {
    const saved = await saveResumeForUser(req.user.id, req.body);
    res.json(saved);
  } catch (err) {
    next(err);
  }
});

app.delete('/api/resumes/:id', requireAuth, async (req, res, next) => {
  try {
    await deleteResumeForUser(req.user.id, req.params.id);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ----------------------------------------------------
// USER-SCOPED APPLICATIONS ENDPOINTS (PostgreSQL)
// ----------------------------------------------------

app.get('/api/applications', requireAuth, async (req, res, next) => {
  try {
    const applications = await getApplicationsForUser(req.user.id);
    res.json(applications);
  } catch (err) {
    next(err);
  }
});

app.post('/api/applications', requireAuth, async (req, res, next) => {
  try {
    const saved = await saveApplicationForUser(req.user.id, req.body);
    res.json(saved);
  } catch (err) {
    next(err);
  }
});

app.delete('/api/applications/:id', requireAuth, async (req, res, next) => {
  try {
    await deleteApplicationForUser(req.user.id, req.params.id);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ----------------------------------------------------
// COPILOT PIPELINE ENDPOINTS
// ----------------------------------------------------

app.post('/api/copilot/parse', (req, res, next) => {
  try {
    const { resumeText = '', jobText = '', companyName = 'Target Company', jobTitle = 'Software Engineer' } = req.body || {};
    const parsedResume = parseResume(resumeText);
    const parsedJob = parseJobDescription(jobText, companyName, jobTitle);
    res.json({ parsedResume, parsedJob });
  } catch (err) {
    next(err);
  }
});

app.post('/api/copilot/match', (req, res, next) => {
  try {
    const { resume = '', job = '' } = req.body || {};
    const parsedResume = typeof resume === 'string' ? parseResume(resume) : resume;
    const parsedJob = typeof job === 'string' ? parseJobDescription(job) : job;
    const matchResult = analyzeMatch(parsedResume, parsedJob);
    res.json(matchResult);
  } catch (err) {
    next(err);
  }
});

app.post('/api/copilot/generate', async (req, res, next) => {
  try {
    const { resume, job, matchResult, apiKey, apiProvider } = req.body || {};
    const assets = await generateCopilotAssets({ resume, job, matchResult, apiKey, apiProvider });
    res.json(assets);
  } catch (err) {
    next(err);
  }
});

app.post('/api/copilot/rewrite-bullet', (req, res, next) => {
  try {
    const { originalText = '', targetKeyword = '' } = req.body || {};
    const rewritten = aiRewriteSingleBullet(originalText, targetKeyword);
    res.json({ rewritten });
  } catch (err) {
    next(err);
  }
});

// Serve static frontend bundle in production
const clientDist = path.join(__dirname, '../client/dist');
app.use(express.static(clientDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(clientDist, 'index.html'));
});

// Central Error Handler
app.use((err, req, res, next) => {
  console.error('Server error handler caught:', err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

app.listen(PORT, HOST, () => {
  console.log(`AI Job Application Copilot Server running on http://${HOST}:${PORT}`);
});
