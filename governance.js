/**
 * governance.js
 * Contains the Risk and Classification engines. Computes organizational risk
 * matrices, document coverage metrics, and defines risk policies.
 */

window.Governance = {};

window.Governance.ClassificationEngine = {

  classify(text) {
    if (!text || typeof text !== 'string') {
      return { level: 'Public', confidence: 0.5, matchedKeywords: [], reasoning: 'Metin sağlanmadı — varsayılan Public sınıflandırması' };
    }

    const kw = window.AppData.classificationKeywords;
    const lower = text.toLowerCase();

    const matchLevel = (keywords) =>
      keywords.filter(k => lower.includes(k.toLowerCase()));

    const restrictedHits   = matchLevel(kw.restricted);
    const confidentialHits = matchLevel(kw.confidential);
    const internalHits     = matchLevel(kw.internal);
    const publicHits       = matchLevel(kw.public);

    const scores = {
      Restricted:   restrictedHits.length   * 4,
      Confidential: confidentialHits.length * 3,
      Internal:     internalHits.length     * 2,
      Public:       publicHits.length       * 1
    };

    const totalMatches = restrictedHits.length + confidentialHits.length + internalHits.length + publicHits.length;

    let level = 'Public';
    let maxScore = 0;
    for (const [lvl, score] of Object.entries(scores)) {
      if (score > maxScore) {
        maxScore = score;
        level = lvl;
      }
    }

    const wordCount = text.split(/\s+/).length;
    const density = totalMatches / Math.max(wordCount, 1);
    const confidence = Math.min(0.99, 0.4 + density * 30 + (maxScore / 20));

    const allMatched = [...restrictedHits, ...confidentialHits, ...internalHits, ...publicHits];

    const reasonParts = [];
    if (restrictedHits.length)   reasonParts.push(`Restricted anahtar kelimeler (${restrictedHits.length}): ${restrictedHits.join(', ')}`);
    if (confidentialHits.length) reasonParts.push(`Confidential anahtar kelimeler (${confidentialHits.length}): ${confidentialHits.join(', ')}`);
    if (internalHits.length)     reasonParts.push(`Internal anahtar kelimeler (${internalHits.length}): ${internalHits.join(', ')}`);
    if (publicHits.length)       reasonParts.push(`Public anahtar kelimeler (${publicHits.length}): ${publicHits.join(', ')}`);

    return {
      level,
      confidence: Math.round(confidence * 100) / 100,
      matchedKeywords: allMatched,
      reasoning: reasonParts.length ? reasonParts.join(' | ') : 'Anahtar kelime eşleşmesi bulunamadı — varsayılan Public'
    };
  },

  getStats() {
    const docs = window.AppData.documents;
    const stats = { Public: 0, Internal: 0, Confidential: 0, Restricted: 0, total: docs.length, piiCount: 0 };
    docs.forEach(d => {
      stats[d.classification]++;
      if (d.piiDetected) stats.piiCount++;
    });
    return stats;
  },

  getDepartmentStats() {
    const docs = window.AppData.documents;
    const result = {};
    window.AppData.departments.forEach(dept => {
      result[dept.id] = { Public: 0, Internal: 0, Confidential: 0, Restricted: 0, total: 0 };
    });
    docs.forEach(d => {
      if (!result[d.department]) {
        result[d.department] = { Public: 0, Internal: 0, Confidential: 0, Restricted: 0, total: 0 };
      }
      result[d.department][d.classification]++;
      result[d.department].total++;
    });
    return result;
  }
};


