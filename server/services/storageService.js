import { pool } from '../db/db.js';

// PostgreSQL Database storage layer with fallback support
export const getResumesForUser = async (userId) => {
  try {
    const { rows } = await pool.query('SELECT * FROM resumes WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    return rows.map(r => ({
      id: r.id,
      title: r.title,
      candidateName: r.candidate_name,
      candidateSubTitle: r.candidate_subtitle,
      summary: r.summary,
      skills: typeof r.skills === 'string' ? JSON.parse(r.skills) : r.skills,
      experience: typeof r.experience === 'string' ? JSON.parse(r.experience) : r.experience,
      originalFormat: typeof r.original_format === 'string' ? JSON.parse(r.original_format) : r.original_format,
      createdAt: r.created_at
    }));
  } catch (err) {
    console.error('Error fetching resumes from Postgres:', err.message);
    return [];
  }
};

export const saveResumeForUser = async (userId, resume) => {
  try {
    const resumeId = resume.id || `res_${Date.now()}`;
    const { rows } = await pool.query(`
      INSERT INTO resumes (id, user_id, title, candidate_name, candidate_subtitle, summary, skills, experience, original_format)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        candidate_name = EXCLUDED.candidate_name,
        candidate_subtitle = EXCLUDED.candidate_subtitle,
        summary = EXCLUDED.summary,
        skills = EXCLUDED.skills,
        experience = EXCLUDED.experience,
        original_format = EXCLUDED.original_format,
        updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `, [
      resumeId,
      userId,
      resume.title || 'Untitled Resume',
      resume.candidateName || 'Candidate Name',
      resume.candidateSubTitle || '',
      resume.summary || '',
      JSON.stringify(resume.skills || []),
      JSON.stringify(resume.experience || []),
      JSON.stringify(resume.originalFormat || {})
    ]);

    const r = rows[0];
    return {
      id: r.id,
      title: r.title,
      candidateName: r.candidate_name,
      candidateSubTitle: r.candidate_subtitle,
      summary: r.summary,
      skills: typeof r.skills === 'string' ? JSON.parse(r.skills) : r.skills,
      experience: typeof r.experience === 'string' ? JSON.parse(r.experience) : r.experience,
      originalFormat: typeof r.original_format === 'string' ? JSON.parse(r.original_format) : r.original_format
    };
  } catch (err) {
    console.error('Error saving resume to Postgres:', err.message);
    throw err;
  }
};

export const deleteResumeForUser = async (userId, id) => {
  try {
    await pool.query('DELETE FROM resumes WHERE id = $1 AND user_id = $2', [id, userId]);
    return true;
  } catch (err) {
    console.error('Error deleting resume from Postgres:', err.message);
    throw err;
  }
};

export const getApplicationsForUser = async (userId) => {
  try {
    const { rows } = await pool.query('SELECT * FROM applications WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    return rows.map(a => ({
      id: a.id,
      company: a.company,
      jobTitle: a.job_title,
      status: a.status,
      matchScore: a.match_score,
      resumeVersionId: a.resume_version_id,
      jobUrl: a.job_url,
      notes: a.notes,
      appliedDate: a.applied_date,
      createdAt: a.created_at
    }));
  } catch (err) {
    console.error('Error fetching applications from Postgres:', err.message);
    return [];
  }
};

export const saveApplicationForUser = async (userId, app) => {
  try {
    const appId = app.id || `app_${Date.now()}`;
    const { rows } = await pool.query(`
      INSERT INTO applications (id, user_id, company, job_title, status, match_score, resume_version_id, job_url, notes, applied_date)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      ON CONFLICT (id) DO UPDATE SET
        company = EXCLUDED.company,
        job_title = EXCLUDED.job_title,
        status = EXCLUDED.status,
        match_score = EXCLUDED.match_score,
        resume_version_id = EXCLUDED.resume_version_id,
        job_url = EXCLUDED.job_url,
        notes = EXCLUDED.notes,
        applied_date = EXCLUDED.applied_date,
        updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `, [
      appId,
      userId,
      app.company || 'Target Company',
      app.jobTitle || 'Software Engineer',
      app.status || 'Applied',
      app.matchScore || 0,
      app.resumeVersionId || '',
      app.jobUrl || '',
      app.notes || '',
      app.appliedDate || new Date().toISOString().split('T')[0]
    ]);

    const a = rows[0];
    return {
      id: a.id,
      company: a.company,
      jobTitle: a.job_title,
      status: a.status,
      matchScore: a.match_score,
      resumeVersionId: a.resume_version_id,
      jobUrl: a.job_url,
      notes: a.notes,
      appliedDate: a.applied_date
    };
  } catch (err) {
    console.error('Error saving application to Postgres:', err.message);
    throw err;
  }
};

export const deleteApplicationForUser = async (userId, id) => {
  try {
    await pool.query('DELETE FROM applications WHERE id = $1 AND user_id = $2', [id, userId]);
    return true;
  } catch (err) {
    console.error('Error deleting application from Postgres:', err.message);
    throw err;
  }
};
