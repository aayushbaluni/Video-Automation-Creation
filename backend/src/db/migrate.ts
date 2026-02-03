#!/usr/bin/env tsx

/**
 * Database Migration Script
 * 
 * Automatically creates the database if it doesn't exist,
 * then runs all pending migrations.
 */

import { config as dotenvConfig } from 'dotenv';
dotenvConfig();

import pg from 'pg';

const { Pool } = pg;

// Parse database configuration
function parseDatabaseConfig() {
  const connectionString = process.env.DATABASE_URL;
  
  if (connectionString) {
    // Parse DATABASE_URL: postgresql://user:pass@host:port/dbname
    const url = new URL(connectionString);
    return {
      user: url.username,
      password: url.password,
      host: url.hostname,
      port: parseInt(url.port || '5432', 10),
      database: url.pathname.slice(1), // Remove leading /
      ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
    };
  }
  
  return {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    database: process.env.DB_NAME || 'video_automation',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
  };
}

// Check if database exists and create if not
async function ensureDatabaseExists(config: ReturnType<typeof parseDatabaseConfig>): Promise<void> {
  const dbName = config.database;
  
  // Connect to default 'postgres' database to check/create our database
  const adminPool = new Pool({
    ...config,
    database: 'postgres', // Connect to default database
  });

  try {
    console.log(`📦 Checking if database "${dbName}" exists...`);
    
    // Check if database exists
    const result = await adminPool.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [dbName]
    );

    if (result.rows.length === 0) {
      console.log(`  ⚠️  Database "${dbName}" does not exist. Creating...`);
      
      // Create database (can't use parameters for database names)
      // Escape the database name to prevent SQL injection
      const safeName = dbName.replace(/[^a-zA-Z0-9_]/g, '');
      await adminPool.query(`CREATE DATABASE "${safeName}"`);
      
      console.log(`  ✅ Database "${dbName}" created successfully!\n`);
    } else {
      console.log(`  ✅ Database "${dbName}" exists.\n`);
    }
  } catch (error: any) {
    // If we can't connect to postgres database, try template1
    if (error.code === '3D000') {
      console.log('  ⚠️  Cannot connect to postgres database, trying template1...');
      
      const template1Pool = new Pool({
        ...config,
        database: 'template1',
      });
      
      try {
        const result = await template1Pool.query(
          'SELECT 1 FROM pg_database WHERE datname = $1',
          [dbName]
        );
        
        if (result.rows.length === 0) {
          const safeName = dbName.replace(/[^a-zA-Z0-9_]/g, '');
          await template1Pool.query(`CREATE DATABASE "${safeName}"`);
          console.log(`  ✅ Database "${dbName}" created successfully!\n`);
        } else {
          console.log(`  ✅ Database "${dbName}" exists.\n`);
        }
      } finally {
        await template1Pool.end();
      }
    } else {
      throw error;
    }
  } finally {
    await adminPool.end();
  }
}