window.Governance.DLPEngine = {

  evaluateDocument(doc) {
    const policies = window.AppData.dlpPolicies.filter(p => p.enabled);
    const violations = [];

    policies.forEach(policy => {
      let triggered = false;
      let reason = '';

      if (policy.scope !== 'All' && policy.scope !== doc.department) return;

      switch (policy.id) {
        case 'DLP001':
          if (doc.classification === 'Confidential' || doc.classification === 'Restricted') {
            triggered = true;
            reason = `Belge sınıflandırması (${doc.classification}) USB transferi için uygun değil`;
          }
          break;

        case 'DLP002':
          if (doc.piiDetected) {
            triggered = true;
            reason = 'PII içerikli belge e-posta eki olarak gönderildiğinde şifreleme gerekir';
          }
          break;

        case 'DLP003':
          if (doc.classification === 'Restricted') {
            triggered = true;
            reason = 'Restricted belgeler onaysız bulut hizmetlerine yüklenemez';
          }
          break;

        case 'DLP004':
          if (doc.piiDetected && doc.tags.some(t => t.toLowerCase().includes('kimlik') || t.toLowerCase().includes('tckn'))) {
            triggered = true;
            reason = 'TCKN kalıbı içeren belge tespit edildi';
          }
          break;

        case 'DLP005':
          if (doc.classification === 'Restricted') {
            triggered = true;
            reason = 'Restricted sınıflandırmalı belgeler ek yetkilendirme gerektirir';
          }
          break;

        case 'DLP006':
          if (doc.classification === 'Restricted') {
            triggered = true;
            reason = 'Restricted belgeler yalnızca güvenli yazıcılarda yazdırılabilir';
          }
          break;

        case 'DLP009':
          if (doc.tags.some(t => t.toLowerCase().includes('kredi kartı') || t.toLowerCase().includes('credit card'))) {
            triggered = true;
            reason = 'Kredi kartı bilgisi içeren belge tespit edildi';
          }
          break;

        case 'DLP010':
          if (doc.tags.some(t => t.toLowerCase().includes('iban'))) {
            triggered = true;
            reason = 'IBAN bilgisi içeren belge — dış iletişimde maskeleme gerekir';
          }
          break;

        case 'DLP011':
          if (doc.tags.some(t => ['sözleşme','NDA','contract'].includes(t))) {
            triggered = true;
            reason = 'Sözleşme içerikli belgenin dış paylaşımı onay gerektirir';
          }
          break;

        case 'DLP012':
          if (doc.tags.some(t => ['şifre','password','erişim'].includes(t)) && doc.classification === 'Restricted') {
            triggered = true;
            reason = 'Kimlik bilgisi/şifre içeren belge sızıntı riski taşır';
          }
          break;

        case 'DLP013':
          if (doc.tags.some(t => t.toLowerCase().includes('bordro') || t.toLowerCase().includes('maaş'))) {
            triggered = true;
            reason = 'Bordro verileri yalnızca yetkili HR personeli tarafından erişilebilir';
          }
          break;

        default:
          if (doc.piiDetected && (doc.classification === 'Confidential' || doc.classification === 'Restricted')) {
            triggered = true;
            reason = `Genel DLP kontrolü — PII + ${doc.classification} sınıflandırma eşleşmesi`;
          }
          break;
      }

      if (triggered) {
        violations.push({
          policyId: policy.id,
          policyName: policy.name,
          action: policy.action,
          reason
        });
      }
    });

    return {
      violations,
      allowed: violations.filter(v => v.action === 'Block').length === 0
    };
  },

  getPolicyStats() {
    return window.AppData.dlpPolicies.map(p => ({
      id: p.id,
      name: p.name,
      type: p.type,
      enabled: p.enabled,
      violations30d: p.violations30d,
      falsePositiveRate: p.falsePositiveRate,
      effectiveness: Math.round((1 - p.falsePositiveRate) * 100),
      action: p.action
    }));
  },

  getViolationsByDepartment() {
    const docs = window.AppData.documents;
    const result = {};
    window.AppData.departments.forEach(dept => {
      result[dept.id] = { total: 0, Block: 0, Encrypt: 0, Alert: 0, Quarantine: 0, Log: 0, Educate: 0 };
    });

    docs.forEach(doc => {
      const eval_ = this.evaluateDocument(doc);
      if (eval_.violations.length > 0) {
        const deptKey = doc.department;
        if (!result[deptKey]) result[deptKey] = { total: 0, Block: 0, Encrypt: 0, Alert: 0, Quarantine: 0, Log: 0, Educate: 0 };
        result[deptKey].total += eval_.violations.length;
        eval_.violations.forEach(v => {
          if (result[deptKey][v.action] !== undefined) {
            result[deptKey][v.action]++;
          }
        });
      }
    });

    return result;
  },

  getViolationsBySeverity() {
    const docs = window.AppData.documents;
    const severity = { critical: 0, high: 0, medium: 0, low: 0 };
    const actionSeverity = {
      Block: 'critical',
      Quarantine: 'high',
      Encrypt: 'medium',
      Alert: 'medium',
      Log: 'low',
      Educate: 'low'
    };

    docs.forEach(doc => {
      const eval_ = this.evaluateDocument(doc);
      eval_.violations.forEach(v => {
        const sev = actionSeverity[v.action] || 'low';
        severity[sev]++;
      });
    });

    return severity;
  }
};


