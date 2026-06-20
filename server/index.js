/**
 * server/index.js
 * Node.js Express backend server. Exposes RESTful API endpoints, handles
 * webhook requests, and serves the static frontend assets.
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const { createDb } = require('./db');
const { scanDocument, scanText, scanTextML } = require('./scanner');

const app = express();
const PORT = process.env.PORT || 3000;

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, '..')));

const db = createDb();

function parseJsonField(row, field) {
  if (row && row[field] && typeof row[field] === 'string') {
    try { row[field] = JSON.parse(row[field]); } catch (e) {  }
  }
  return row;
}

function parseJsonFields(row, fields) {
  for (const f of fields) parseJsonField(row, f);
  return row;
}


app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });

  const employee = db.prepare('SELECT * FROM employees WHERE UPPER(id) = UPPER(?)').get(username);

  if (!employee) {
    return res.status(401).json({ error: 'Invalid credentials. User not found.' });
  }

  if (password !== 'password123') {
    return res.status(401).json({ error: 'Invalid credentials. Incorrect password.' });
  }

  res.json({
    success: true,
    user: employee
  });
});

app.post('/api/scan', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  try {
    const ownerId = req.body.ownerId || 'System';
    const dept = req.body.department || 'IT';
    const engine = req.body.engine || 'Regex';
    const fileName = req.file.originalname;
    
    const scanResults = await scanDocument(req.file.buffer, req.file.mimetype, engine);
    
    const lastDoc = db.prepare('SELECT id FROM documents ORDER BY id DESC LIMIT 1').get();
    const docNum = lastDoc ? parseInt(lastDoc.id.replace('DOC', ''), 10) + 1 : 1;
    const newDocId = 'DOC' + String(docNum).padStart(3, '0');
    
    const insertDoc = db.prepare(`
      INSERT INTO documents (id, name, type, size, owner, department, classification, createdDate)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertDoc.run(
      newDocId,
      fileName,
      path.extname(fileName).replace('.', '').toUpperCase() || 'TXT',
      Math.ceil(req.file.size / 1024),
      ownerId,
      dept,
      scanResults.classification,
      new Date().toISOString()
    );

    let newRiskId = null;
    if (scanResults.riskScore > 0) {
      const lastRisk = db.prepare('SELECT id FROM risk_register ORDER BY id DESC LIMIT 1').get();
      const riskNum = lastRisk ? parseInt(lastRisk.id.replace('RSK', ''), 10) + 1 : 1;
      newRiskId = 'RSK' + String(riskNum).padStart(3, '0');
      
      const impact = scanResults.classification === 'Restricted' ? 5 : (scanResults.classification === 'Confidential' ? 4 : 3);
      const likelihood = scanResults.riskScore >= 8 ? 5 : (scanResults.riskScore >= 6 ? 4 : 3);
      
      const insertRisk = db.prepare(`
        INSERT INTO risk_register (id, title, description, category, strideThreat, likelihood, impact, inherentScore, controls, residualLikelihood, residualImpact, residualScore, department, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      insertRisk.run(
        newRiskId,
        `DLP Violation: ${fileName}`,
        scanResults.riskReason,
        'Data_Leakage',
        'Information_Disclosure',
        likelihood,
        impact,
        scanResults.riskScore,
        'DLP System',
        Math.max(1, likelihood - 1),
        Math.max(1, impact - 1),
        Math.max(1, scanResults.riskScore - 2),
        dept,
        'Open'
      );
    }
    
    res.json({
      success: true,
      documentId: newDocId,
      scanResults,
      riskGenerated: newRiskId
    });
  } catch (error) {
    console.error('Scan Error:', error);
    res.status(500).json({ error: error.message || 'File scanning failed' });
  }
});

app.get('/api/departments', (req, res) => {
  const rows = db.prepare('SELECT * FROM departments').all();
  res.json(rows);
});

app.get('/api/employees', (req, res) => {
  const rows = db.prepare('SELECT * FROM employees').all();
  res.json(rows);
});

app.get('/api/documents', (req, res) => {
  const rows = db.prepare('SELECT * FROM documents').all();
  rows.forEach(r => {
    parseJsonField(r, 'tags');
    r.piiDetected = !!r.piiDetected;
  });
  res.json(rows);
});

app.post('/api/documents', (req, res) => {
  const d = req.body;
  if (!d.name) return res.status(400).json({ error: 'name is required' });

  const last = db.prepare('SELECT id FROM documents ORDER BY id DESC LIMIT 1').get();
  const num = last ? parseInt(last.id.replace('DOC', ''), 10) + 1 : 1;
  const id = 'DOC' + String(num).padStart(3, '0');

  const stmt = db.prepare(`
    INSERT INTO documents (id, name, type, classification, department, owner, createdDate, lastAccessed, size, tags, piiDetected, description)
    VALUES (@id, @name, @type, @classification, @department, @owner, @createdDate, @lastAccessed, @size, @tags, @piiDetected, @description)
  `);

  const now = new Date().toISOString().split('T')[0];
  const row = {
    id,
    name: d.name,
    type: d.type || 'PDF',
    classification: d.classification || 'Internal',
    department: d.department || 'IT',
    owner: d.owner || 'System',
    createdDate: d.createdDate || now,
    lastAccessed: d.lastAccessed || now,
    size: d.size || 0,
    tags: JSON.stringify(d.tags || []),
    piiDetected: d.piiDetected ? 1 : 0,
    description: d.description || ''
  };

  stmt.run(row);
  row.tags = d.tags || [];
  row.piiDetected = !!d.piiDetected;
  res.status(201).json(row);
});

app.get('/api/dlp-policies', (req, res) => {
  const rows = db.prepare('SELECT * FROM dlp_policies').all();
  rows.forEach(r => {
    parseJsonField(r, 'conditions');
    r.enabled = !!r.enabled;
    r.trigger = r.trigger_condition;
    delete r.trigger_condition;
  });
  res.json(rows);
});

app.post('/api/dlp-policies', (req, res) => {
  const p = req.body;
  if (!p.name) return res.status(400).json({ error: 'name is required' });

  const last = db.prepare('SELECT id FROM dlp_policies ORDER BY id DESC LIMIT 1').get();
  const num = last ? parseInt(last.id.replace('DLP', '').replace('-', ''), 10) + 1 : 1;
  const id = 'DLP' + String(num).padStart(3, '0');

  const stmt = db.prepare(`
    INSERT INTO dlp_policies (id, name, description, type, trigger_condition, conditions, action, scope, enabled)
    VALUES (@id, @name, @description, @type, @trigger_condition, @conditions, @action, @scope, @enabled)
  `);

  const row = {
    id,
    name: p.name,
    description: p.description || '',
    type: p.type || 'Endpoint',
    trigger_condition: p.trigger || 'Custom',
    conditions: JSON.stringify(p.conditions || []),
    action: p.action || 'Alert',
    scope: p.scope || 'All',
    enabled: p.enabled !== false ? 1 : 0
  };

  stmt.run(row);

  res.status(201).json({
    ...row,
    trigger: row.trigger_condition,
    conditions: p.conditions || [],
    enabled: !!row.enabled
  });
});

app.patch('/api/dlp-policies/:id', (req, res) => {
  const id = req.params.id.replace(/-/g, '');
  const updates = req.body;
  const existing = db.prepare('SELECT * FROM dlp_policies WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Policy not found' });

  if (updates.enabled !== undefined) {
    db.prepare('UPDATE dlp_policies SET enabled = ? WHERE id = ?').run(updates.enabled ? 1 : 0, id);
  }
  if (updates.name) {
    db.prepare('UPDATE dlp_policies SET name = ? WHERE id = ?').run(updates.name, id);
  }

  const updated = db.prepare('SELECT * FROM dlp_policies WHERE id = ?').get(id);
  parseJsonField(updated, 'conditions');
  updated.enabled = !!updated.enabled;
  updated.trigger = updated.trigger_condition;
  delete updated.trigger_condition;
  res.json(updated);
});

app.get('/api/risk-register', (req, res) => {
  const rows = db.prepare('SELECT * FROM risk_register').all();
  res.json(rows);
});

app.get('/api/kvkk-compliance', (req, res) => {
  const rows = db.prepare('SELECT * FROM kvkk_compliance').all();
  res.json(rows);
});

app.patch('/api/kvkk-compliance/:id', (req, res) => {
  const id = req.params.id.replace(/-/g, '');
  const updates = req.body;
  const existing = db.prepare('SELECT * FROM kvkk_compliance WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'KVKK item not found' });

  const fields = ['status', 'progress', 'evidence'];
  for (const f of fields) {
    if (updates[f] !== undefined) {
      db.prepare(`UPDATE kvkk_compliance SET ${f} = ? WHERE id = ?`).run(updates[f], id);
    }
  }

  const updated = db.prepare('SELECT * FROM kvkk_compliance WHERE id = ?').get(id);
  res.json(updated);
});

app.get('/api/gdpr-compliance', (req, res) => {
  const rows = db.prepare('SELECT * FROM gdpr_compliance').all();
  res.json(rows);
});

app.patch('/api/gdpr-compliance/:id', (req, res) => {
  const id = req.params.id.replace(/-/g, '');
  const updates = req.body;
  const existing = db.prepare('SELECT * FROM gdpr_compliance WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'GDPR item not found' });

  const fields = ['status', 'progress', 'evidence'];
  for (const f of fields) {
    if (updates[f] !== undefined) {
      db.prepare(`UPDATE gdpr_compliance SET ${f} = ? WHERE id = ?`).run(updates[f], id);
    }
  }

  const updated = db.prepare('SELECT * FROM gdpr_compliance WHERE id = ?').get(id);
  res.json(updated);
});

app.get('/api/access-matrix', (req, res) => {
  const rows = db.prepare('SELECT * FROM access_matrix').all();

  const roles = [...new Set(rows.map(r => r.role))];
  const classifications = [...new Set(rows.map(r => r.classification))];
  const permissions = {};

  for (const row of rows) {
    if (!permissions[row.role]) permissions[row.role] = {};
    permissions[row.role][row.classification] = {
      read: !!row.can_read,
      write: !!row.can_write,
      delete: !!row.can_delete,
      share: !!row.can_share
    };
  }

  res.json({ roles, classifications, permissions });
});

app.get('/api/activity-log', (req, res) => {
  let sql = 'SELECT * FROM activity_log';
  const conditions = [];
  const params = [];

  if (req.query.type) {
    conditions.push('type = ?');
    params.push(req.query.type);
  }
  if (req.query.severity) {
    conditions.push('severity = ?');
    params.push(req.query.severity);
  }

  if (conditions.length) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }
  sql += ' ORDER BY timestamp DESC';

  const rows = db.prepare(sql).all(...params);
  res.json(rows);
});


app.get('/api/lifecycle-stages', (req, res) => {
  const rows = db.prepare('SELECT * FROM lifecycle_stages ORDER BY id').all();
  rows.forEach(r => {
    parseJsonFields(r, ['policies', 'metrics']);
  });
  res.json(rows);
});

app.get('/api/classification-keywords', (req, res) => {
  const rows = db.prepare('SELECT * FROM classification_keywords').all();

  const result = {};
  for (const r of rows) {
    if (!result[r.level]) result[r.level] = [];
    result[r.level].push(r.keyword);
  }

  res.json(result);
});

app.put('/api/employees/:id/role', (req, res) => {
  const empId = req.params.id;
  const { role } = req.body;
  if (!role) return res.status(400).json({ error: 'Role is required' });

  const accessLevelMap = {
    'Executive': 'Restricted',
    'HR Manager': 'Confidential',
    'IT Admin': 'Restricted',
    'Sales Lead': 'Confidential',
    'Marketing Analyst': 'Internal',
    'General': 'Public'
  };
  const accessLevel = accessLevelMap[role] || 'Internal';

  const stmt = db.prepare('UPDATE employees SET role = ?, accessLevel = ? WHERE id = ?');
  const result = stmt.run(role, accessLevel, empId);
  if (result.changes === 0) return res.status(404).json({ error: 'Employee not found' });
  res.json({ success: true });
});

app.put('/api/risks/:id/status', (req, res) => {
  const riskId = req.params.id;
  const { status } = req.body;
  if (!status) return res.status(400).json({ error: 'Status is required' });

  const getStmt = db.prepare('SELECT * FROM risk_register WHERE id = ?');
  const risk = getStmt.get(riskId);
  if (!risk) return res.status(404).json({ error: 'Risk not found' });

  let newResidualScore = risk.residualScore;
  if (status === 'Mitigated' || status === 'Solved') {
    newResidualScore = Math.max(1, risk.inherentScore - 5);
  }

  const stmt = db.prepare('UPDATE risk_register SET status = ?, residualScore = ? WHERE id = ?');
  const result = stmt.run(status, newResidualScore, riskId);
  if (result.changes === 0) return res.status(404).json({ error: 'Risk not found' });
  res.json({ success: true });
});

app.post('/api/webhooks/event', (req, res) => {
  const { type, sender, recipient, content, engine } = req.body;
  if (!content) return res.status(400).json({ error: 'Content is required' });

  const scanResults = engine === 'NLP' ? scanTextML(content) : scanText(content);

  let action = 'Allow';
  let message = 'Event processed cleanly.';
  let createdRiskId = null;

  if (scanResults.classification === 'Restricted' || scanResults.classification === 'Confidential') {
    action = 'Block';
    message = `Blocked ${type} due to sensitive data (Classification: ${scanResults.classification}).`;

    const lastRisk = db.prepare('SELECT id FROM risk_register ORDER BY id DESC LIMIT 1').get();
    const riskNum = lastRisk ? parseInt(lastRisk.id.replace('RSK', ''), 10) + 1 : 1;
    createdRiskId = 'RSK' + String(riskNum).padStart(3, '0');

    const stmt = db.prepare(`
      INSERT INTO risk_register (id, title, description, category, strideThreat, likelihood, impact, inherentScore, controls, residualLikelihood, residualImpact, residualScore, department, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      createdRiskId,
      `Blocked ${type} Transfer - ${scanResults.classification} Data`,
      `A user attempted to send a ${type.toLowerCase()} containing sensitive data. ${scanResults.riskReason}`,
      'Data_Leakage',
      'Information_Disclosure',
      4, 
      scanResults.classification === 'Restricted' ? 5 : 4,
      scanResults.classification === 'Restricted' ? 20 : 16,
      'Endpoint DLP Agent blocked the transfer automatically.',
      2, 2, 4,
      'IT',
      'Mitigated'
    );
  }

  res.json({
    action,
    message,
    scanResults,
    createdRiskId
  });
});

app.delete('/api/documents/:id', (req, res) => {
  const result = db.prepare('DELETE FROM documents WHERE id = ?').run(req.params.id);
  res.json({ success: result.changes > 0 });
});

app.delete('/api/dlp-policies/:id', (req, res) => {
  const id = req.params.id.replace(/-/g, '');
  const result = db.prepare('DELETE FROM dlp_policies WHERE id = ?').run(id);
  res.json({ success: result.changes > 0 });
});

app.post('/api/employees', (req, res) => {
  const { name, department, role } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  const last = db.prepare('SELECT id FROM employees ORDER BY id DESC LIMIT 1').get();
  const num = last ? parseInt(last.id.replace('E', ''), 10) + 1 : 1;
  const id = 'E' + String(num).padStart(3, '0');
  const accessLevelMap = { 'Executive': 'Restricted', 'HR Manager': 'Confidential', 'IT Admin': 'Restricted', 'Sales Lead': 'Confidential', 'Marketing Analyst': 'Internal', 'General': 'Public' };
  const accessLevel = accessLevelMap[role] || 'Internal';
  db.prepare('INSERT INTO employees (id, name, department, role, accessLevel) VALUES (?, ?, ?, ?, ?)').run(id, name, department || 'General', role || 'General', accessLevel);
  res.status(201).json({ id, name, department: department || 'General', role: role || 'General', accessLevel });
});

app.delete('/api/employees/:id', (req, res) => {
  const result = db.prepare('DELETE FROM employees WHERE id = ?').run(req.params.id);
  res.json({ success: result.changes > 0 });
});

app.post('/api/risk-register', (req, res) => {
  const d = req.body;
  const last = db.prepare('SELECT id FROM risk_register ORDER BY id DESC LIMIT 1').get();
  const num = last ? parseInt(last.id.replace('RSK', ''), 10) + 1 : 1;
  const id = 'RSK' + String(num).padStart(3, '0');
  db.prepare(`INSERT INTO risk_register (id, title, description, category, strideThreat, likelihood, impact, inherentScore, controls, residualLikelihood, residualImpact, residualScore, department, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, d.title || 'New Risk', d.description || '', d.category || 'General', d.strideThreat || 'Other', d.likelihood || 3, d.impact || 3, d.inherentScore || 9, d.controls || '', d.residualLikelihood || 2, d.residualImpact || 2, d.residualScore || 4, d.department || 'IT', d.status || 'Open'
  );
  res.status(201).json({ id });
});

app.delete('/api/risk-register/:id', (req, res) => {
  const result = db.prepare('DELETE FROM risk_register WHERE id = ?').run(req.params.id);
  res.json({ success: result.changes > 0 });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`[Sentinel] Server running at http://localhost:${PORT}`);
  console.log(`[Sentinel] API available at http://localhost:${PORT}/api/`);
  console.log(`[Sentinel] Frontend served from ${path.join(__dirname, '..')}`);
});

process.on('SIGINT', () => {
  db.close();
  console.log('\n[Sentinel] Database closed. Server stopped.');
  process.exit(0);
});
