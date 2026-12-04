import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getPool } from '../db/pool.js';
import { getEnv } from '../config/env.js';
import {
  AuthenticationError,
  ConflictError,
  ValidationError,
} from '../utils/errors.js';

const BCRYPT_ROUNDS = 12;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt: row.created_at,
  };
}

function issueToken(user) {
  const env = getEnv();
  const jti = crypto.randomUUID();
  const token = jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      jti,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  return { token, jti };
}

export async function registerUser({ name, email, password }, pool = getPool()) {
  const trimmedName = typeof name === 'string' ? name.trim() : '';
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  const details = [];
  if (trimmedName.length < 2 || trimmedName.length > 120) {
    details.push({ field: 'name', message: 'Name must be between 2 and 120 characters.' });
  }
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    details.push({ field: 'email', message: 'A valid email address is required.' });
  }
  if (rawPassword.length < 8) {
    details.push({ field: 'password', message: 'Password must be at least 8 characters long.' });
  }
  if (details.length > 0) {
    throw new ValidationError('Invalid registration details.', details);
  }

  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
  if (existing.rows.length > 0) {
    throw new ConflictError('An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(rawPassword, BCRYPT_ROUNDS);
  let result;
  try {
    result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [trimmedName, normalizedEmail, passwordHash]
    );
  } catch (err) {
    if (err?.code === '23505') {
      throw new ConflictError('An account with this email already exists.');
    }
    throw err;
  }

  const user = sanitizeUser(result.rows[0]);
  const { token } = issueToken(user);

  return { user, token };
}

export async function loginUser({ email, password }, pool = getPool()) {
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!normalizedEmail || !rawPassword) {
    throw new ValidationError('Email and password are required.');
  }

  const result = await pool.query(
    `SELECT id, name, email, password_hash, created_at
     FROM users
     WHERE email = $1`,
    [normalizedEmail]
  );

  if (result.rowCount === 0) {
    throw new AuthenticationError('Invalid email or password.');
  }

  const userRow = result.rows[0];
  const passwordMatches = await bcrypt.compare(rawPassword, userRow.password_hash);
  if (!passwordMatches) {
    throw new AuthenticationError('Invalid email or password.');
  }

  const user = sanitizeUser(userRow);
  const { token } = issueToken(user);

  return { user, token };
}

export async function logoutToken({ jti, exp }, pool = getPool()) {
  if (!jti) {
    return;
  }

  const expiresAt = exp ? new Date(exp * 1000) : new Date(Date.now() + 7 * 24 * 3600 * 1000);
  await pool.query(
    `INSERT INTO revoked_tokens (jti, expires_at)
     VALUES ($1, $2)
     ON CONFLICT (jti) DO NOTHING`,
    [jti, expiresAt.toISOString()]
  );

  // Opportunistically clean up expired revoked tokens
  await pool.query('DELETE FROM revoked_tokens WHERE expires_at < NOW()');
}

export async function getUserById(userId, pool = getPool()) {
  const result = await pool.query(
    `SELECT id, name, email, created_at
     FROM users
     WHERE id = $1`,
    [userId]
  );

  if (result.rowCount === 0) {
    throw new AuthenticationError('User account no longer exists.');
  }

  return sanitizeUser(result.rows[0]);
}

export async function isTokenRevoked(jti, pool = getPool()) {
  if (!jti) {
    return false;
  }
  const result = await pool.query('SELECT 1 FROM revoked_tokens WHERE jti = $1', [jti]);
  return result.rowCount > 0;
}