window.Governance.AccessControl = {

  checkPermission(role, classification, action) {
    const perms = window.AppData.accessMatrix.permissions;
    if (!perms[role] || !perms[role][classification]) return false;
    return !!perms[role][classification][action];
  },

  getOverPrivileged() {
    const perms = window.AppData.accessMatrix.permissions;
    const issues = [];

    const roleExpected = {
      Executive:  'Restricted',
      Manager:    'Confidential',
      Analyst:    'Internal',
      Specialist: 'Internal',
      Intern:     'Public',
      Auditor:    'Internal',   
      IT_Admin:   'Restricted'  
    };

    const classOrder = { Public: 0, Internal: 1, Confidential: 2, Restricted: 3 };

    Object.entries(perms).forEach(([role, classPerms]) => {
      Object.entries(classPerms).forEach(([cls, perm]) => {
        if (role === 'IT_Admin' && cls === 'Restricted' && perm.delete) {
          issues.push({
            role,
            issue: 'IT_Admin Restricted belgeler üzerinde silme yetkisine sahip — ayrıcalık yükseltme riski',
            classification: cls,
            permissions: { ...perm }
          });
        }
        if (role === 'Intern' && (perm.write || perm.delete || perm.share)) {
          issues.push({
            role,
            issue: `Intern rolü ${cls} seviyesinde beklenenin üzerinde yetkiye sahip`,
            classification: cls,
            permissions: { ...perm }
          });
        }
        if (['Analyst', 'Specialist'].includes(role) && cls === 'Confidential' && perm.write) {
          issues.push({
            role,
            issue: `${role} rolü Confidential belgeler üzerinde yazma yetkisine sahip`,
            classification: cls,
            permissions: { ...perm }
          });
        }
        if (role === 'Manager' && cls === 'Confidential' && perm.share) {
          issues.push({
            role,
            issue: 'Manager rolü Confidential belgeleri paylaşabilir — veri sızıntı riski',
            classification: cls,
            permissions: { ...perm }
          });
        }
      });
    });

    return issues;
  },

  getSoDConflicts() {
    const employees = window.AppData.employees;
    const conflicts = [];

    const itAdmins = employees.filter(e => e.role === 'IT_Admin').map(e => e.name);
    const auditors = employees.filter(e => e.role === 'Auditor').map(e => e.name);

    const hrManagers = employees.filter(e => e.role === 'Manager' && e.department === 'HR');
    hrManagers.forEach(m => {
      if (m.accessLevel === 'Restricted') {
        conflicts.push({
          conflict: 'HR Yöneticisi — Finansal Veri Erişimi',
          roles: [m.name],
          description: `${m.name} (HR Manager) Restricted erişim seviyesine sahip — bordro ve finansal veri erişimi ayrılmalı`
        });
      }
    });

    const itAdminEmployees = employees.filter(e => e.role === 'IT_Admin');
    const docs = window.AppData.documents;
    itAdminEmployees.forEach(admin => {
      const ownedRestricted = docs.filter(d => d.owner === admin.id && d.classification === 'Restricted' && d.department !== 'IT');
      if (ownedRestricted.length > 0) {
        conflicts.push({
          conflict: 'IT Admin — İş Verisi Sahipliği',
          roles: [admin.name],
          description: `${admin.name} (IT_Admin) IT dışı departmana ait ${ownedRestricted.length} Restricted belgenin sahibi — görevler ayrımı ihlali`
        });
      }
    });

    conflicts.push({
      conflict: 'Executive Tam Yetki — Onay Atlama Riski',
      roles: employees.filter(e => e.role === 'Executive').map(e => e.name),
      description: 'Executive rolü Confidential ve altı tüm belgelerde CRUD yetkisine sahip — onay mekanizmaları atlanabilir'
    });

    conflicts.push({
      conflict: 'IT Admin — Sınırsız Erişim',
      roles: itAdmins,
      description: 'IT_Admin rolü tüm sınıflandırma seviyelerinde tam CRUD yetkisine sahip — denetim ve yönetim ayrılmalı'
    });

    return conflicts;
  },

  getAccessStats() {
    const perms = window.AppData.accessMatrix.permissions;
    const actions = ['read', 'write', 'delete', 'share'];
    const roleStats = {};
    let totalPermissions = 0;
    const restrictedAccessRoles = [];

    Object.entries(perms).forEach(([role, classPerms]) => {
      roleStats[role] = { read: 0, write: 0, delete: 0, share: 0, total: 0 };
      Object.entries(classPerms).forEach(([cls, perm]) => {
        actions.forEach(action => {
          if (perm[action]) {
            roleStats[role][action]++;
            roleStats[role].total++;
            totalPermissions++;
          }
        });
      });
      if (perms[role].Restricted && perms[role].Restricted.read) {
        restrictedAccessRoles.push(role);
      }
    });

    const classificationAccessCount = {};
    ['Public', 'Internal', 'Confidential', 'Restricted'].forEach(cls => {
      classificationAccessCount[cls] = 0;
      Object.values(perms).forEach(classPerms => {
        actions.forEach(action => {
          if (classPerms[cls] && classPerms[cls][action]) {
            classificationAccessCount[cls]++;
          }
        });
      });
    });

    return { roleStats, classificationAccessCount, totalPermissions, restrictedAccessRoles };
  }
};