// Migrations
const migrations = [
  {
    name: '001_create_users',
    up: `
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        name TEXT,
        role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin', 'superadmin')),
        email_verified BOOLEAN DEFAULT FALSE,
        email_verify_token TEXT,
        password_reset_token TEXT,
        password_reset_expires TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_login_at TIMESTAMP,
        is_active BOOLEAN DEFAULT TRUE
      );
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    `,
  },
  {
    name: '002_create_api_keys',
    up: `
      CREATE TABLE IF NOT EXISTS api_keys (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        key_hash TEXT NOT NULL UNIQUE,
        key_prefix TEXT NOT NULL,
        name TEXT NOT NULL,
        scopes TEXT NOT NULL,
        rate_limit INTEGER DEFAULT 100,
        expires_at TIMESTAMP,
        last_used_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        is_active BOOLEAN DEFAULT TRUE
      );
      CREATE INDEX IF NOT EXISTS idx_api_keys_user_id ON api_keys(user_id);
      CREATE INDEX IF NOT EXISTS idx_api_keys_key_hash ON api_keys(key_hash);
    `,
  },
  {
    name: '003_create_sessions',
    up: `
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        refresh_token_hash TEXT NOT NULL UNIQUE,
        user_agent TEXT,
        ip_address TEXT,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        is_active BOOLEAN DEFAULT TRUE
      );
      CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
      CREATE INDEX IF NOT EXISTS idx_sessions_refresh_token ON sessions(refresh_token_hash);
    `,
  },
  {
    name: '004_create_usage_logs',
    up: `
      CREATE TABLE IF NOT EXISTS usage_logs (
        id SERIAL PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        api_key_id TEXT REFERENCES api_keys(id) ON DELETE SET NULL,
        endpoint TEXT NOT NULL,
        method TEXT NOT NULL,
        status_code INTEGER,
        response_time_ms INTEGER,
        cost REAL DEFAULT 0,
        metadata JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_usage_logs_user_id ON usage_logs(user_id);
      CREATE INDEX IF NOT EXISTS idx_usage_logs_api_key_id ON usage_logs(api_key_id);
      CREATE INDEX IF NOT EXISTS idx_usage_logs_created_at ON usage_logs(created_at);
    `,
  },
  {
    name: '005_create_videos',
    up: `
      CREATE TABLE IF NOT EXISTS videos (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        api_key_id TEXT REFERENCES api_keys(id) ON DELETE SET NULL,
        job_id TEXT,
        topic TEXT NOT NULL,
        title TEXT,
        status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed')),
        video_path TEXT,
        youtube_id TEXT,
        youtube_url TEXT,
        duration REAL,
        cost REAL,
        metadata JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_videos_user_id ON videos(user_id);
      CREATE INDEX IF NOT EXISTS idx_videos_status ON videos(status);
      CREATE INDEX IF NOT EXISTS idx_videos_created_at ON videos(created_at);
    `,
  },
  {
    name: '006_add_s3_fields_to_videos',
    up: `
      -- Add S3 storage fields to videos table
      ALTER TABLE videos ADD COLUMN IF NOT EXISTS video_url TEXT;
      ALTER TABLE videos ADD COLUMN IF NOT EXISTS s3_key TEXT;
      
      -- Index for S3 key lookups
      CREATE INDEX IF NOT EXISTS idx_videos_s3_key ON videos(s3_key) WHERE s3_key IS NOT NULL;
    `,
  },
];

async function runMigrations(): Promise<void> {
  const config = parseDatabaseConfig();
  
  // Step 1: Ensure database exists
  await ensureDatabaseExists(config);
  
  // Step 2: Connect to target database
  console.log('🔄 Running database migrations...\n');
  
  const pool = new Pool(config);
  
  try {
    // Create migrations table first
    await pool.query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Get applied migrations
    const applied = await pool.query<{ name: string }>('SELECT name FROM migrations');
    const appliedNames = new Set(applied.rows.map(r => r.name));

    let appliedCount = 0;
    let skippedCount = 0;

    // Run pending migrations
    for (const migration of migrations) {
      if (appliedNames.has(migration.name)) {
        console.log(`  ✓ ${migration.name} (already applied)`);
        skippedCount++;
        continue;
      }

      try {
        await pool.query(migration.up);
        await pool.query('INSERT INTO migrations (name) VALUES ($1)', [migration.name]);
        console.log(`  ✅ ${migration.name} (applied)`);
        appliedCount++;
      } catch (error) {
        console.error(`  ❌ ${migration.name} (failed)`, error);
        throw error;
      }
    }

    console.log('\n════════════════════════════════════════');
    console.log('  ✅ Migrations complete!');
    console.log(`     Applied: ${appliedCount} | Skipped: ${skippedCount}`);
    console.log('════════════════════════════════════════\n');
    
  } finally {
    await pool.end();
  }
}

// Run migrations
runMigrations()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('\n❌ Migration failed:', error.message || error);
    if (error.code) {
      console.error('   Error code:', error.code);
    }
    if (error.stack) {
      console.error('\nStack trace:');
      console.error(error.stack);
    }
    process.exit(1);
  });
