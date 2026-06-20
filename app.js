/**
 * app.js
 * Main frontend application logic. Handles routing, API integration,
 * login authentication, dashboard KPI updates, and chart rendering.
 */

(function () {
  'use strict';

  const App = {};
  const chartInstances = {};
  let currentSection = 'dashboard';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const el = (tag, attrs = {}, ...children) => {
    const e = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === 'className') e.className = v;
      else if (k === 'dataset') Object.entries(v).forEach(([dk, dv]) => e.dataset[dk] = dv);
      else if (k.startsWith('on')) e.addEventListener(k.slice(2).toLowerCase(), v);
      else e.setAttribute(k, v);
    });
    children.forEach(c => {
      if (typeof c === 'string') e.appendChild(document.createTextNode(c));
      else if (c) e.appendChild(c);
    });
    return e;
  };
  const html = (target, markup) => { if (target) target.innerHTML = markup; };
  const formatNum = n => n != null ? n.toLocaleString('en-US') : '—';
  const pct = (v, t) => t ? Math.round((v / t) * 100) : 0;

  const classificationBadge = level => {
    const map = { Public: 'public', Internal: 'internal', Confidential: 'confidential', Restricted: 'restricted' };
    return `<span class="badge badge--${map[level] || 'public'}">${level}</span>`;
  };
  const severityBadge = sev => {
    const map = { Info: 'low', Warning: 'medium', Critical: 'critical' };
    return `<span class="badge badge--${map[sev] || 'low'}">${sev}</span>`;
  };
  const statusBadge = status => {
    const map = { Compliant: 'public', Partial: 'confidential', Non_Compliant: 'restricted', Not_Started: 'low', Open: 'restricted', Mitigated: 'public', Accepted: 'confidential', Closed: 'low' };
    return `<span class="badge badge--${map[status] || 'low'}">${status.replace(/_/g, ' ')}</span>`;
  };
  const priorityBadge = p => {
    const map = { Critical: 'critical', High: 'high', Medium: 'medium', Low: 'low' };
    return `<span class="badge badge--${map[p] || 'low'}">${p}</span>`;
  };
  const typeBadge = t => {
    const colors = { Endpoint: 'purple', Network: 'cyan', Cloud: 'blue' };
    return `<span class="badge badge--${colors[t] || 'low'}">${t}</span>`;
  };

  function navigate(section) {
    currentSection = section;
    $$('.section').forEach(s => s.classList.remove('active'));
    $$('.nav-item').forEach(n => {
      n.classList.remove('active');
      n.setAttribute('aria-current', 'false');
    });
    const target = $(`#${section}`);
    const nav = $(`.nav-item[data-section="${section}"]`);
    if (target) { target.classList.add('active'); renderSection(section); }
    if (nav) { nav.classList.add('active'); nav.setAttribute('aria-current', 'page'); }
  }

  function initRouter() {
    $$('.nav-item').forEach(item => {
      item.addEventListener('click', e => {
        e.preventDefault();
        const section = item.dataset.section;
        window.location.hash = section;
        navigate(section);
      });
    });
    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.slice(1) || 'dashboard';
      navigate(hash);
    });
    const initial = window.location.hash.slice(1) || 'dashboard';
    navigate(initial);
  }

  const rendered = {};

  function renderSection(section) {
    const renderers = {
      dashboard: renderDashboard,
      classification: renderClassification,
      dlp: renderDLP,
      access: renderAccess,
      compliance: renderCompliance,
      risk: renderRisk,
      lifecycle: renderLifecycle
    };
    if (renderers[section]) renderers[section](!rendered[section]);
    rendered[section] = true;
  }

  function renderDashboard(firstTime) {
    const docs = window.AppData.documents;
    const totalAssets = docs.length;
    const classified = docs.filter(d => d.classification && d.classification !== 'Unclassified').length;
    const coveragePct = pct(classified, totalAssets);
    const violations30d = (window.AppData.activityLog || []).filter(l => l.type === 'DLP_Violation').length;
    const compScore = window.Compliance ? window.Compliance.getOverallScore() : { percentage: 78 };
    const riskScore = window.Governance.RiskEngine.getOverallRiskScore();

    html($('#dashboard-kpis'), `
      <div class="kpi-card" style="--card-accent: var(--accent-blue)">
        <div class="kpi-label">Total Data Assets</div>
        <div class="kpi-value font-mono" data-counter="${totalAssets}">0</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-emerald)">
        <div class="kpi-label">Classification Coverage</div>
        <div class="kpi-value font-mono" data-counter="${coveragePct}" data-suffix="%">0%</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-rose)">
        <div class="kpi-label">DLP Violations (30d)</div>
        <div class="kpi-value font-mono" data-counter="${violations30d}">0</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-purple)">
        <div class="kpi-label">Compliance Score</div>
        <div class="kpi-value font-mono" data-counter="${compScore.percentage || 0}" data-suffix="%">0%</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-amber)">
        <div class="kpi-label">Risk Score</div>
        <div class="kpi-value font-mono">${riskScore.inherentAvg.toFixed(1)} / 5.0</div>
      </div>
    `);
    animateCounters($('#dashboard-kpis'));

    destroyCharts('dashboard');
    const classStats = window.Governance.ClassificationEngine.getStats();
    chartInstances['dashboard-donut'] = window.Charts.DonutChart('chart-classification-donut', [
      { label: 'Public', value: classStats.Public || 0, color: '#2d7a56' },
      { label: 'Internal', value: classStats.Internal || 0, color: '#2c6fba' },
      { label: 'Confidential', value: classStats.Confidential || 0, color: '#a67c2e' },
      { label: 'Restricted', value: classStats.Restricted || 0, color: '#9e2a20' }
    ], { centerText: `${totalAssets}`, centerSubText: 'Total Assets' });

    const typeStats = {};
    docs.forEach(d => { typeStats[d.type] = (typeStats[d.type] || 0) + 1; });
    const typeColors = { Email: '#2c6fba', PDF: '#9e2a20', Presentation: '#a67c2e', Chat: '#5c4f8a', Spreadsheet: '#2d7a56', Image: '#3d7f8e', Video: '#8a8f9a' };
    chartInstances['dashboard-types'] = window.Charts.BarChart('chart-data-types', {
      labels: Object.keys(typeStats),
      datasets: [{ label: 'Documents', values: Object.values(typeStats), color: Object.keys(typeStats).map(t => typeColors[t] || '#2c6fba') }]
    }, { horizontal: false });

    const deptRisk = window.Governance.RiskEngine.getDepartmentRiskMap();
      const deptNames = Object.keys(deptRisk);
      const riskCategories = ['Data_Exposure', 'Data_Leakage', 'Compliance', 'Insider_Threat'];
      const heatValues = deptNames.map(d => {
        return riskCategories.map(c => {
          return window.AppData.riskRegister.filter(r => r.department === d && r.category === c).length;
        });
      });
      chartInstances['dashboard-heatmap'] = window.Charts.HeatMap('chart-dept-heatmap', {
        rows: deptNames,
        cols: riskCategories.map(c => c.replace(/_/g, ' ')),
        values: heatValues
      }, {});

    renderActivityFeed();
  }

  function renderActivityFeed() {
    const feed = $('#activity-feed');
    if (!feed) return;
    const logs = window.AppData.activityLog
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 20);

    html(feed, logs.map((log, i) => {
      const sevClass = { Info: 'info', Warning: 'warning', Critical: 'critical' };
      const time = new Date(log.timestamp);
      const timeStr = time.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' ' + time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      return `
        <div class="activity-item animate-slideUp" style="animation-delay: ${i * 50}ms">
          <div class="activity-severity activity-severity--${sevClass[log.severity] || 'info'}"></div>
          <div class="activity-content">
            <div class="activity-description">${log.description}</div>
            <div class="activity-meta">
              <span class="activity-user">${log.user || 'System'}</span>
              <span class="activity-dept">${log.department || ''}</span>
              <span class="activity-time">${timeStr}</span>
            </div>
          </div>
          ${severityBadge(log.severity)}
        </div>`;
    }).join(''));
  }

  function renderClassification(firstTime) {
    const docs = window.AppData.documents;
    const stats = window.Governance.ClassificationEngine.getStats();
    const total = docs.length;
    const piiDocs = docs.filter(d => d.piiDetected).length;
    const restricted = stats.Restricted || 0;

    html($('#classification-kpis'), `
      <div class="kpi-card" style="--card-accent: var(--accent-blue)">
        <div class="kpi-label">Total Documents</div>
        <div class="kpi-value font-mono" data-counter="${total}">0</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-emerald)">
        <div class="kpi-label">Classified</div>
        <div class="kpi-value font-mono" data-counter="${pct(total - (stats.Unclassified || 0), total)}" data-suffix="%">0%</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-rose)">
        <div class="kpi-label">PII Detected</div>
        <div class="kpi-value font-mono" data-counter="${piiDocs}">0</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-amber)">
        <div class="kpi-label">Restricted Items</div>
        <div class="kpi-value font-mono" data-counter="${restricted}">0</div>
      </div>
    `);
    animateCounters($('#classification-kpis'));

    if (firstTime) {
      const btn = $('#classify-btn');
      if (btn) btn.addEventListener('click', runClassifier);
    }

    destroyCharts('classification');
    const deptStats = window.Governance.ClassificationEngine.getDepartmentStats();
    const deptLabels = Object.keys(deptStats);
    chartInstances['class-dist'] = window.Charts.StackedBar('chart-class-dist', {
      labels: deptLabels,
      datasets: [
        { label: 'Public', values: deptLabels.map(d => deptStats[d]?.Public || 0), color: '#2d7a56' },
        { label: 'Internal', values: deptLabels.map(d => deptStats[d]?.Internal || 0), color: '#2c6fba' },
        { label: 'Confidential', values: deptLabels.map(d => deptStats[d]?.Confidential || 0), color: '#a67c2e' },
        { label: 'Restricted', values: deptLabels.map(d => deptStats[d]?.Restricted || 0), color: '#9e2a20' }
      ]
    }, { percentage: true });

    renderDocTable(docs);

    if (firstTime) {
      const search = $('#doc-search');
      if (search) search.addEventListener('input', e => {
        const q = e.target.value.toLowerCase();
        const filtered = docs.filter(d =>
          d.name.toLowerCase().includes(q) ||
          d.type.toLowerCase().includes(q) ||
          d.classification.toLowerCase().includes(q) ||
          d.department.toLowerCase().includes(q) ||
          (d.owner && d.owner.toLowerCase().includes(q))
        );
        renderDocTable(filtered);
      });

      const addBtn = $('#add-doc-btn');
      if (addBtn) addBtn.addEventListener('click', showAddDocModal);
    }
  }

  function showAddDocModal() {
    showModal('Add New File', `
      <div class="form-group">
        <label class="form-label">File Name</label>
        <input type="text" class="form-input" id="new-doc-name" placeholder="e.g., Q3_Financial_Report.xlsx">
      </div>
      <div class="form-group">
        <label class="form-label">File Type</label>
        <select class="form-select" id="new-doc-type">
          <option value="Spreadsheet">Spreadsheet</option><option value="PDF">PDF</option>
          <option value="Presentation">Presentation</option><option value="Text">Text</option>
          <option value="Image">Image</option><option value="Email">Email</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Department</label>
        <select class="form-select" id="new-doc-dept">
          <option value="FIN">Finance (FIN)</option><option value="HR">HR</option>
          <option value="IT">IT</option><option value="LEGAL">Legal</option>
          <option value="EXEC">Executive</option><option value="MKT">Marketing</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Classification Level</label>
        <select class="form-select" id="new-doc-class">
          <option value="Public">Public</option><option value="Internal">Internal</option>
          <option value="Confidential">Confidential</option><option value="Restricted">Restricted</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Owner</label>
        <input type="text" class="form-input" id="new-doc-owner" value="${JSON.parse(sessionStorage.getItem('sentinel_user') || '{}').id || ''}" placeholder="e.g., E001">
      </div>
      <div class="form-group">
        <label class="form-label">Size (KB)</label>
        <input type="number" class="form-input" id="new-doc-size" value="1024" min="1">
      </div>
      <button class="btn btn--primary mt-md" id="save-doc-btn">Add File</button>
    `);

    setTimeout(() => {
      const saveBtn = $('#save-doc-btn');
      if (saveBtn) {
        saveBtn.addEventListener('click', async () => {
          const name = $('#new-doc-name').value.trim();
          const type = $('#new-doc-type').value;
          const dept = $('#new-doc-dept').value;
          const cls = $('#new-doc-class').value;
          const owner = $('#new-doc-owner').value.trim() || 'System';
          const size = parseInt($('#new-doc-size').value, 10) || 1024;
          
          if (!name) return alert('File name is required.');

          try {
            const resp = await fetch((window.API_BASE || '') + '/api/documents', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name, type, classification: cls, department: dept, owner, size: size * 1024, tags: [] })
            });
            const newDoc = await resp.json();
            window.AppData.documents.push(newDoc);
          } catch (err) {
            console.error('[API] Failed to save document:', err);
            const docs = window.AppData.documents;
            const newId = 'DOC' + (docs.length + 1).toString().padStart(3, '0');
            docs.push({ id: newId, name, type, department: dept, classification: cls, owner, size: size * 1024, createdDate: new Date().toISOString().split('T')[0], tags: [] });
          }

          closeModal();
          
          renderClassification(false);
          renderDashboard(false);
        });
      }
    }, 50);
  }

  function runClassifier() {
    const input = $('#classify-input');
    const result = $('#classify-result');
    if (!input || !result) return;
    const text = input.value.trim();
    if (!text) {
      html(result, '<p class="text-amber">Please enter some text to classify.</p>');
      return;
    }

    const piiPatterns = [
      { name: 'TCKN (Turkish ID)', regex: /\b[1-9]\d{10}\b/g, level: 'Restricted', message: 'T.C. Identity Number' },
      { name: 'Credit Card (PAN)', regex: /\b(?:\d[ -]*?){13,16}\b/g, level: 'Restricted', message: 'Credit Card Number' },
      { name: 'IBAN (Turkey)', regex: /\bTR\d{2}[A-Z0-9]{22}\b/gi, level: 'Confidential', message: 'IBAN (TR)' },
      { name: 'API Key / Password', regex: /(password|passwd|pwd|api_key|secret|token)\s*[:=]\s*['"]?([a-zA-Z0-9!@#$%^&*()-_=+]+)/gi, level: 'Restricted', message: 'Exposed Credentials / Keys' }
    ];

    const keywords = (window.AppData && window.AppData.classificationKeywords) || {
      restricted: ['TCKN', 'T.C. Kimlik', 'kimlik numarasi', 'IBAN', 'kredi karti', 'credit card', 'SSN', 'password', 'sifre', 'gizli', 'sir', 'trade secret', 'top secret', 'restricted', 'son derece gizli', 'nufus cuzdani', 'pasaport numarasi', 'biyometrik', 'biometric', 'saglik raporu', 'health record'],
      confidential: ['musteri', 'customer', 'maas', 'salary', 'butce', 'budget', 'finansal', 'financial', 'sozlesme', 'contract', 'NDA', 'internal only', 'confidential', 'gizlilik', 'bordro', 'payroll', 'denetim', 'audit', 'patent', 'strateji', 'strategy', 'fiyat', 'price', 'M&A', 'birlesme', 'satin alma'],
      internal: ['toplanti', 'meeting', 'proje', 'project', 'plan', 'taslak', 'draft', 'internal', 'rapor', 'report', 'not', 'note', 'egitim', 'training', 'sprint', 'envanter', 'inventory', 'politika', 'policy', 'prosedur', 'procedure'],
      public: ['basin', 'press', 'duyuru', 'announcement', 'tanitim', 'marketing', 'blog', 'haber', 'news', 'acik kaynak', 'open source', 'public', 'kamuoyu', 'sosyal medya', 'social media', 'reklam', 'advertisement']
    };

    let matchedKeywords = [];
    let detectedLevel = 'Public';
    let reasoning = 'No sensitive or restricted keywords detected. Content is deemed safe.';
    
    let regexMatchCount = 0;
    let highestRegexLevel = 'Public';

    piiPatterns.forEach(pattern => {
      pattern.regex.lastIndex = 0;
      let match;
      let count = 0;
      while ((match = pattern.regex.exec(text)) !== null) {
        count++;
        regexMatchCount++;
      }
      if (count > 0) {
        matchedKeywords.push(pattern.message);
        if (pattern.level === 'Restricted') {
          highestRegexLevel = 'Restricted';
        } else if (pattern.level === 'Confidential' && highestRegexLevel !== 'Restricted') {
          highestRegexLevel = 'Confidential';
        }
      }
    });

    const lowerText = text.toLowerCase();
    const words = text.split(/\s+/).filter(w => w.length > 0);
    const wordCount = words.length || 1;
    let keywordMatchCount = 0;

    let levelCounts = { restricted: 0, confidential: 0, internal: 0, public: 0 };

    Object.entries(keywords).forEach(([level, list]) => {
      list.forEach(kw => {
        const kwLower = kw.toLowerCase();
        if (lowerText.includes(kwLower)) {
          let pos = lowerText.indexOf(kwLower);
          let occurrences = 0;
          while (pos !== -1) {
            occurrences++;
            pos = lowerText.indexOf(kwLower, pos + 1);
          }
          if (occurrences > 0) {
            levelCounts[level] += occurrences;
            keywordMatchCount += occurrences;
            if (!matchedKeywords.includes(kw)) {
              matchedKeywords.push(kw);
            }
          }
        }
      });
    });

    if (highestRegexLevel === 'Restricted' || levelCounts.restricted > 0) {
      detectedLevel = 'Restricted';
      reasoning = 'Critical DLP Violation: Bank card number, national ID (TCKN), exposed credentials, or top-secret keywords detected. Handling sensitive payment or identity data outside of secure environments is prohibited.';
    } else if (highestRegexLevel === 'Confidential' || levelCounts.confidential > 0) {
      detectedLevel = 'Confidential';
      reasoning = 'Confidential Data Detected: Customer information, payrolls, contracts, or credentials found. Access restricted to authorized personnel.';
    } else if (levelCounts.internal > 0) {
      detectedLevel = 'Internal';
      reasoning = 'Internal Document: General operational content, internal projects, drafts, or internal procedures identified. Not for public distribution.';
    } else {
      detectedLevel = 'Public';
      reasoning = 'No sensitive or restricted keywords detected. Content is deemed safe for public access.';
    }

    const totalMatches = regexMatchCount + keywordMatchCount;
    const keywordDensity = totalMatches / wordCount;
    
    const weightMap = { Public: 2, Internal: 4, Confidential: 6, Restricted: 8 };
    const maxWeightedScore = weightMap[detectedLevel];
    
    let confidenceVal = 0.4 + (keywordDensity * 30) + (maxWeightedScore / 20);
    if (totalMatches === 0 && detectedLevel === 'Public') {
      confidenceVal = 0.95;
    }
    const confidence = Math.round(Math.min(0.99, confidenceVal) * 100);

    const colorMap = { Public: 'emerald', Internal: 'blue', Confidential: 'amber', Restricted: 'rose' };
    const color = colorMap[detectedLevel] || 'blue';

    html(result, `
      <div class="classification-result animate-scaleIn">
        <div class="classification-result-header">
          <div class="classification-level badge badge--${color.toLowerCase() === 'emerald' ? 'public' : color.toLowerCase() === 'blue' ? 'internal' : color.toLowerCase() === 'amber' ? 'confidential' : 'restricted'}" style="font-size: 1.1rem; padding: 8px 20px;">
            ${detectedLevel}
          </div>
          <div class="classification-confidence">
            <span class="text-secondary">Confidence:</span>
            <span class="font-mono text-${color}">${confidence}%</span>
          </div>
        </div>
        <div class="mt-md">
          <p class="text-secondary" style="margin-bottom: 8px;"><strong>Reasoning:</strong></p>
          <p>${reasoning}</p>
        </div>
        ${matchedKeywords.length > 0 ? `
          <div class="mt-md">
            <p class="text-secondary" style="margin-bottom: 8px;"><strong>Matched Keywords & Patterns:</strong></p>
            <div class="flex gap-sm" style="flex-wrap: wrap;">
              ${matchedKeywords.slice(0, 15).map(k => `<span class="badge badge--${color.toLowerCase() === 'emerald' ? 'public' : color.toLowerCase() === 'blue' ? 'internal' : color.toLowerCase() === 'amber' ? 'confidential' : 'restricted'}">${k}</span>`).join('')}
              ${matchedKeywords.length > 15 ? `<span class="badge badge--low">+${matchedKeywords.length - 15} more</span>` : ''}
            </div>
          </div>` : ''}
      </div>
    `);
  }

  function renderDocTable(docs) {
    const container = $('#doc-table-container');
    if (!container) return;
    const currentUser = window.AppData.employees?.find(e => e.id === window.AppData.currentUser?.username) || window.AppData.currentUser || { role: 'General', username: '' };
    const isMasterUser = currentUser && (currentUser.role === 'Executive' || currentUser.role === 'Admin' || currentUser.role === 'IT Admin' || currentUser.id === 'E001');

    html(container, `
      <table class="data-table">
        <thead>
          <tr>
            <th>Name</th><th>Type</th><th>Classification</th><th>Department</th>
            <th>Owner</th><th>PII</th><th>Size</th><th>Last Accessed</th>
            ${isMasterUser ? '<th>Actions</th>' : ''}
          </tr>
        </thead>
        <tbody>
          ${docs.map(d => `
            <tr>
              <td class="truncate" style="max-width:200px;" title="${d.name}">${d.name}</td>
              <td>${d.type}</td>
              <td>${classificationBadge(d.classification)}</td>
              <td>${d.department}</td>
              <td>${d.owner || '—'}</td>
              <td>${d.piiDetected ? '<span class="text-rose">●</span>' : '<span class="text-emerald">○</span>'}</td>
              <td class="font-mono">${d.size ? (d.size > 1024 ? (d.size / 1024).toFixed(1) + ' MB' : d.size + ' KB') : '—'}</td>
              <td class="text-secondary">${d.lastAccessed ? new Date(d.lastAccessed).toLocaleDateString() : '—'}</td>
              ${isMasterUser ? `
                <td>
                  <button class="btn btn--sm btn--outline delete-doc-btn" style="color: var(--accent-rose); border-color: var(--accent-rose);" data-doc-id="${d.id}">Delete</button>
                </td>
              ` : ''}
            </tr>`).join('')}
        </tbody>
      </table>
    `);

    if (isMasterUser) {
      $$('.delete-doc-btn', container).forEach(btn => {
        btn.addEventListener('click', async () => {
          const docId = btn.dataset.docId;
          if (!confirm(`Are you sure you want to delete document ${docId}?`)) return;
          try {
            const res = await fetch(`/api/documents/${docId}`, { method: 'DELETE' });
            if (res.ok) await window.loadData();
            else alert('Error deleting document');
          } catch (error) { console.error(error); }
        });
      });
    }
  }

  function renderDLP(firstTime) {
    const policies = window.AppData.dlpPolicies;
    const totalViolations = (window.AppData.activityLog || []).filter(l => l.type === 'DLP_Violation').length;
    const activePolicies = policies.filter(p => p.enabled).length;
    const blocked = policies.filter(p => p.action === 'Block' && p.enabled).length;

    html($('#dlp-kpis'), `
      <div class="kpi-card" style="--card-accent: var(--accent-blue)">
        <div class="kpi-label">Active Policies</div>
        <div class="kpi-value font-mono" data-counter="${activePolicies}">0</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-rose)">
        <div class="kpi-label">Violations (30d)</div>
        <div class="kpi-value font-mono" data-counter="${totalViolations}">0</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-amber)">
        <div class="kpi-label">Block Policies</div>
        <div class="kpi-value font-mono" data-counter="${blocked}">0</div>
      </div>
    `);
    animateCounters($('#dlp-kpis'));

    destroyCharts('dlp');
    const policyStats = window.Governance.DLPEngine.getPolicyStats();
    const actionCounts = {};
    policies.forEach(p => { actionCounts[p.action] = (actionCounts[p.action] || 0) + 1; });
    const actionColors = { Block: '#9e2a20', Encrypt: '#5c4f8a', Alert: '#a67c2e', Quarantine: '#3d7f8e', Log: '#8a8f9a', Educate: '#2d7a56' };
    chartInstances['dlp-effectiveness'] = window.Charts.DonutChart('chart-dlp-effectiveness', 
      Object.entries(actionCounts).map(([k, v]) => ({ label: k, value: v, color: actionColors[k] || '#2c6fba' })),
      { centerText: `${policies.length}`, centerSubText: 'Policies' }
    );

    const typeCounts = {};
    (window.AppData.activityLog || []).filter(l => l.type === 'DLP_Violation').forEach(l => {
      const pIdMatch = l.details.match(/(DLP\\d{3})/);
      const policyId = pIdMatch ? pIdMatch[1] : null;
      const policy = policyId ? policies.find(p => p.id === policyId) : null;
      const pType = policy ? policy.type : 'Endpoint';
      typeCounts[pType] = (typeCounts[pType] || 0) + 1;
    });
    chartInstances['dlp-violations'] = window.Charts.BarChart('chart-dlp-violations', {
      labels: Object.keys(typeCounts),
      datasets: [{ label: 'Violations', values: Object.values(typeCounts), color: ['#5c4f8a', '#3d7f8e', '#2c6fba'] }]
    }, {});

    renderDLPPolicies(policies);

    renderDLPViolations();

    if (firstTime) {
      const addBtn = $('#add-policy-btn');
      if (addBtn) addBtn.addEventListener('click', showAddPolicyModal);
    }
  }

  function renderDLPPolicies(policies) {
    const container = $('#dlp-policies-container');
    if (!container) return;
    const currentUser = window.AppData.employees?.find(e => e.id === window.AppData.currentUser?.username) || window.AppData.currentUser || { role: 'General', username: '' };
    const isMasterUser = currentUser && (currentUser.role === 'Executive' || currentUser.role === 'Admin' || currentUser.role === 'IT Admin' || currentUser.id === 'E001');

    html(container, `
      <div class="grid-2">
        ${policies.map(p => `
          <div class="card" style="padding: var(--space-md); border-left: 3px solid ${p.enabled ? 'var(--accent-emerald)' : 'var(--text-tertiary)'}; position: relative;">
            <div class="flex-between" style="margin-bottom: 8px;">
              <div>
                <strong>${p.name}</strong>
                ${typeBadge(p.type)}
              </div>
              <div style="display: flex; gap: 12px; align-items: center;">
                <label class="toggle">
                  <input type="checkbox" ${p.enabled ? 'checked' : ''} data-policy-id="${p.id}" class="policy-toggle">
                  <span class="toggle-slider"></span>
                </label>
                ${isMasterUser ? `<button class="btn btn--sm btn--outline delete-policy-btn" style="color: var(--accent-rose); border-color: var(--accent-rose); padding: 2px 6px;" data-policy-id="${p.id}">Delete</button>` : ''}
              </div>
            </div>
            <p class="text-secondary" style="font-size: 0.85rem; margin-bottom: 8px;">${p.description}</p>
            <div class="flex gap-sm" style="font-size: 0.8rem;">
              <span>Action: <strong class="text-amber">${p.action}</strong></span>
              <span>Scope: <strong>${p.scope}</strong></span>
              <span>Violations: <strong class="text-rose">${(window.AppData.activityLog || []).filter(l => l.type === 'DLP_Violation' && l.details.includes(p.id)).length}</strong></span>
            </div>
          </div>
        `).join('')}
      </div>
    `);

    $$('.policy-toggle', container).forEach(toggle => {
      toggle.addEventListener('change', async e => {
        const id = e.target.dataset.policyId;
        try {
          const res = await fetch(`/api/dlp-policies/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ enabled: e.target.checked }) });
          if (res.ok) await window.loadData();
        } catch (error) { console.error(error); }
      });
    });

    if (isMasterUser) {
      $$('.delete-policy-btn', container).forEach(btn => {
        btn.addEventListener('click', async () => {
          const policyId = btn.dataset.policyId;
          if (!confirm(`Are you sure you want to delete policy ${policyId}?`)) return;
          try {
            const res = await fetch(`/api/dlp-policies/${policyId}`, { method: 'DELETE' });
            if (res.ok) await window.loadData();
            else alert('Error deleting policy');
          } catch (error) { console.error(error); }
        });
      });
    }
  }

  function renderDLPViolations() {
    const container = $('#dlp-violations-log');
    if (!container) return;
    const violations = window.AppData.activityLog
      .filter(a => a.type === 'DLP_Violation')
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 10);

    html(container, violations.length ? `
      <table class="data-table">
        <thead><tr><th>Time</th><th>Severity</th><th>User</th><th>Department</th><th>Description</th></tr></thead>
        <tbody>
          ${violations.map(v => `
            <tr>
              <td class="font-mono text-secondary">${new Date(v.timestamp).toLocaleString()}</td>
              <td>${severityBadge(v.severity)}</td>
              <td>${v.user || '—'}</td>
              <td>${v.department || '—'}</td>
              <td>${v.description}</td>
            </tr>`).join('')}
        </tbody>
      </table>` : '<div class="empty-state">No recent violations</div>');
  }

  function showAddPolicyModal() {
    showModal('Add DLP Policy', `
      <div class="form-group">
        <label class="form-label">Policy Name</label>
        <input type="text" class="form-input" id="new-policy-name" placeholder="e.g., Block PII in Emails">
      </div>
      <div class="form-group">
        <label class="form-label">Type</label>
        <select class="form-select" id="new-policy-type">
          <option value="Endpoint">Endpoint</option><option value="Network">Network</option><option value="Cloud">Cloud</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Action</label>
        <select class="form-select" id="new-policy-action">
          <option value="Block">Block</option><option value="Encrypt">Encrypt</option><option value="Alert">Alert</option>
          <option value="Quarantine">Quarantine</option><option value="Log">Log</option><option value="Educate">Educate</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Description</label>
        <textarea class="form-input" id="new-policy-desc" rows="3" placeholder="Describe the policy..."></textarea>
      </div>
      <button class="btn btn--primary mt-md" id="save-policy-btn">Save Policy</button>
    `);
    const saveBtn = $('#save-policy-btn');
    if (saveBtn) saveBtn.addEventListener('click', async () => {
      const name = $('#new-policy-name')?.value;
      const type = $('#new-policy-type')?.value;
      const action = $('#new-policy-action')?.value;
      const desc = $('#new-policy-desc')?.value;
      if (!name) return;

      try {
        const resp = await fetch((window.API_BASE || '') + '/api/dlp-policies', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, type, action, description: desc || '', trigger: 'Custom', conditions: [], scope: 'All', enabled: true, violations30d: 0, falsePositiveRate: 0 })
        });
        const newPolicy = await resp.json();
        window.AppData.dlpPolicies.push(newPolicy);
      } catch (err) {
        console.error('[API] Failed to save policy:', err);
        window.AppData.dlpPolicies.push({
          id: 'DLP-' + (window.AppData.dlpPolicies.length + 1).toString().padStart(3, '0'),
          name, type, action, description: desc || '', trigger: 'Custom', conditions: [],
          scope: 'All', enabled: true, violations30d: 0, falsePositiveRate: 0
        });
      }

      closeModal();
      renderDLP(false);
    });
  }

  function renderAccess(firstTime) {
    const matrix = window.AppData.accessMatrix;
    const employees = window.AppData.employees;
    const totalRoles = matrix.roles.length;
    const overPriv = window.Governance.AccessControl.getOverPrivileged();
    const sodConflicts = window.Governance.AccessControl.getSoDConflicts();

    html($('#access-kpis'), `
      <div class="kpi-card" style="--card-accent: var(--accent-blue)">
        <div class="kpi-label">Defined Roles</div>
        <div class="kpi-value font-mono" data-counter="${totalRoles}">0</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-emerald)">
        <div class="kpi-label">Total Users</div>
        <div class="kpi-value font-mono" data-counter="${employees.length}">0</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-amber)">
        <div class="kpi-label">Over-Privileged Roles</div>
        <div class="kpi-value font-mono" data-counter="${overPriv.length}">0</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-rose)">
        <div class="kpi-label">SoD Conflicts</div>
        <div class="kpi-value font-mono" data-counter="${sodConflicts.length}">0</div>
      </div>
    `);
    animateCounters($('#access-kpis'));

    renderAccessMatrix(matrix);
    
    renderEmployeeDirectory(employees);

    destroyCharts('access');
    const roleCounts = {};
    employees.forEach(e => { roleCounts[e.role] = (roleCounts[e.role] || 0) + 1; });
    const roleColors = ['#2c6fba', '#5c4f8a', '#2d7a56', '#a67c2e', '#9e2a20', '#3d7f8e', '#8a8f9a'];
    chartInstances['access-roles'] = window.Charts.DonutChart('chart-users-by-role',
      Object.entries(roleCounts).map(([k, v], i) => ({ label: k.replace(/_/g, ' '), value: v, color: roleColors[i % roleColors.length] })),
      { centerText: `${employees.length}`, centerSubText: 'Users' }
    );

    renderPrivilegeAnalysis(overPriv, sodConflicts);
  }

  function renderAccessMatrix(matrix) {
    const container = $('#access-matrix-container');
    if (!container) return;
    const perms = matrix.permissions;
    const actions = ['read', 'write', 'delete', 'share'];
    const actionSymbols = { read: 'R', write: 'W', delete: 'D', share: 'S' };

    html(container, `
      <table class="data-table">
        <thead>
          <tr>
            <th>Role</th>
            ${matrix.classifications.map(c => `<th>${classificationBadge(c)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${matrix.roles.map(role => `
            <tr>
              <td><strong>${role.replace(/_/g, ' ')}</strong></td>
              ${matrix.classifications.map(cls => {
                const p = perms[role]?.[cls] || {};
                const badges = actions.filter(a => p[a]).map(a =>
                  `<span class="badge badge--${a === 'read' ? 'public' : a === 'write' ? 'internal' : a === 'delete' ? 'restricted' : 'confidential'}" style="font-size:0.7rem;padding:2px 6px;margin:1px;">${actionSymbols[a]}</span>`
                ).join('');
                return `<td>${badges || '<span class="text-tertiary">—</span>'}</td>`;
              }).join('')}
            </tr>`).join('')}
        </tbody>
      </table>
    `);
  }

  function renderEmployeeDirectory(employees) {
    const container = $('#employee-directory-container');
    if (!container) return;

    const currentUser = employees.find(e => e.id === window.AppData.currentUser?.username);
    const isMasterUser = currentUser && (currentUser.role === 'Executive' || currentUser.role === 'Admin' || currentUser.role === 'IT Admin' || currentUser.id === 'E001');

    html(container, `
      ${isMasterUser ? `<div style="margin-bottom: var(--space-md); text-align: right;"><button class="btn btn--sm btn--primary" id="add-employee-btn">[+] Add User</button></div>` : ''}
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Department</th>
            <th>Role</th>
            <th>Access Level</th>
            ${isMasterUser ? '<th>Actions</th>' : ''}
          </tr>
        </thead>
        <tbody>
          ${employees.map(e => `
            <tr>
              <td class="font-mono">${e.id}</td>
              <td><strong>${e.name}</strong></td>
              <td>${e.department}</td>
              <td><span class="badge" style="background:var(--bg-glass); border-color:var(--border-subtle); color:var(--text-secondary);">${e.role}</span></td>
              <td>${classificationBadge(e.accessLevel)}</td>
              ${isMasterUser ? `
                <td style="display: flex; gap: 8px;">
                  <button class="btn btn--sm btn--outline edit-role-btn" data-emp-id="${e.id}" data-emp-name="${e.name}">Edit</button>
                  <button class="btn btn--sm btn--outline delete-emp-btn" style="color: var(--accent-rose); border-color: var(--accent-rose);" data-emp-id="${e.id}">Delete</button>
                </td>
              ` : ''}
            </tr>
          `).join('')}
        </tbody>
      </table>
    `);

    if (isMasterUser) {
      $$('.edit-role-btn', container).forEach(btn => {
        btn.addEventListener('click', async () => {
          const empId = btn.dataset.empId;
          const empName = btn.dataset.empName;
          const newRole = prompt(`Assign new role to ${empName} (${empId}):\n\nOptions: Executive, HR Manager, IT Admin, Sales Lead, Marketing Analyst, General`);
          
          if (!newRole) return;
          
          try {
            const res = await fetch(`/api/employees/${empId}/role`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: newRole }) });
            if (res.ok) await window.loadData();
            else alert('Error updating role');
          } catch (error) { console.error(error); }
        });
      });

      $$('.delete-emp-btn', container).forEach(btn => {
        btn.addEventListener('click', async () => {
          const empId = btn.dataset.empId;
          if (!confirm(`Are you sure you want to delete employee ${empId}?`)) return;
          try {
            const res = await fetch(`/api/employees/${empId}`, { method: 'DELETE' });
            if (res.ok) await window.loadData();
            else alert('Error deleting employee');
          } catch (error) { console.error(error); }
        });
      });

      const addBtn = $('#add-employee-btn');
      if (addBtn) {
        addBtn.addEventListener('click', async () => {
          const name = prompt('Enter Employee Name:');
          if (!name) return;
          const role = prompt('Enter Role (e.g. General, Executive, IT Admin):', 'General');
          const dept = prompt('Enter Department:', 'IT');
          try {
            const res = await fetch('/api/employees', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, role, department: dept }) });
            if (res.ok) await window.loadData();
            else alert('Error adding employee');
          } catch (error) { console.error(error); }
        });
      }
    }
  }

  function renderPrivilegeAnalysis(overPriv, sodConflicts) {
    const container = $('#privilege-analysis');
    if (!container) return;
    html(container, `
      <div style="margin-bottom: var(--space-md);">
        <h4 class="text-amber" style="margin-bottom: 8px;">Over-Privileged Roles (${overPriv.length})</h4>
        ${overPriv.length ? overPriv.map(item => `
          <div class="privilege-item" style="padding: 8px; margin-bottom: 4px; border-left: 3px solid var(--accent-amber); background: var(--bg-glass); border-radius: var(--radius-sm);">
            <strong>${item.role ? item.role.replace(/_/g, ' ') : 'Unknown'}</strong>: ${item.issue || item.reason || ''}
          </div>
        `).join('') : '<p class="text-emerald">No over-privileged roles detected</p>'}
      </div>
      <div>
        <h4 class="text-rose" style="margin-bottom: 8px;">Separation of Duties Conflicts (${sodConflicts.length})</h4>
        ${sodConflicts.length ? sodConflicts.map(item => `
          <div class="privilege-item" style="padding: 8px; margin-bottom: 4px; border-left: 3px solid var(--accent-rose); background: var(--bg-glass); border-radius: var(--radius-sm);">
            <strong>${item.roles ? item.roles.join(', ') : (item.role || 'Unknown')}</strong>: ${item.conflict}
            <div style="font-size: 0.85em; color: var(--text-secondary); margin-top: 4px;">${item.description || ''}</div>
          </div>
        `).join('') : '<p class="text-emerald">No SoD conflicts detected</p>'}
      </div>
    `);
  }

  function renderCompliance(firstTime) {
    if (window.Compliance) window.Compliance.init();

    destroyCharts('compliance');
    const kvkkScore = window.Compliance ? window.Compliance.getKVKKScore() : { percentage: 0 };
    const gdprScore = window.Compliance ? window.Compliance.getGDPRScore() : { percentage: 0 };
    chartInstances['gauge-kvkk'] = window.Charts.GaugeChart('gauge-kvkk', kvkkScore.percentage, 100, { label: 'KVKK', suffix: '%' });
    chartInstances['gauge-gdpr'] = window.Charts.GaugeChart('gauge-gdpr', gdprScore.percentage, 100, { label: 'GDPR', suffix: '%' });

    renderComplianceChecklist('kvkk');
    renderComplianceChecklist('gdpr');
    renderGapAnalysis();
    renderAuditTrail();

    if (firstTime) {
      $$('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
          $$('.tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
          $$('.tab-content').forEach(tc => { tc.classList.remove('active'); tc.setAttribute('aria-hidden', 'true'); });
          tab.classList.add('active');
          tab.setAttribute('aria-selected', 'true');
          const target = $(`#compliance-${tab.dataset.tab === 'gap' ? 'gap' : tab.dataset.tab + '-list'}`);
          if (target) { target.classList.add('active'); target.setAttribute('aria-hidden', 'false'); }
        });
      });
    }
  }

  function renderComplianceChecklist(framework) {
    const containerId = `compliance-${framework}-list`;
    const container = $(`#${containerId}`);
    if (!container) return;
    const items = framework === 'kvkk' ? window.AppData.kvkkCompliance : window.AppData.gdprCompliance;
    if (!items) return;

    html(container, items.map(item => {
      const statusColors = { Compliant: 'emerald', Partial: 'amber', Non_Compliant: 'rose', Not_Started: 'tertiary' };
      const color = statusColors[item.status] || 'tertiary';
      return `
        <div class="checklist-item" data-item-id="${item.id}" data-framework="${framework}">
          <div class="checklist-status checklist-status--${color}"></div>
          <div class="checklist-content">
            <div class="checklist-title">
              <strong>${item.article ? 'Art. ' + item.article + ' — ' : ''}${item.title}</strong>
              ${priorityBadge(item.priority)}
            </div>
            <p class="text-secondary" style="font-size: 0.85rem;">${item.titleTr || item.description}</p>
            <div class="progress-bar mt-sm">
              <div class="progress-bar-fill progress-bar-fill--${color}" style="width: ${item.progress || 0}%"></div>
            </div>
          </div>
          <div class="checklist-actions">
            <select class="form-select" style="width: auto; font-size: 0.8rem;" data-compliance-id="${item.id}" data-compliance-fw="${framework}">
              <option value="Compliant" ${item.status === 'Compliant' ? 'selected' : ''}>Compliant</option>
              <option value="Partial" ${item.status === 'Partial' ? 'selected' : ''}>Partial</option>
              <option value="Non_Compliant" ${item.status === 'Non_Compliant' ? 'selected' : ''}>Non-Compliant</option>
              <option value="Not_Started" ${item.status === 'Not_Started' ? 'selected' : ''}>Not Started</option>
            </select>
          </div>
        </div>`;
    }).join(''));

    $$(`select[data-compliance-fw="${framework}"]`, container).forEach(sel => {
      sel.addEventListener('change', e => {
        const id = e.target.dataset.complianceId;
        const fw = e.target.dataset.complianceFw;
        const newStatus = e.target.value;
        if (window.Compliance) {
          window.Compliance.toggleItem(fw, id, newStatus);
        }
        renderCompliance(false);
      });
    });
  }

  function renderGapAnalysis() {
    const container = $('#compliance-gap');
    if (!container || !window.Compliance) return;
    const gaps = window.Compliance.getGapAnalysis();
    if (!gaps) return;

    const sections = [
      { title: 'Non-Compliant', items: gaps.nonCompliant || [], color: 'rose' },
      { title: 'Partial', items: gaps.partial || [], color: 'amber' },
      { title: 'Not Started', items: gaps.notStarted || [], color: 'tertiary' }
    ];

    html(container, sections.map(section =>
      section.items.length ? `
        <div style="margin-bottom: var(--space-lg);">
          <h4 class="text-${section.color}" style="margin-bottom: var(--space-sm);">${section.title} (${section.items.length})</h4>
          ${section.items.map(item => `
            <div class="card" style="padding: var(--space-md); margin-bottom: var(--space-sm); border-left: 3px solid var(--accent-${section.color});">
              <div class="flex-between">
                <strong>${item.framework?.toUpperCase()} ${item.article ? '— Art. ' + item.article : ''}: ${item.title}</strong>
                ${priorityBadge(item.priority)}
              </div>
              <p class="text-secondary mt-sm" style="font-size: 0.85rem;">${item.remediation || item.description}</p>
            </div>
          `).join('')}
        </div>` : ''
    ).join('') || '<div class="empty-state">All compliance items addressed!</div>');
  }

  function renderAuditTrail() {
    const container = $('#audit-trail');
    if (!container || !window.Compliance) return;
    let logs = window.Compliance.getAuditLog ? window.Compliance.getAuditLog() : [];

    if (!logs.length) {
      const kvkk = window.AppData.kvkkCompliance;
      const gdpr = window.AppData.gdprCompliance;
      logs = [];
      const actions = ['Status updated', 'Evidence uploaded', 'Review completed', 'Assessment initiated', 'Control verified', 'Documentation updated'];
      const baseDate = new Date('2026-06-01');

      kvkk.filter(i => i.status === 'Compliant').slice(0, 4).forEach((item, idx) => {
        logs.push({
          timestamp: new Date(baseDate.getTime() - (idx * 86400000 * 2)).toISOString(),
          action: actions[idx % actions.length],
          details: 'KVKK Art. ' + item.article + ': ' + item.title + ' -- marked as ' + item.status + ' (' + item.progress + '%)'
        });
      });
      gdpr.filter(i => i.status !== 'Compliant').slice(0, 4).forEach((item, idx) => {
        logs.push({
          timestamp: new Date(baseDate.getTime() - ((idx + 4) * 86400000 * 2)).toISOString(),
          action: actions[(idx + 2) % actions.length],
          details: 'GDPR Art. ' + item.article + ': ' + item.title + ' -- current status: ' + item.status + ' (' + item.progress + '%)'
        });
      });
      logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }

    html(container, `
      <table class="data-table">
        <thead><tr><th>Timestamp</th><th>Action</th><th>Details</th></tr></thead>
        <tbody>
          ${logs.slice(0, 20).map(l => `
            <tr>
              <td class="font-mono text-secondary">${new Date(l.timestamp).toLocaleString()}</td>
              <td>${l.action}</td>
              <td>${typeof l.details === 'object' ? (l.details.title ? `<strong>${l.details.title}</strong> changed to ${l.details.newStatus}` : JSON.stringify(l.details)) : l.details}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    `);
  }

  function renderRisk(firstTime) {
    const risks = window.AppData.riskRegister;
    const overallScore = window.Governance.RiskEngine.getOverallRiskScore();
    const criticalRisks = risks.filter(r => r.inherentScore >= 16).length;
    const openRisks = risks.filter(r => r.status === 'Open').length;
    const mitigated = risks.filter(r => r.status === 'Mitigated').length;

    html($('#risk-kpis'), `
      <div class="kpi-card" style="--card-accent: var(--accent-amber)">
        <div class="kpi-label">Overall Risk Score</div>
        <div class="kpi-value font-mono">${overallScore.inherentAvg.toFixed(1)} / 5.0</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-rose)">
        <div class="kpi-label">Critical Risks</div>
        <div class="kpi-value font-mono" data-counter="${criticalRisks}">0</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-blue)">
        <div class="kpi-label">Open Risks</div>
        <div class="kpi-value font-mono" data-counter="${openRisks}">0</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-emerald)">
        <div class="kpi-label">Mitigated</div>
        <div class="kpi-value font-mono" data-counter="${mitigated}">0</div>
      </div>
    `);
    animateCounters($('#risk-kpis'));

    destroyCharts('risk');
    const riskMatrix = window.Governance.RiskEngine.getRiskMatrix();
    const riskDataForChart = risks.map(r => ({
      likelihood: r.likelihood, impact: r.impact,
      label: r.id + ': ' + r.title, id: r.id
    }));
    chartInstances['risk-matrix'] = window.Charts.RiskMatrix('chart-risk-matrix', riskDataForChart, {
      onClick: (cell) => {
        const cellRisks = risks.filter(r => r.likelihood === cell.likelihood && r.impact === cell.impact);
        if (cellRisks.length) {
          showModal(`Risks at Likelihood ${cell.likelihood} × Impact ${cell.impact}`,
            cellRisks.map(r => `
              <div class="card" style="padding: var(--space-md); margin-bottom: var(--space-sm);">
                <div class="flex-between"><strong>${r.id}: ${r.title}</strong>${statusBadge(r.status)}</div>
                <p class="text-secondary mt-sm">${r.description}</p>
                <div class="flex gap-sm mt-sm">
                  <span>Category: ${r.category.replace(/_/g, ' ')}</span>
                  <span>STRIDE: ${r.strideThreat.replace(/_/g, ' ')}</span>
                  <span>Score: <strong class="text-rose">${r.inherentScore}</strong></span>
                </div>
              </div>
            `).join('')
          );
        }
      }
    });

    const strideData = window.Governance.RiskEngine.getRisksBySTRIDE();
    const strideColors = { Spoofing: '#5c4f8a', Tampering: '#9e2a20', Repudiation: '#a67c2e', Information_Disclosure: '#2c6fba', Denial_of_Service: '#3d7f8e', Elevation_of_Privilege: '#2d7a56' };
    chartInstances['risk-stride'] = window.Charts.BarChart('chart-stride', {
      labels: Object.keys(strideData).map(k => k.replace(/_/g, ' ')),
      datasets: [{ label: 'Risks', values: Object.values(strideData).map(obj => obj.count), color: Object.keys(strideData).map(k => strideColors[k] || '#2c6fba') }]
    }, {});

    renderRiskRegister(risks);



    const deptRisk = window.Governance.RiskEngine.getDepartmentRiskMap();
    const deptNames = Object.keys(deptRisk);
    const cats = ['Data_Exposure', 'Data_Leakage', 'Compliance', 'Insider_Threat'];
    const heatVals = deptNames.map(d => {
      return cats.map(c => {
        return window.AppData.riskRegister.filter(r => r.department === d && r.category === c).length;
      });
    });
    chartInstances['risk-dept-heat'] = window.Charts.HeatMap('chart-risk-dept-heat', {
      rows: deptNames, cols: cats.map(c => c.replace(/_/g, ' ')), values: heatVals
    }, {});

    if (firstTime) {
      const catFilter = $('#risk-filter-category');
      const strideFilter = $('#risk-filter-stride');
      if (catFilter) {
        const categories = [...new Set(risks.map(r => r.category))];
        catFilter.innerHTML = '<option value="all">All Categories</option>' + categories.map(c => `<option value="${c}">${c.replace(/_/g, ' ')}</option>`).join('');
        catFilter.addEventListener('change', () => filterRisks());
      }
      if (strideFilter) {
        const strides = [...new Set(risks.map(r => r.strideThreat))];
        strideFilter.innerHTML = '<option value="all">All STRIDE</option>' + strides.map(s => `<option value="${s}">${s.replace(/_/g, ' ')}</option>`).join('');
        strideFilter.addEventListener('change', () => filterRisks());
      }
    }
  }

  function filterRisks() {
    const cat = $('#risk-filter-category')?.value || 'all';
    const stride = $('#risk-filter-stride')?.value || 'all';
    let filtered = window.AppData.riskRegister;
    if (cat !== 'all') filtered = filtered.filter(r => r.category === cat);
    if (stride !== 'all') filtered = filtered.filter(r => r.strideThreat === stride);
    renderRiskRegister(filtered);
  }

  function renderRiskRegister(risks) {
    const container = $('#risk-register-container');
    if (!container) return;
    
    const currentUser = window.AppData.employees?.find(e => e.id === window.AppData.currentUser?.username) || window.AppData.currentUser || { role: 'General', username: '' };
    const isMasterUser = currentUser && (currentUser.role === 'Executive' || currentUser.role === 'Admin' || currentUser.role === 'IT Admin' || currentUser.id === 'E001');
    
    const sorted = [...risks].sort((a, b) => b.inherentScore - a.inherentScore);
    html(container, `
      ${isMasterUser ? `<div style="margin-bottom: var(--space-md); text-align: right;"><button class="btn btn--sm btn--primary" id="add-risk-btn">[+] Add Risk</button></div>` : ''}
      <table class="data-table">
        <thead>
          <tr><th>ID</th><th>Risk</th><th>Category</th><th>STRIDE</th><th>L×I</th><th>Score</th><th>Residual</th><th>Status</th>${isMasterUser ? '<th>Actions</th>' : ''}</tr>
        </thead>
        <tbody>
          ${sorted.map(r => {
            const scoreClass = r.inherentScore >= 16 ? 'rose' : r.inherentScore >= 10 ? 'amber' : r.inherentScore >= 5 ? 'blue' : 'emerald';
            return `
              <tr class="risk-row" data-risk-id="${r.id}" style="cursor:pointer;">
                <td class="font-mono">${r.id}</td>
                <td class="truncate" style="max-width:200px;" title="${r.title}">${r.title}</td>
                <td><span class="text-secondary">${r.category.replace(/_/g, ' ')}</span></td>
                <td><span class="text-secondary">${r.strideThreat.replace(/_/g, ' ')}</span></td>
                <td class="font-mono">${r.likelihood}×${r.impact}</td>
                <td><span class="badge badge--${scoreClass === 'rose' ? 'critical' : scoreClass === 'amber' ? 'high' : scoreClass === 'blue' ? 'medium' : 'low'}">${r.inherentScore}</span></td>
                <td class="font-mono text-emerald">${r.residualScore || '—'}</td>
                <td>${statusBadge(r.status)}</td>
                ${isMasterUser ? `
                  <td style="display: flex; gap: 8px;">
                    ${r.status !== 'Mitigated' && r.status !== 'Solved' ? `<button class="btn btn--sm btn--outline mark-solved-btn" data-risk-id="${r.id}">Mark Solved</button>` : ''}
                    <button class="btn btn--sm btn--outline delete-risk-btn" style="color: var(--accent-rose); border-color: var(--accent-rose);" data-risk-id="${r.id}">Delete</button>
                  </td>
                ` : ''}
              </tr>`;
          }).join('')}
        </tbody>
      </table>
    `);

    $$('.risk-row', container).forEach(row => {
      row.addEventListener('click', () => {
        const risk = risks.find(r => r.id === row.dataset.riskId);
        if (risk) {
          showModal(`${risk.id}: ${risk.title}`, `
            <div style="line-height: 1.8;">
              <p><strong>Description:</strong> ${risk.description}</p>
              <p class="mt-md"><strong>Category:</strong> ${risk.category.replace(/_/g, ' ')}</p>
              <p><strong>STRIDE Threat:</strong> ${risk.strideThreat.replace(/_/g, ' ')}</p>
              <p class="mt-md"><strong>Inherent Risk:</strong> Likelihood ${risk.likelihood} × Impact ${risk.impact} = <span class="text-rose font-mono">${risk.inherentScore}</span></p>
              <p><strong>Controls:</strong> ${risk.controls}</p>
              <p><strong>Residual Risk:</strong> ${risk.residualLikelihood}×${risk.residualImpact} = <span class="text-emerald font-mono">${risk.residualScore}</span></p>
              <p><strong>Department:</strong> ${risk.department}</p>
              <p><strong>Status:</strong> ${statusBadge(risk.status)}</p>
            </div>
          `);
        }
      });
    });

    if (isMasterUser) {
      $$('.mark-solved-btn', container).forEach(btn => {
        btn.addEventListener('click', async e => {
          e.stopPropagation();
          const riskId = btn.dataset.riskId;
          try {
            const res = await fetch(`/api/risks/${riskId}/status`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'Solved' }) });
            if (res.ok) await window.loadData();
            else alert('Error updating status');
          } catch (error) { console.error(error); }
        });
      });

      $$('.delete-risk-btn', container).forEach(btn => {
        btn.addEventListener('click', async e => {
          e.stopPropagation();
          const riskId = btn.dataset.riskId;
          if (!confirm(`Are you sure you want to delete risk ${riskId}?`)) return;
          try {
            const res = await fetch(`/api/risk-register/${riskId}`, { method: 'DELETE' });
            if (res.ok) await window.loadData();
            else alert('Error deleting risk');
          } catch (error) { console.error(error); }
        });
      });

      const addBtn = $('#add-risk-btn');
      if (addBtn) {
        addBtn.addEventListener('click', async () => {
          const title = prompt('Enter Risk Title:');
          if (!title) return;
          const likelihood = parseInt(prompt('Enter Likelihood (1-5):', '3'), 10) || 3;
          const impact = parseInt(prompt('Enter Impact (1-5):', '3'), 10) || 3;
          try {
            const res = await fetch('/api/risk-register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, likelihood, impact, inherentScore: likelihood * impact }) });
            if (res.ok) await window.loadData();
            else alert('Error adding risk');
          } catch (error) { console.error(error); }
        });
      }
    }
  }

  function renderLifecycle(firstTime) {
    const stages = window.AppData.lifecycleStages;
    if (!stages) return;

    const diagram = $('#lifecycle-diagram');
    if (diagram) {
      html(diagram, stages.map((stage, i) => {
        const angle = (i / stages.length) * 360 - 90;
        const rad = angle * (Math.PI / 180);
        const x = 50 + 38 * Math.cos(rad);
        const y = 50 + 38 * Math.sin(rad);
        return `
          <div class="lifecycle-node ${i === 0 ? 'active' : ''}" 
               style="left: ${x}%; top: ${y}%; transform: translate(-50%, -50%);"
               data-stage-id="${stage.id}"
               title="${stage.name} / ${stage.nameTr}">
            <div class="lifecycle-icon">${stage.id}</div>
            <div class="lifecycle-node__label">${stage.name}</div>
            <div class="lifecycle-node__label text-tertiary" style="margin-top: 2px;">${stage.nameTr}</div>
          </div>`;
      }).join(''));

      $$('.lifecycle-node', diagram).forEach(node => {
        node.addEventListener('click', () => {
          $$('.lifecycle-node', diagram).forEach(n => n.classList.remove('active'));
          node.classList.add('active');
          const stageId = parseInt(node.dataset.stageId);
          renderLifecycleDetail(stageId);
        });
      });

      renderLifecycleDetail(1);
    }

    destroyCharts('lifecycle');
    const maturityArr = window.Governance.LifecycleManager.getMaturityScores();
    const maturityMap = {};
    maturityArr.forEach(m => { maturityMap[m.stageId] = m.maturity; });
    chartInstances['maturity-radar'] = window.Charts.RadarChart('chart-maturity-radar', {
      labels: stages.map(s => s.name),
      values: stages.map(s => maturityMap[s.id] || 3),
      maxValue: 5
    }, {});

    renderGovernanceScorecard();
  }

  function renderLifecycleDetail(stageId) {
    const detail = $('#lifecycle-detail');
    if (!detail) return;
    const stage = window.Governance.LifecycleManager.getStageDetails(stageId);
    if (!stage) return;

    html(detail, `
      <div class="animate-fadeIn">
        <div class="flex-between" style="margin-bottom: var(--space-md);">
          <div>
            <h3>${stage.name} <span class="text-secondary">/ ${stage.nameTr}</span></h3>
          </div>
          <span class="badge badge--internal">Stage ${stage.id} of 7</span>
        </div>
        <p style="margin-bottom: var(--space-md);">${stage.description}</p>
        <div class="grid-2">
          <div>
            <h4 class="text-secondary" style="margin-bottom: 8px;">Associated Policies</h4>
            ${(stage.policies || []).map(p => `<div class="card" style="padding: 8px; margin-bottom: 4px;">• ${p}</div>`).join('') || '<p class="text-tertiary">No policies linked</p>'}
          </div>
        </div>
      </div>
    `);
  }

  function renderGovernanceScorecard() {
    const container = $('#governance-scorecard');
    if (!container) return;
    const scorecard = window.Governance.LifecycleManager.getGovernanceScorecard();
    const maturityArr = window.Governance.LifecycleManager.getMaturityScores();
    if (!scorecard) return;

    html(container, `
      <table class="data-table">
        <thead><tr><th>Stage</th><th>Maturity</th><th>Score</th><th>Key KPIs</th></tr></thead>
        <tbody>
          ${scorecard.map((item, idx) => {
            const mat = maturityArr.find(m => m.stageId === item.stageId);
            const maturity = mat ? mat.maturity : 3;
            const levels = ['', 'Initial', 'Managed', 'Defined', 'Measured', 'Optimized'];
            const level = levels[maturity] || 'Unknown';
            const color = maturity >= 4 ? 'emerald' : maturity >= 3 ? 'blue' : maturity >= 2 ? 'amber' : 'rose';
            const kpiEntries = Object.entries(item.kpis || {}).slice(0, 3);
            const kpiStr = kpiEntries.map(([k, v]) => '<span class="text-secondary">' + k.replace(/([A-Z])/g, ' $1').trim() + ':</span> <strong>' + v + '</strong>').join(' | ');
            return `
              <tr>
                <td><strong>${item.stageName}</strong><br><span class="text-secondary" style="font-size:11px">${item.stageNameTr}</span></td>
                <td><span class="badge badge--${color === 'emerald' ? 'public' : color === 'blue' ? 'internal' : color === 'amber' ? 'confidential' : 'restricted'}">${level}</span></td>
                <td>
                  <div class="progress-bar" style="width: 100px; display: inline-block;">
                    <div class="progress-bar-fill progress-bar-fill--${color}" style="width: ${(item.maturity / 5) * 100}%"></div>
                  </div>
                  <span class="font-mono ml-sm">${item.maturity}/5</span>
                </td>
                <td class="text-secondary">${item.status || '—'}</td>
              </tr>`;
          }).join('')}
        </tbody>
      </table>
    `);
  }

  function showModal(title, bodyHtml) {
    const overlay = $('#modal-overlay');
    const modalTitle = $('#modal-title');
    const modalBody = $('#modal-body');
    if (!overlay || !modalTitle || !modalBody) return;
    modalTitle.textContent = title;
    html(modalBody, bodyHtml);
    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    const overlay = $('#modal-overlay');
    if (overlay) {
      overlay.classList.remove('active');
      overlay.setAttribute('aria-hidden', 'true');
    }
  }

  function initModal() {
    const closeBtn = $('#modal-close');
    const overlay = $('#modal-overlay');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (overlay) overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  }

  function animateCounters(container) {
    if (!container) return;
    $$('[data-counter]', container).forEach(el => {
      const target = parseFloat(el.dataset.counter);
      const suffix = el.dataset.suffix || '';
      const duration = 1500;
      const start = performance.now();
      const easeOutExpo = t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = easeOutExpo(progress);
        const current = Math.round(target * eased);
        el.textContent = formatNum(current) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  function destroyCharts(prefix) {
    Object.keys(chartInstances).forEach(key => {
      if (key.startsWith(prefix)) {
        if (chartInstances[key]?.destroy) chartInstances[key].destroy();
        delete chartInstances[key];
      }
    });
  }

  async function checkAuth() {
    const userStr = sessionStorage.getItem('sentinel_user');
    if (userStr) {
      const user = JSON.parse(userStr);
      window.AppData = window.AppData || {};
      window.AppData.currentUser = { username: user.id };
      const nameEl = $('#auth-user-name');
      const roleEl = $('#auth-user-role');
      if (nameEl) nameEl.textContent = user.name;
      if (roleEl) roleEl.textContent = user.role.replace(/_/g, ' ');
      
      const loginView = $('#login-view');
      if (loginView) {
        loginView.classList.add('login-fade-out');
        setTimeout(() => loginView.style.display = 'none', 500);
      }
      
      const appContainer = $('.app-container');
      if (appContainer) appContainer.style.display = '';
      return user;
    }
    return null;
  }

  function setupLogin() {
    const form = $('#login-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = $('#login-username').value.trim();
        const password = $('#login-password').value.trim();
        const errEl = $('#login-error');
        
        try {
          const resp = await fetch((window.API_BASE || '') + '/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
          });
          const data = await resp.json();
          
          if (resp.ok && data.success) {
            sessionStorage.setItem('sentinel_user', JSON.stringify(data.user));
            if (errEl) errEl.style.display = 'none';
            
            const user = await checkAuth();
            if (user) {
              await loadAndInit();
            }
          } else {
            if (errEl) {
              errEl.textContent = data.error || 'Authentication failed.';
              errEl.style.display = 'block';
            }
          }
        } catch (err) {
          if (errEl) {
            errEl.textContent = 'Server connection failed.';
            errEl.style.display = 'block';
          }
        }
      });
    }

    const logoutBtn = $('#btn-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        sessionStorage.removeItem('sentinel_user');
        window.location.reload();
      });
    }
  }

  async function loadAndInit() {
    if (typeof window.loadData === 'function') {
      try {
        await window.loadData();
      } catch (err) {
        console.error('[Init] Failed to load data from API:', err);
      }
    }
    initModal();
    initRouter();
  }

  function setupScanner() {
    const form = $('#scanner-form');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fileInput = $('#scanner-file');
      if (!fileInput.files.length) return;
      
      const file = fileInput.files[0];
      const formData = new FormData();
      formData.append('file', file);
      formData.append('engine', $('#scanner-engine').value);
      
      const userStr = sessionStorage.getItem('sentinel_user');
      if (userStr) {
        const user = JSON.parse(userStr);
      window.AppData = window.AppData || {};
      window.AppData.currentUser = { username: user.id };
        formData.append('ownerId', user.id);
        formData.append('department', user.department);
      }
      
      $('#scanner-loading').style.display = 'block';
      $('#scanner-results').style.display = 'none';
      $('#btn-scan').disabled = true;
      
      try {
        const resp = await fetch((window.API_BASE || '') + '/api/scan', {
          method: 'POST',
          body: formData
        });
        const data = await resp.json();
        
        $('#scanner-loading').style.display = 'none';
        $('#btn-scan').disabled = false;
        
        if (resp.ok && data.success) {
          const resEl = $('#scanner-results');
          resEl.style.display = 'block';
          
          const hasPii = data.scanResults.violations.some(v => v.severity === 'High' || v.severity === 'Critical');
          const minRole = data.scanResults.classification === 'Restricted' ? 'Executive' : (data.scanResults.classification === 'Confidential' ? 'Manager' : (data.scanResults.classification === 'Internal' ? 'Employee' : 'Public/Anyone'));
          
          let snippet = data.scanResults.extractedText || '';
          if (snippet.length > 250) snippet = snippet.substring(0, 250) + '...';

          let htmlStr = `
            <h4 style="margin-bottom: 8px;">Scan Complete - Document Profile</h4>
            <div style="font-size: 13px; line-height: 1.6; display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
              <div><strong>Document Classification:</strong> <span class="badge ${data.scanResults.classification === 'Restricted' ? 'badge-critical' : (data.scanResults.classification === 'Confidential' ? 'badge-high' : 'badge-low')}">${data.scanResults.classification}</span></div>
              <div><strong>Word Count:</strong> ${data.scanResults.wordCount}</div>
              <div><strong>PII Detected:</strong> ${hasPii ? '<span class="text-rose">Yes</span>' : '<span class="text-emerald">No</span>'}</div>
              <div><strong>Min. Access Role:</strong> ${minRole}</div>
            </div>
            
            <div style="margin-top: 12px; font-size: 13px;">
              <strong>Extracted Text Preview:</strong>
              <div style="margin-top: 4px; padding: 8px; background: var(--bg-secondary); border-radius: 4px; font-family: monospace; color: var(--text-secondary); white-space: pre-wrap; max-height: 100px; overflow-y: auto;">${snippet || 'No text extracted.'}</div>
            </div>

            <div style="font-size: 13px; line-height: 1.6; margin-top: 12px;">
              <div><strong>DLP Violations Found:</strong> ${data.scanResults.violations.length === 0 ? '<span class="text-emerald">None (Clean)</span>' : ''}</div>
          `;
          
          if (data.scanResults.violations.length > 0) {
            htmlStr += `<ul style="margin-top: 4px; padding-left: 20px; color: var(--accent-rose);">`;
            data.scanResults.violations.forEach(v => {
              htmlStr += `<li><strong>${v.policyName}:</strong> ${v.matchCount} match(es) (${v.severity})</li>`;
            });
            htmlStr += `</ul>`;
          }
          
          if (data.riskGenerated) {
            htmlStr += `<div style="margin-top: 8px; font-size: 13px; color: var(--accent-amber);"><strong>Risk Engine:</strong> Automatically generated Risk <code>${data.riskGenerated}</code> (${data.scanResults.riskScore}/10).</div>`;
          }
          
          htmlStr += `</div>`;
          resEl.innerHTML = htmlStr;
          
          if (typeof window.loadData === 'function') {
            await window.loadData();
            if (window.App && typeof window.App.renderDashboard === 'function') {
              window.App.renderDashboard();
            }
          }
          
        } else {
          alert('Scan failed: ' + (data.error || 'Unknown error'));
        }
      } catch (err) {
        $('#scanner-loading').style.display = 'none';
        $('#btn-scan').disabled = false;
        alert('Server connection failed during scan.');
      }
    });
  }

  function setupSimulator() {
    const form = $('#simulator-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const type = $('#sim-type').value;
      const sender = $('#sim-sender').value;
      const engine = $('#sim-engine').value;
      const content = $('#sim-content').value;
      const resEl = $('#sim-result');

      if (!content) {
        resEl.style.display = 'block';
        resEl.innerHTML = '<span class="text-rose">Please enter some text content to scan.</span>';
        return;
      }

      resEl.style.display = 'block';
      resEl.innerHTML = '<span class="text-secondary">Intercepting event and scanning via webhook...</span>';

      try {
        const res = await fetch((window.API_BASE || '') + '/api/webhooks/event', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type, sender, content, engine })
        });
        
        const data = await res.json();
        
        if (!res.ok) {
          resEl.innerHTML = `<span class="text-rose">Webhook Error: ${data.error || 'Unknown'}</span>`;
          return;
        }

        const isBlock = data.action === 'Block';
        let htmlStr = `
          <div style="border-left: 4px solid ${isBlock ? 'var(--accent-rose)' : 'var(--accent-emerald)'}; padding-left: 12px;">
            <h4 style="color: ${isBlock ? 'var(--accent-rose)' : 'var(--accent-emerald)'}; margin-bottom: 8px;">
              Action: ${data.action}
            </h4>
            <p>${data.message}</p>
        `;

        if (data.scanResults && data.scanResults.mlConfidence) {
          htmlStr += `<div style="margin-top: 8px; color: var(--accent-blue);"><strong>NLP Confidence:</strong> ${data.scanResults.mlConfidence}% sure this is <strong>${data.scanResults.classification}</strong>.</div>`;
        }

        if (data.scanResults && data.scanResults.violations && data.scanResults.violations.length > 0) {
          htmlStr += `<ul style="margin-top: 8px; padding-left: 20px;">`;
          data.scanResults.violations.forEach(v => {
            htmlStr += `<li><strong>${v.policyName}:</strong> ${v.matchCount} match(es) (${v.severity})</li>`;
          });
          htmlStr += `</ul>`;
        }

        if (data.createdRiskId) {
          htmlStr += `<div style="margin-top: 8px; color: var(--accent-amber);"><strong>Database Log:</strong> Automatically generated Risk <code>${data.createdRiskId}</code> (${data.scanResults.riskScore}/10).</div>`;
        }

        htmlStr += `</div>`;
        resEl.innerHTML = htmlStr;

        if (typeof window.loadData === 'function') {
          await window.loadData();
          if (window.App && typeof window.App.renderDashboard === 'function') {
            window.App.renderDashboard();
          }
        }
      } catch (err) {
        console.error('Simulator error', err);
        resEl.innerHTML = `<span class="text-rose">Network error contacting Webhook API.</span>`;
      }
    });
  }

  async function init() {
    setupLogin();
    const user = await checkAuth();
    if (user) {
      await loadAndInit();
      setupScanner();
      setupSimulator();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => init());
  } else {
    init();
  }

  App.renderDashboard = () => renderDashboard(false);
  window.App = App;
})();