window.Governance.RiskEngine = {

  calculateWeightedScore(risk) {
    const sensitivity   = risk.impact;                                                    
    const accessibility = Math.min(5, Math.ceil(risk.likelihood * 1.1));                  
    const regulatory    = (risk.category === 'Compliance') ? 5 : (risk.category === 'Data_Exposure' ? 4 : 3);
    const volume        = Math.min(5, Math.ceil(risk.inherentScore / 5));                 
    const age           = (risk.status === 'Open') ? 4 : (risk.status === 'Accepted' ? 3 : 2);

    const weightedScore = (
      sensitivity   * 0.35 +
      accessibility * 0.25 +
      regulatory    * 0.20 +
      volume        * 0.10 +
      age           * 0.10
    );

    return {
      weightedScore: Math.round(weightedScore * 100) / 100,
      factors: { sensitivity, accessibility, regulatory, volume, age }
    };
  },

  getRiskMatrix() {
    const matrix = [];
    for (let l = 0; l < 5; l++) {
      matrix[l] = [];
      for (let i = 0; i < 5; i++) {
        matrix[l][i] = { risks: [], count: 0 };
      }
    }

    window.AppData.riskRegister.forEach(risk => {
      const l = risk.likelihood - 1;
      const i = risk.impact - 1;
      matrix[l][i].risks.push({ id: risk.id, title: risk.title, score: risk.inherentScore });
      matrix[l][i].count++;
    });

    return matrix;
  },

  getRisksByCategory() {
    const result = {};
    window.AppData.riskRegister.forEach(risk => {
      if (!result[risk.category]) {
        result[risk.category] = { risks: [], count: 0, totalScore: 0 };
      }
      result[risk.category].risks.push(risk);
      result[risk.category].count++;
      result[risk.category].totalScore += risk.inherentScore;
    });

    Object.values(result).forEach(cat => {
      cat.avgScore = Math.round((cat.totalScore / cat.count) * 10) / 10;
      delete cat.totalScore;
    });

    return result;
  },

  getRisksBySTRIDE() {
    const result = {};
    const strideLabels = {
      Spoofing: 'Spoofing (Kimlik Sahteciliği)',
      Tampering: 'Tampering (Veri Değiştirme)',
      Repudiation: 'Repudiation (İnkâr)',
      Information_Disclosure: 'Information Disclosure (Bilgi İfşası)',
      Denial_of_Service: 'Denial of Service (Hizmet Engelleme)',
      Elevation_of_Privilege: 'Elevation of Privilege (Yetki Yükseltme)'
    };

    window.AppData.riskRegister.forEach(risk => {
      const key = risk.strideThreat;
      if (!result[key]) {
        result[key] = { label: strideLabels[key] || key, risks: [], count: 0, totalScore: 0 };
      }
      result[key].risks.push(risk);
      result[key].count++;
      result[key].totalScore += risk.inherentScore;
    });

    Object.values(result).forEach(cat => {
      cat.avgScore = Math.round((cat.totalScore / cat.count) * 10) / 10;
      delete cat.totalScore;
    });

    return result;
  },

  getOverallRiskScore() {
    const risks = window.AppData.riskRegister;
    let inherentSum = 0, residualSum = 0, openCount = 0, mitigatedCount = 0, criticalCount = 0;

    risks.forEach(r => {
      inherentSum += r.inherentScore;
      residualSum += r.residualScore;
      if (r.status === 'Open') openCount++;
      if (r.status === 'Mitigated') mitigatedCount++;
      if (r.inherentScore >= 15) criticalCount++;
    });

    const n = risks.length;
    const inherentAvg = Math.round((inherentSum / n / 25 * 5) * 10) / 10;
    const residualAvg = Math.round((residualSum / n / 25 * 5) * 10) / 10;

    const trends = window.AppData.monthlyTrends.riskScore;
    const trend = trends[trends.length - 1] < trends[trends.length - 3] ? 'Improving' : 'Stable';

    return { inherentAvg, residualAvg, openRisks: openCount, mitigatedRisks: mitigatedCount, criticalRisks: criticalCount, trend };
  },

  getDepartmentRiskMap() {
    const risks = window.AppData.riskRegister;
    const result = {};

    window.AppData.departments.forEach(dept => {
      result[dept.id] = { riskCount: 0, totalInherent: 0, totalResidual: 0, maxScore: 0, criticalCount: 0, topRisk: null };
    });

    risks.forEach(r => {
      const d = r.department;
      if (!result[d]) result[d] = { riskCount: 0, totalInherent: 0, totalResidual: 0, maxScore: 0, criticalCount: 0, topRisk: null };
      result[d].riskCount++;
      result[d].totalInherent += r.inherentScore;
      result[d].totalResidual += r.residualScore;
      if (r.inherentScore > result[d].maxScore) {
        result[d].maxScore = r.inherentScore;
        result[d].topRisk = r.title;
      }
      if (r.inherentScore >= 15) result[d].criticalCount++;
    });

    Object.values(result).forEach(dept => {
      dept.avgInherent = dept.riskCount ? Math.round((dept.totalInherent / dept.riskCount) * 10) / 10 : 0;
      dept.avgResidual = dept.riskCount ? Math.round((dept.totalResidual / dept.riskCount) * 10) / 10 : 0;
      delete dept.totalInherent;
      delete dept.totalResidual;
    });

    return result;
  }
};


