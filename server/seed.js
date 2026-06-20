/**
 * server/seed.js
 * Bootstraps the SQLite database by importing the synthetic data objects from data.js.
 */

const fs = require('fs');
const path = require('path');
const { createDb, DB_PATH } = require('./db');

const AppData = require(path.join(__dirname, '..', 'data.js'));

if (fs.existsSync(DB_PATH)) {
  fs.unlinkSync(DB_PATH);
  console.log('[Seed] Removed existing database');
}

const db = createDb();
console.log('[Seed] Database created at', DB_PATH);

const seed = db.transaction(() => {

  const insertDept = db.prepare(`
    INSERT INTO departments (id, name, head, employeeCount, riskLevel)
    VALUES (@id, @name, @head, @employeeCount, @riskLevel)
  `);
  for (const d of AppData.departments) {
    insertDept.run(d);
  }
  console.log(`  [+] ${AppData.departments.length} departments`);

  const insertEmp = db.prepare(`
    INSERT INTO employees (id, name, email, department, role, accessLevel, joinDate)
    VALUES (@id, @name, @email, @department, @role, @accessLevel, @joinDate)
  `);
  for (const e of AppData.employees) {
    insertEmp.run(e);
  }
  console.log(`  [+] ${AppData.employees.length} employees`);

  const insertDoc = db.prepare(`
    INSERT INTO documents (id, name, type, classification, department, owner, createdDate, lastAccessed, size, tags, piiDetected, description)
    VALUES (@id, @name, @type, @classification, @department, @owner, @createdDate, @lastAccessed, @size, @tags, @piiDetected, @description)
  `);
  for (const d of AppData.documents) {
    insertDoc.run({
      ...d,
      tags: JSON.stringify(d.tags || []),
      piiDetected: d.piiDetected ? 1 : 0
    });
  }
  console.log(`  [+] ${AppData.documents.length} documents`);

  const insertDlp = db.prepare(`
    INSERT INTO dlp_policies (id, name, description, type, trigger_condition, conditions, action, scope, enabled)
    VALUES (@id, @name, @description, @type, @trigger_condition, @conditions, @action, @scope, @enabled)
  `);
  for (const p of AppData.dlpPolicies) {
    insertDlp.run({
      id: p.id,
      name: p.name,
      description: p.description,
      type: p.type,
      trigger_condition: p.trigger,
      conditions: JSON.stringify(p.conditions || []),
      action: p.action,
      scope: p.scope,
      enabled: p.enabled ? 1 : 0
    });
  }
  console.log(`  [+] ${AppData.dlpPolicies.length} DLP policies`);

  const insertRisk = db.prepare(`
    INSERT INTO risk_register (id, title, description, category, strideThreat, likelihood, impact, inherentScore, controls, residualLikelihood, residualImpact, residualScore, department, status)
    VALUES (@id, @title, @description, @category, @strideThreat, @likelihood, @impact, @inherentScore, @controls, @residualLikelihood, @residualImpact, @residualScore, @department, @status)
  `);
  for (const r of AppData.riskRegister) {
    insertRisk.run(r);
  }
  console.log(`  [+] ${AppData.riskRegister.length} risks`);

  const insertKvkk = db.prepare(`
    INSERT INTO kvkk_compliance (id, article, title, titleTr, description, descriptionTr, category, status, progress, priority, dueDate, owner, evidence)
    VALUES (@id, @article, @title, @titleTr, @description, @descriptionTr, @category, @status, @progress, @priority, @dueDate, @owner, @evidence)
  `);
  for (const k of AppData.kvkkCompliance) {
    insertKvkk.run(k);
  }
  console.log(`  [+] ${AppData.kvkkCompliance.length} KVKK items`);

  const insertGdpr = db.prepare(`
    INSERT INTO gdpr_compliance (id, article, title, titleTr, description, descriptionTr, category, status, progress, priority, dueDate, owner, evidence)
    VALUES (@id, @article, @title, @titleTr, @description, @descriptionTr, @category, @status, @progress, @priority, @dueDate, @owner, @evidence)
  `);
  for (const g of AppData.gdprCompliance) {
    insertGdpr.run(g);
  }
  console.log(`  [+] ${AppData.gdprCompliance.length} GDPR items`);

  const insertAccess = db.prepare(`
    INSERT INTO access_matrix (role, classification, can_read, can_write, can_delete, can_share)
    VALUES (@role, @classification, @can_read, @can_write, @can_delete, @can_share)
  `);
  const perms = AppData.accessMatrix.permissions;
  let accessCount = 0;
  for (const role of Object.keys(perms)) {
    for (const cls of Object.keys(perms[role])) {
      const p = perms[role][cls];
      insertAccess.run({
        role,
        classification: cls,
        can_read: p.read ? 1 : 0,
        can_write: p.write ? 1 : 0,
        can_delete: p.delete ? 1 : 0,
        can_share: p.share ? 1 : 0
      });
      accessCount++;
    }
  }
  console.log(`  [+] ${accessCount} access matrix entries`);

  const insertLog = db.prepare(`
    INSERT INTO activity_log (id, timestamp, type, severity, user, department, description, details)
    VALUES (@id, @timestamp, @type, @severity, @user, @department, @description, @details)
  `);
  for (const l of AppData.activityLog) {
    insertLog.run(l);
  }
  console.log(`  [+] ${AppData.activityLog.length} activity log entries`);



  const insertStage = db.prepare(`
    INSERT INTO lifecycle_stages (id, name, nameTr, icon, description, descriptionTr, policies, metrics)
    VALUES (@id, @name, @nameTr, @icon, @description, @descriptionTr, @policies, @metrics)
  `);
  for (const s of AppData.lifecycleStages) {
    insertStage.run({
      ...s,
      policies: JSON.stringify(s.policies || []),
      metrics: JSON.stringify(s.metrics || {})
    });
  }
  console.log(`  [+] ${AppData.lifecycleStages.length} lifecycle stages`);

  const insertKeyword = db.prepare(`
    INSERT INTO classification_keywords (level, keyword) VALUES (@level, @keyword)
  `);
  let kwCount = 0;
  for (const [level, keywords] of Object.entries(AppData.classificationKeywords)) {
    for (const kw of keywords) {
      insertKeyword.run({ level, keyword: kw });
      kwCount++;
    }
  }
  console.log(`  [+] ${kwCount} classification keywords`);
});

try {
  seed();
  console.log('\n[Seed] Database seeded successfully!');
} catch (err) {
  console.error('[Seed] Error:', err.message);
  process.exit(1);
} finally {
  db.close();
}
