import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { parseResume, parseJobDescription } from './services/parserService.js';
import { analyzeMatch } from './services/matchingService.js';
import { generateCopilotAssets, aiRewriteSingleBullet } from './services/aiService.js';
import { getResumes, saveResume, deleteResume, getApplications, saveApplication, deleteApplication } from './services/storageService.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5001;
const HOST = process.env.HOST || '0.0.0.0';

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Resumes endpoints
app.get('/api/resumes', (req, res) => {
  res.json(getResumes());
});

app.post('/api/resumes', (req, res) => {
  const saved = saveResume(req.body);
  res.json(saved);
});

app.delete('/api/resumes/:id', (req, res) => {
  deleteResume(req.params.id);
  res.json({ success: true });
});

// Applications tracking endpoints
app.get('/api/applications', (req, res) => {
  res.json(getApplications());
});

app.post('/api/applications', (req, res) => {
  const saved = saveApplication(req.body);
  res.json(saved);
});

app.delete('/api/applications/:id', (req, res) => {
  deleteApplication(req.params.id);
  res.json({ success: true });
});

// Copilot Pipeline Endpoints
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