window.Governance.LifecycleManager = {

  getStageDetails(stageId) {
    const stage = window.AppData.lifecycleStages.find(s => s.id === stageId);
    if (!stage) return null;

    const linkedPolicies = window.AppData.dlpPolicies.filter(p => {
      switch (stageId) {
        case 1: return p.id === 'DLP004' || p.id === 'DLP005';
        case 2: return p.id === 'DLP001' || p.id === 'DLP006';
        case 3: return p.id === 'DLP005' || p.id === 'DLP013';
        case 4: return p.id === 'DLP002' || p.id === 'DLP003' || p.id === 'DLP011' || p.id === 'DLP016';
        case 5: return p.id === 'DLP017';                     
        case 6: return p.id === 'DLP014';                     
        case 7: return p.id === 'DLP007' || p.id === 'DLP015';
        default: return false;
      }
    }).map(p => ({ id: p.id, name: p.name, action: p.action, violations30d: p.violations30d }));

    const riskMapping = {
      1: ['Dark_Data', 'ROT_Data'],
      2: ['Data_Loss', 'Data_Exposure'],
      3: ['Insider_Threat', 'Data_Exposure'],
      4: ['Data_Leakage', 'Third_Party'],
      5: ['ROT_Data', 'Dark_Data'],
      6: ['Compliance'],
      7: ['Compliance', 'Data_Loss']
    };

    const relatedRisks = window.AppData.riskRegister.filter(r =>
      (riskMapping[stageId] || []).includes(r.category)
    ).length;

    return {
      ...stage,
      linkedPolicies,
      relatedRisks,
      policyCount: linkedPolicies.length
    };
  },

  getMaturityScores() {
    const maturityLabels = {
      1: 'Initial',
      2: 'Developing',
      3: 'Defined',
      4: 'Managed',
      5: 'Optimising'
    };

    return window.AppData.lifecycleStages.map(stage => {
      const details = this.getStageDetails(stage.id);
      let maturity = 3;

      if (details.policyCount >= 3) maturity += 1;
      if (details.policyCount >= 5) maturity += 1;

      const openRelatedRisks = window.AppData.riskRegister.filter(r => {
        const cats = {
          1: ['Dark_Data', 'ROT_Data'],
          2: ['Data_Loss', 'Data_Exposure'],
          3: ['Insider_Threat', 'Data_Exposure'],
          4: ['Data_Leakage', 'Third_Party'],
          5: ['ROT_Data', 'Dark_Data'],
          6: ['Compliance'],
          7: ['Compliance', 'Data_Loss']
        };
        return (cats[stage.id] || []).includes(r.category) && r.status === 'Open';
      }).length;

      if (openRelatedRisks >= 3) maturity -= 1;

      maturity = Math.max(1, Math.min(5, maturity));

      return {
        stageId: stage.id,
        stageName: stage.name,
        stageNameTr: stage.nameTr,
        icon: stage.icon,
        maturity,
        maturityLabel: maturityLabels[maturity]
      };
    });
  },

  getGovernanceScorecard() {
    const docs = window.AppData.documents;
    const classStats = window.Governance.ClassificationEngine.getStats();
    const riskScore = window.Governance.RiskEngine.getOverallRiskScore();

    const piiPercent = Math.round((classStats.piiCount / classStats.total) * 100);
    const classifiedPercent = Math.round(((classStats.total - (classStats.Public || 0)) / classStats.total) * 100);

    let totalViolations = 0;
    docs.forEach(d => {
      totalViolations += window.Governance.DLPEngine.evaluateDocument(d).violations.length;
    });

    const kvkkItems = window.AppData.kvkkCompliance;
    const gdprItems = window.AppData.gdprCompliance;
    const kvkkAvgProgress = Math.round(kvkkItems.reduce((s, i) => s + i.progress, 0) / kvkkItems.length);
    const gdprAvgProgress = Math.round(gdprItems.reduce((s, i) => s + i.progress, 0) / gdprItems.length);

    return window.AppData.lifecycleStages.map(stage => {
      const kpis = {};

      switch (stage.id) {
        case 1:
          kpis.classificationRate = classifiedPercent + '%';
          kpis.piiDetectionRate = piiPercent + '%';
          kpis.dailyCreated = stage.metrics.dailyCreated;
          kpis.autoClassified = Math.round(stage.metrics.classifiedAtCreation * 100) + '%';
          break;

        case 2:
          kpis.totalStoredTB = stage.metrics.totalStoredTB + ' TB';
          kpis.encryptedPercent = Math.round(stage.metrics.encryptedPercent * 100) + '%';
          kpis.backupSuccessRate = Math.round(stage.metrics.backupSuccess * 100 * 10) / 10 + '%';
          kpis.residualRiskScore = riskScore.residualAvg;
          break;

        case 3:
          kpis.dailyAccesses = stage.metrics.dailyAccesses;
          kpis.authorizedAccessRate = Math.round(stage.metrics.authorizedPercent * 100) + '%';
          kpis.dlpViolations = totalViolations;
          kpis.avgResponseTime = stage.metrics.avgResponseMs + ' ms';
          break;

        case 4:
          kpis.dailyShares = stage.metrics.dailyShares;
          kpis.externalShares = stage.metrics.externalShares;
          kpis.encryptedShareRate = Math.round(stage.metrics.encryptedShares * 100) + '%';
          kpis.dlpBlockedShares = window.AppData.dlpPolicies.filter(p => p.action === 'Block' && p.enabled).reduce((s, p) => s + p.violations30d, 0);
          break;

        case 5:
          kpis.archivedVolume = stage.metrics.archivedTB + ' TB';
          kpis.retrievalTime = stage.metrics.retrievalTimeSec + ' sn';
          kpis.integrityChecks = stage.metrics.integrityChecks;
          break;

        case 6:
          kpis.avgRetentionYears = stage.metrics.avgRetentionYears;
          kpis.overdueItems = stage.metrics.overdueItems;
          kpis.complianceRate = Math.round(stage.metrics.complianceRate * 100) + '%';
          kpis.kvkkCompliance = kvkkAvgProgress + '%';
          kpis.gdprCompliance = gdprAvgProgress + '%';
          break;

        case 7:
          kpis.monthlyDisposed = stage.metrics.monthlyDisposed;
          kpis.certifiedDisposal = Math.round(stage.metrics.certifiedDisposal * 100) + '%';
          kpis.avgDisposalDays = stage.metrics.avgDisposalDays;
          break;
      }

      return {
        stageId: stage.id,
        stageName: stage.name,
        stageNameTr: stage.nameTr,
        icon: stage.icon,
        kpis
      };
    });
  }
};


