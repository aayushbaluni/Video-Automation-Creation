#!/usr/bin/env tsx

/**
 * Database Seed Script - Creates initial admin user
 * 
 * Required environment variables:
 * - ADMIN_EMAIL: Email for admin user
 * - ADMIN_PASSWORD: Password (min 12 characters)
 * - ADMIN_NAME: Display name (optional)
 */

import { config as dotenvConfig } from 'dotenv';
dotenvConfig();

import { query, closePool } from './index.js';
import { hashPassword } from '../utils/crypto.js';
import { nanoid } from 'nanoid';

async function seed(): Promise<void> {
  console.log('🌱 Seeding database...\n');

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME || 'Admin';

  // Validate required credentials
  if (!adminEmail || !adminPassword) {
    console.log('  ⚠️  Admin credentials not configured.\n');
    console.log('  To create an admin user, set these in your .env file:');
    console.log('    ADMIN_EMAIL=your-email@example.com');
    console.log('    ADMIN_PASSWORD=your-secure-password-min-12-chars');
    console.log('    ADMIN_NAME=Your Name (optional)\n');
    console.log('  Then run: pnpm db:seed\n');
    console.log('  Tip: Generate a secure password with: openssl rand -base64 16');
    return;
  }

  // Validate password strength
  if (adminPassword.length < 12) {
    console.error('  ❌ ADMIN_PASSWORD must be at least 12 characters for security.');
    console.log('  Tip: Generate with: openssl rand -base64 16');
    process.exit(1);
  }

  // Validate email format
  if (!adminEmail.includes('@')) {
    console.error('  ❌ ADMIN_EMAIL must be a valid email address.');
    process.exit(1);
  }

  // Check if admin exists
  const existing = await query('SELECT id FROM users WHERE email = $1', [adminEmail]);
  
  if (existing.rows.length > 0) {
    console.log(`  ✓ Admin user already exists: ${adminEmail}`);
  } else {
    const id = `user_${nanoid(16)}`;
    const passwordHash = await hashPassword(adminPassword);

    await query(
      `INSERT INTO users (id, email, password_hash, name, role, email_verified, is_active)
       VALUES ($1, $2, $3, $4, 'superadmin', TRUE, TRUE)`,
      [id, adminEmail, passwordHash, adminName]
    );

    console.log(`  ✓ Created admin user: ${adminEmail}`);
    console.log(`    Name: ${adminName}`);
    console.log(`    Role: superadmin`);
    console.log(`    ⚠️  Keep your password secure!`);
  }

  console.log('\n✅ Seeding complete!');
}

// Run seed
seed()
  .then(() => closePool())
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exit(1);
  });

