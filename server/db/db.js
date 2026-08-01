import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

const connectionString = process.env.DATABASE_URL || `postgres://${process.env.POSTGRES_USER || 'postgres'}:${process.env.POSTGRES_PASSWORD || 'postgres'}@${process.env.POSTGRES_HOST || '127.0.0.1'}:${process.env.POSTGRES_PORT || 5432}/${process.env.POSTGRES_DB || 'jobcopilot'}`;

export const pool = new Pool({
  connectionString,
  ssl: process.env.POSTGRES_SSL === 'true' ? { rejectUnauthorized: false } : false,
  connectionTimeoutMillis: 5000,
});

let isPostgresConnected = false;

// Test DB Connection and Initialize Tables
export const initDb = async () => {
  try {
    const client = await pool.connect();
    console.log('Connected successfully to PostgreSQL Database!');
    isPostgresConnected = true;

    // Create Tables
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(64) PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        avatar_url VARCHAR(500),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

      CREATE TABLE IF NOT EXISTS resumes (
        id VARCHAR(64) PRIMARY KEY,
        user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        candidate_name VARCHAR(255),
        candidate_subtitle VARCHAR(255),
        summary TEXT,
        skills JSONB DEFAULT '[]'::jsonb,
        experience JSONB DEFAULT '[]'::jsonb,
        original_format JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_resumes_user_id ON resumes(user_id);

      CREATE TABLE IF NOT EXISTS applications (
        id VARCHAR(64) PRIMARY KEY,
        user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        company VARCHAR(255) NOT NULL,
        job_title VARCHAR(255) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Applied',
        match_score INTEGER DEFAULT 0,
        resume_version_id VARCHAR(64),
        job_url TEXT,
        notes TEXT,
        applied_date VARCHAR(50),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_applications_user_id ON applications(user_id);
    `);

    // Seed default user & resume if database is empty
    const { rows: userRows } = await client.query('SELECT count(*) FROM users');
    if (parseInt(userRows[0].count) === 0) {
      const defaultUserId = 'usr_mustafizur';
      const defaultPasswordHash = await bcrypt.hash('password123', 10);
      await client.query(`
        INSERT INTO users (id, email, password_hash, full_name)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (email) DO NOTHING
      `, [defaultUserId, 'mustafizur.dev101@gmail.com', defaultPasswordHash, 'MUSTAFIZUR RAHMAN']);

      await client.query(`
        INSERT INTO resumes (id, user_id, title, candidate_name, candidate_subtitle, summary, skills, experience)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (id) DO NOTHING
      `, [
        'res-mustafizur-001',
        defaultUserId,
        'MUSTAFIZUR RAHMAN — Full-Stack Master',
        'MUSTAFIZUR RAHMAN',
        'Full-Stack Developer — Web & Mobile App Development (Flutter, Next.js, WooCommerce)',
        'Full-Stack Developer with 5+ years of experience building high-traffic web apps and Flutter mobile applications. Webmaster of kpopusaonline.com handling 236,000+ orders. Skilled in PHP, Go, Node.js, React, Next.js, MySQL, Docker, and WebRTC.',
        JSON.stringify(['Flutter', 'Riverpod', 'Next.js', 'React', 'Go', 'Node.js', 'PHP', 'WordPress', 'WooCommerce', 'MySQL', 'SQLite', 'Docker', 'LiveKit', 'WebRTC', 'WebSocket', 'Stripe', 'GitHub Actions', 'Linux', 'Git', 'Vite', 'Tailwind CSS']),
        JSON.stringify([
          'Engineered and scaled kpopusaonline.com processing 236,000+ WooCommerce orders with zero downtime.',
          'Built K-LUXE Flutter mobile app with Riverpod state management and custom Next.js BFF microservice.',
          'Developed real-time Video Visitation System with Go backend, LiveKit SFU, and WebSockets.'
        ])
      ]);

      await client.query(`
        INSERT INTO applications (id, user_id, company, job_title, status, match_score, resume_version_id, applied_date, notes)
        VALUES 
          ('app-1', $1, 'Stripe', 'Senior Backend / Full-Stack Engineer', 'Interview', 92, 'res-mustafizur-001', '2026-07-28', 'Technical screen passed. System design round on Friday.'),
          ('app-2', $1, 'Vercel', 'Senior Full-Stack Engineer (Next.js focus)', 'Applied', 88, 'res-mustafizur-001', '2026-07-30', 'Tailored resume submitted via referral link.')
        ON CONFLICT (id) DO NOTHING
      `, [defaultUserId]);

      console.log('Seeded default PostgreSQL user and master resume!');
    }

    client.release();
  } catch (err) {
    console.warn('PostgreSQL Connection Warning:', err.message);
    console.warn('Falling back to local SQLite/Memory storage mode until PostgreSQL service starts.');
    isPostgresConnected = false;
  }
};

export { isPostgresConnected };