window.Governance.ComplianceHelper = {

  getComplianceOverview() {
    const aggregate = (items) => {
      const byStatus = { Compliant: 0, Partial: 0, Non_Compliant: 0, Not_Started: 0 };
      const byCategory = {};
      const byPriority = { Critical: 0, High: 0, Medium: 0, Low: 0 };
      let totalProgress = 0;

      items.forEach(item => {
        byStatus[item.status]++;
        if (!byCategory[item.category]) byCategory[item.category] = { count: 0, avgProgress: 0, totalProgress: 0 };
        byCategory[item.category].count++;
        byCategory[item.category].totalProgress += item.progress;
        byPriority[item.priority]++;
        totalProgress += item.progress;
      });

      Object.values(byCategory).forEach(cat => {
        cat.avgProgress = Math.round(cat.totalProgress / cat.count);
        delete cat.totalProgress;
      });

      return {
        total: items.length,
        averageProgress: Math.round(totalProgress / items.length),
        byStatus,
        byCategory,
        byPriority,
        overdue: items.filter(i => new Date(i.dueDate) < new Date('2026-06-10') && i.status !== 'Compliant').length
      };
    };

    return {
      kvkk: aggregate(window.AppData.kvkkCompliance),
      gdpr: aggregate(window.AppData.gdprCompliance)
    };
  },

  getAtRiskItems() {
    const now = new Date('2026-06-10');
    const items = [];

    const checkItems = (list, framework) => {
      list.forEach(item => {
        if (item.status === 'Compliant') return;
        const due = new Date(item.dueDate);
        const daysRemaining = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
        if (daysRemaining < 60 && item.progress < 80 || daysRemaining < 0) {
          items.push({
            id: item.id,
            framework,
            article: item.article,
            title: item.title,
            titleTr: item.titleTr,
            progress: item.progress,
            dueDate: item.dueDate,
            daysRemaining,
            priority: item.priority,
            status: item.status
          });
        }
      });
    };

    checkItems(window.AppData.kvkkCompliance, 'KVKK');
    checkItems(window.AppData.gdprCompliance, 'GDPR');

    items.sort((a, b) => a.daysRemaining - b.daysRemaining);
    return items;
  }
};


console.log('[Governance] Business logic engine loaded — 5 modules ready (ClassificationEngine, DLPEngine, AccessControl, RiskEngine, LifecycleManager)');
