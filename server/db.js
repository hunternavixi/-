/**
 * server/db.js
 * Handles SQLite database connection using better-sqlite3 and initializes
 * the required table schemas.
 */

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'sentinel.db');

function createDb() {
  const db = new Database(DB_PATH);

  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS departments (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      head        TEXT,
      employeeCount INTEGER DEFAULT 0,
      riskLevel   TEXT DEFAULT 'Low'
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS employees (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      email       TEXT,
      department  TEXT,
      role        TEXT,
      accessLevel TEXT DEFAULT 'Public',
      joinDate    TEXT,
      FOREIGN KEY (department) REFERENCES departments(id)
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS documents (
      id              TEXT PRIMARY KEY,
      name            TEXT NOT NULL,
      type            TEXT,
      classification  TEXT DEFAULT 'Internal',
      department      TEXT,
      owner           TEXT,
      createdDate     TEXT,
      lastAccessed    TEXT,
      size            INTEGER DEFAULT 0,
      tags            TEXT DEFAULT '[]',
      piiDetected     INTEGER DEFAULT 0,
      description     TEXT DEFAULT '',
      FOREIGN KEY (department) REFERENCES departments(id)
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS dlp_policies (
      id                TEXT PRIMARY KEY,
      name              TEXT NOT NULL,
      description       TEXT DEFAULT '',
      type              TEXT,
      trigger_condition TEXT,
      conditions        TEXT DEFAULT '[]',
      action            TEXT,
      scope             TEXT DEFAULT 'All',
      enabled           INTEGER DEFAULT 1
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS risk_register (
      id                  TEXT PRIMARY KEY,
      title               TEXT NOT NULL,
      description         TEXT DEFAULT '',
      category            TEXT,
      strideThreat        TEXT,
      likelihood          INTEGER DEFAULT 1,
      impact              INTEGER DEFAULT 1,
      inherentScore       INTEGER DEFAULT 1,
      controls            TEXT DEFAULT '',
      residualLikelihood  INTEGER DEFAULT 1,
      residualImpact      INTEGER DEFAULT 1,
      residualScore       INTEGER DEFAULT 1,
      department          TEXT,
      status              TEXT DEFAULT 'Open',
      FOREIGN KEY (department) REFERENCES departments(id)
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS kvkk_compliance (
      id            TEXT PRIMARY KEY,
      article       TEXT,
      title         TEXT NOT NULL,
      titleTr       TEXT DEFAULT '',
      description   TEXT DEFAULT '',
      descriptionTr TEXT DEFAULT '',
      category      TEXT,
      status        TEXT DEFAULT 'Not_Started',
      progress      INTEGER DEFAULT 0,
      priority      TEXT DEFAULT 'Medium',
      dueDate       TEXT,
      owner         TEXT,
      evidence      TEXT DEFAULT ''
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS gdpr_compliance (
      id            TEXT PRIMARY KEY,
      article       TEXT,
      title         TEXT NOT NULL,
      titleTr       TEXT DEFAULT '',
      description   TEXT DEFAULT '',
      descriptionTr TEXT DEFAULT '',
      category      TEXT,
      status        TEXT DEFAULT 'Not_Started',
      progress      INTEGER DEFAULT 0,
      priority      TEXT DEFAULT 'Medium',
      dueDate       TEXT,
      owner         TEXT,
      evidence      TEXT DEFAULT ''
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS access_matrix (
      role            TEXT NOT NULL,
      classification  TEXT NOT NULL,
      can_read        INTEGER DEFAULT 0,
      can_write       INTEGER DEFAULT 0,
      can_delete      INTEGER DEFAULT 0,
      can_share       INTEGER DEFAULT 0,
      PRIMARY KEY (role, classification)
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS activity_log (
      id          TEXT PRIMARY KEY,
      timestamp   TEXT NOT NULL,
      type        TEXT,
      severity    TEXT DEFAULT 'Info',
      user        TEXT,
      department  TEXT,
      description TEXT DEFAULT '',
      details     TEXT DEFAULT ''
    );
  `);



  db.exec(`
    CREATE TABLE IF NOT EXISTS lifecycle_stages (
      id            INTEGER PRIMARY KEY,
      name          TEXT NOT NULL,
      nameTr        TEXT DEFAULT '',
      icon          TEXT DEFAULT '',
      description   TEXT DEFAULT '',
      descriptionTr TEXT DEFAULT '',
      policies      TEXT DEFAULT '[]',
      metrics       TEXT DEFAULT '{}'
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS classification_keywords (
      level   TEXT NOT NULL,
      keyword TEXT NOT NULL,
      PRIMARY KEY (level, keyword)
    );
  `);

  return db;
}

module.exports = { createDb, DB_PATH };
