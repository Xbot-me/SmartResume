import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db/db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'jobcopilot_jwt_super_secret_key_2026_safe';

export const registerUser = async ({ email, password, fullName }) => {
  if (!email || !password || !fullName) {
    throw new Error('Email, password, and full name are required.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  
  // Check if user already exists
  const existing = await pool.query('SELECT * FROM users WHERE email = $1', [normalizedEmail]);
  if (existing.rows.length > 0) {
    throw new Error('An account with this email already exists.');
  }

  const userId = `usr_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  const passwordHash = await bcrypt.hash(password, 10);

  const { rows } = await pool.query(`
    INSERT INTO users (id, email, password_hash, full_name)
    VALUES ($1, $2, $3, $4)
    RETURNING id, email, full_name, created_at
  `, [userId, normalizedEmail, passwordHash, fullName]);

  const user = rows[0];

  // Seed default resume for new user
  await pool.query(`
    INSERT INTO resumes (id, user_id, title, candidate_name, summary, skills, experience)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
  `, [
    `res_${userId}_default`,
    userId,
    `${fullName} — Primary Resume`,
    fullName,
    `Experienced software engineer focused on building robust full-stack applications.`,
    JSON.stringify(['JavaScript', 'React', 'Node.js', 'PostgreSQL', 'Docker']),
    JSON.stringify(['Developed microservices and user interfaces for production web applications.'])
  ]);

  const token = jwt.sign(
    { id: user.id, email: user.email, fullName: user.full_name },
    JWT_SECRET,
    { expiresIn: '30d' }
  );

  return { user, token };
};

export const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw new Error('Email and password are required.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [normalizedEmail]);
  
  if (rows.length === 0) {
    throw new Error('Invalid email or password.');
  }

  const user = rows[0];
  const isValid = await bcrypt.compare(password, user.password_hash);

  if (!isValid) {
    throw new Error('Invalid email or password.');
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, fullName: user.full_name },
    JWT_SECRET,
    { expiresIn: '30d' }
  );

  return {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      createdAt: user.created_at
    },
    token
  };
};

export const getUserById = async (id) => {
  const { rows } = await pool.query('SELECT id, email, full_name, avatar_url, created_at FROM users WHERE id = $1', [id]);
  return rows[0] || null;
};
