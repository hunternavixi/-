/* ============================================================
   SENTINEL — Enterprise Data Governance
   app.js — Main SPA Controller
   ============================================================ */

(function () {
  'use strict';

  // ── Globals ───────────────────────────────────────────────
  const App = {};
  const chartInstances = {};
  let currentSection = 'dashboard';

  // ── Helpers ───────────────────────────────────────────────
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

  // ── Badge helpers ─────────────────────────────────────────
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

  // ── Router ────────────────────────────────────────────────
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

  // ── Section Renderers ─────────────────────────────────────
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

  // ── 1. DASHBOARD ──────────────────────────────────────────
  function renderDashboard(firstTime) {
    const docs = window.AppData.documents;
    const totalAssets = docs.length;
    const classified = docs.filter(d => d.classification && d.classification !== 'Unclassified').length;
    const coveragePct = pct(classified, totalAssets);
    const violations30d = window.AppData.dlpPolicies.reduce((s, p) => s + (p.violations30d || 0), 0);
    const compScore = window.Compliance ? window.Compliance.getOverallScore() : { percentage: 78 };
    const riskScore = window.Governance.RiskEngine.getOverallRiskScore();
    const anomalies = window.AppData.activityLog.filter(a => a.severity === 'Critical' && a.type === 'Breach_Attempt').length;
    const trends = window.AppData.monthlyTrends;

    // KPI Cards
    html($('#dashboard-kpis'), `
      <div class="kpi-card" style="--card-accent: var(--accent-blue)">
        <div class="kpi-label">Total Data Assets</div>
        <div class="kpi-value font-mono" data-counter="${totalAssets}">0</div>
        <div class="kpi-trend text-emerald">▲ +${Math.floor(Math.random()*50+10)} this month</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-emerald)">
        <div class="kpi-label">Classification Coverage</div>
        <div class="kpi-value font-mono" data-counter="${coveragePct}" data-suffix="%">0%</div>
        <div class="kpi-trend text-emerald">▲ +5.2%</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-rose)">
        <div class="kpi-label">DLP Violations (30d)</div>
        <div class="kpi-value font-mono" data-counter="${violations30d}">0</div>
        <div class="kpi-trend text-emerald">▼ -12 vs last month</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-purple)">
        <div class="kpi-label">Compliance Score</div>
        <div class="kpi-value font-mono" data-counter="${compScore.percentage || 78}" data-suffix="%">0%</div>
        <div class="kpi-trend text-emerald">▲ +3%</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-amber)">
        <div class="kpi-label">Risk Score</div>
        <div class="kpi-value font-mono">${riskScore.toFixed(1)} / 5.0</div>
        <div class="kpi-trend text-emerald">▼ Improved</div>
      </div>
      <div class="kpi-card" style="--card-accent: var(--accent-cyan)">
        <div class="kpi-label">Access Anomalies</div>
        <div class="kpi-value font-mono" data-counter="${anomalies}">0</div>
        <div class="kpi-trend text-amber">— Stable</div>
      </div>
    `);
    animateCounters($('#dashboard-kpis'));

    // Charts
    destroyCharts('dashboard');
    const classStats = window.Governance.ClassificationEngine.getStats();
    chartInstances['dashboard-donut'] = window.Charts.DonutChart('chart-classification-donut', [
      { label: 'Public', value: classStats.Public || 0, color: '#10b981' },
      { label: 'Internal', value: classStats.Internal || 0, color: '#3b82f6' },
      { label: 'Confidential', value: classStats.Confidential || 0, color: '#f59e0b' },
      { label: 'Restricted', value: classStats.Restricted || 0, color: '#ef4444' }
    ], { centerText: `${totalAssets}`, centerSubText: 'Total Assets' });

    const typeStats = {};
    docs.forEach(d => { typeStats[d.type] = (typeStats[d.type] || 0) + 1; });
    const typeColors = { Email: '#3b82f6', PDF: '#ef4444', Presentation: '#f59e0b', Chat: '#8b5cf6', Spreadsheet: '#10b981', Image: '#06b6d4', Video: '#64748b' };
    chartInstances['dashboard-types'] = window.Charts.BarChart('chart-data-types', {
      labels: Object.keys(typeStats),
      datasets: [{ label: 'Documents', values: Object.values(typeStats), color: Object.keys(typeStats).map(t => typeColors[t] || '#3b82f6') }]
    }, { horizontal: false });

    if (trends) {
      chartInstances['dashboard-trend'] = window.Charts.LineChart('chart-violations-trend', {
        labels: trends.labels,
        datasets: [
          { label: 'Violations', values: trends.violations, color: '#ef4444' },
          { label: 'Remediations', values: trends.remediations, color: '#10b981' }
        ]
      }, {});

      const deptRisk = window.Governance.RiskEngine.getDepartmentRiskMap();
      const deptNames = Object.keys(deptRisk);
      const riskCategories = ['Data_Exposure', 'Data_Leakage', 'Compliance', 'Insider_Threat'];
      const heatValues = deptNames.map(d => riskCategories.map(c => deptRisk[d]?.[c] || Math.floor(Math.random() * 5) + 1));
      chartInstances['dashboard-heatmap'] = window.Charts.HeatMap('chart-dept-heatmap', {
        rows: deptNames,
        cols: riskCategories.map(c => c.replace(/_/g, ' ')),
        values: heatValues
      }, {});
    }

    // Activity Feed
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

  // ── 2. CLASSIFICATION ─────────────────────────────────────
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

    // Classification simulator
    if (firstTime) {
      const btn = $('#classify-btn');
      if (btn) btn.addEventListener('click', runClassifier);
    }

    // Chart
    destroyCharts('classification');
    const deptStats = window.Governance.ClassificationEngine.getDepartmentStats();
    const deptLabels = Object.keys(deptStats);
    chartInstances['class-dist'] = window.Charts.StackedBar('chart-class-dist', {
      labels: deptLabels,
      datasets: [
        { label: 'Public', values: deptLabels.map(d => deptStats[d]?.Public || 0), color: '#10b981' },
        { label: 'Internal', values: deptLabels.map(d => deptStats[d]?.Internal || 0), color: '#3b82f6' },
        { label: 'Confidential', values: deptLabels.map(d => deptStats[d]?.Confidential || 0), color: '#f59e0b' },
        { label: 'Restricted', values: deptLabels.map(d => deptStats[d]?.Restricted || 0), color: '#ef4444' }
      ]
    }, { percentage: true });

    // Document table
    renderDocTable(docs);

    // Search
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
    }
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
    const classification = window.Governance.ClassificationEngine.classify(text);
    const colorMap = { Public: 'emerald', Internal: 'blue', Confidential: 'amber', Restricted: 'rose' };
    const color = colorMap[classification.level] || 'blue';
    html(result, `
      <div class="classification-result animate-scaleIn">
        <div class="classification-result-header">
          <div class="classification-level badge badge--${color.toLowerCase() === 'emerald' ? 'public' : color.toLowerCase() === 'blue' ? 'internal' : color.toLowerCase() === 'amber' ? 'confidential' : 'restricted'}" style="font-size: 1.1rem; padding: 8px 20px;">
            ${classification.level}
          </div>
          <div class="classification-confidence">
            <span class="text-secondary">Confidence:</span>
            <span class="font-mono text-${color}">${classification.confidence}%</span>
          </div>
        </div>
        <div class="mt-md">
          <p class="text-secondary" style="margin-bottom: 8px;"><strong>Reasoning:</strong></p>
          <p>${classification.reasoning}</p>
        </div>
        ${classification.matchedKeywords.length > 0 ? `
          <div class="mt-md">
            <p class="text-secondary" style="margin-bottom: 8px;"><strong>Matched Keywords:</strong></p>
            <div class="flex gap-sm" style="flex-wrap: wrap;">
              ${classification.matchedKeywords.map(k => `<span class="badge badge--${color.toLowerCase() === 'emerald' ? 'public' : color.toLowerCase() === 'blue' ? 'internal' : color.toLowerCase() === 'amber' ? 'confidential' : 'restricted'}">${k}</span>`).join('')}
            </div>
          </div>` : ''}
      </div>
    `);
  }

  function renderDocTable(docs) {
    const container = $('#doc-table-container');
    if (!container) return;
    html(container, `
      <table class="data-table">
        <thead>
          <tr>
            <th>Name</th><th>Type</th><th>Classification</th><th>Department</th>
            <th>Owner</th><th>PII</th><th>Size</th><th>Last Accessed</th>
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
            </tr>`).join('')}
        </tbody>
      </table>
    `);
  }

  // ── 3. DLP ────────────────────────────────────────────────
  function renderDLP(firstTime) {
    const policies = window.AppData.dlpPolicies;
    const totalViolations = policies.reduce((s, p) => s + (p.violations30d || 0), 0);
    const activePolicies = policies.filter(p => p.enabled).length;
    const blocked = policies.filter(p => p.action === 'Block' && p.enabled).length;
    const avgFP = policies.length ? (policies.reduce((s, p) => s + (p.falsePositiveRate || 0), 0) / policies.length).toFixed(1) : 0;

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
      <div class="kpi-card" style="--card-accent: var(--accent-cyan)">
        <div class="kpi-label">Avg False Positive</div>
        <div class="kpi-value font-mono">${avgFP}%</div>
      </div>
    `);
    animateCounters($('#dlp-kpis'));

    // Charts
    destroyCharts('dlp');
    const policyStats = window.Governance.DLPEngine.getPolicyStats();
    const actionCounts = {};
    policies.forEach(p => { actionCounts[p.action] = (actionCounts[p.action] || 0) + 1; });
    const actionColors = { Block: '#ef4444', Encrypt: '#8b5cf6', Alert: '#f59e0b', Quarantine: '#06b6d4', Log: '#64748b', Educate: '#10b981' };
    chartInstances['dlp-effectiveness'] = window.Charts.DonutChart('chart-dlp-effectiveness', 
      Object.entries(actionCounts).map(([k, v]) => ({ label: k, value: v, color: actionColors[k] || '#3b82f6' })),
      { centerText: `${policies.length}`, centerSubText: 'Policies' }
    );

    const typeCounts = {};
    policies.forEach(p => { typeCounts[p.type] = (typeCounts[p.type] || 0) + (p.violations30d || 0); });
    chartInstances['dlp-violations'] = window.Charts.BarChart('chart-dlp-violations', {
      labels: Object.keys(typeCounts),
      datasets: [{ label: 'Violations', values: Object.values(typeCounts), color: ['#8b5cf6', '#06b6d4', '#3b82f6'] }]
    }, {});

    // Policy cards
    renderDLPPolicies(policies);

    // Violations log
    renderDLPViolations();

    // Add policy button
    if (firstTime) {
      const addBtn = $('#add-policy-btn');
      if (addBtn) addBtn.addEventListener('click', showAddPolicyModal);
    }
  }

  function renderDLPPolicies(policies) {
    const container = $('#dlp-policies-container');
    if (!container) return;
    html(container, `
      <div class="grid-2">
        ${policies.map(p => `
          <div class="card" style="padding: var(--space-md); border-left: 3px solid ${p.enabled ? 'var(--accent-emerald)' : 'var(--text-tertiary)'};">
            <div class="flex-between" style="margin-bottom: 8px;">
              <div>
                <strong>${p.name}</strong>
                ${typeBadge(p.type)}
              </div>
              <label class="toggle">
                <input type="checkbox" ${p.enabled ? 'checked' : ''} data-policy-id="${p.id}" class="policy-toggle">
                <span class="toggle-slider"></span>
              </label>
            </div>
            <p class="text-secondary" style="font-size: 0.85rem; margin-bottom: 8px;">${p.description}</p>
            <div class="flex gap-sm" style="font-size: 0.8rem;">
              <span>Action: <strong class="text-amber">${p.action}</strong></span>
              <span>Scope: <strong>${p.scope}</strong></span>
              <span>Violations: <strong class="text-rose">${p.violations30d || 0}</strong></span>
            </div>
          </div>
        `).join('')}
      </div>
    `);

    // Toggle handlers
    $$('.policy-toggle', container).forEach(toggle => {
      toggle.addEventListener('change', e => {
        const id = e.target.dataset.policyId;
        const policy = policies.find(p => p.id === id);
        if (policy) { policy.enabled = e.target.checked; renderDLP(false); }
      });
    });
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
        <input type="text" class="form-input" id="new-policy-name" placeholder="e.g., Block USB for Restricted Data">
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
    if (saveBtn) saveBtn.addEventListener('click', () => {
      const name = $('#new-policy-name')?.value;
      const type = $('#new-policy-type')?.value;
      const action = $('#new-policy-action')?.value;
      const desc = $('#new-policy-desc')?.value;
      if (!name) return;
      window.AppData.dlpPolicies.push({
        id: 'DLP-' + (window.AppData.dlpPolicies.length + 1).toString().padStart(3, '0'),
        name, type, action, description: desc || '', trigger: 'Custom', conditions: [],
        scope: 'All', enabled: true, violations30d: 0, falsePositiveRate: 0
      });
      closeModal();
      renderDLP(false);
    });
  }

  // ── 4. ACCESS CONTROL ─────────────────────────────────────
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

    // Access matrix table
    renderAccessMatrix(matrix);

    // Charts
    destroyCharts('access');
    const roleCounts = {};
    employees.forEach(e => { roleCounts[e.role] = (roleCounts[e.role] || 0) + 1; });
    const roleColors = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#64748b'];
    chartInstances['access-roles'] = window.Charts.DonutChart('chart-users-by-role',
      Object.entries(roleCounts).map(([k, v], i) => ({ label: k.replace(/_/g, ' '), value: v, color: roleColors[i % roleColors.length] })),
      { centerText: `${employees.length}`, centerSubText: 'Users' }
    );

    // Privilege analysis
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

  function renderPrivilegeAnalysis(overPriv, sodConflicts) {
    const container = $('#privilege-analysis');
    if (!container) return;
    html(container, `
      <div style="margin-bottom: var(--space-md);">
        <h4 class="text-amber" style="margin-bottom: 8px;">Over-Privileged Roles (${overPriv.length})</h4>
        ${overPriv.length ? overPriv.map(item => `
          <div class="privilege-item" style="padding: 8px; margin-bottom: 4px; border-left: 3px solid var(--accent-amber); background: var(--bg-glass); border-radius: var(--radius-sm);">
            <strong>${item.role.replace(/_/g, ' ')}</strong>: ${item.reason}
          </div>
        `).join('') : '<p class="text-emerald">No over-privileged roles detected</p>'}
      </div>
      <div>
        <h4 class="text-rose" style="margin-bottom: 8px;">Separation of Duties Conflicts (${sodConflicts.length})</h4>
        ${sodConflicts.length ? sodConflicts.map(item => `
          <div class="privilege-item" style="padding: 8px; margin-bottom: 4px; border-left: 3px solid var(--accent-rose); background: var(--bg-glass); border-radius: var(--radius-sm);">
            <strong>${item.role.replace(/_/g, ' ')}</strong>: ${item.conflict}
          </div>
        `).join('') : '<p class="text-emerald">No SoD conflicts detected</p>'}
      </div>
    `);
  }

  // ── 5. COMPLIANCE ─────────────────────────────────────────
  function renderCompliance(firstTime) {
    if (window.Compliance) window.Compliance.init();

    // Gauges
    destroyCharts('compliance');
    const kvkkScore = window.Compliance ? window.Compliance.getKVKKScore() : { percentage: 72 };
    const gdprScore = window.Compliance ? window.Compliance.getGDPRScore() : { percentage: 68 };
    chartInstances['gauge-kvkk'] = window.Charts.GaugeChart('gauge-kvkk', kvkkScore.percentage, 100, { label: 'KVKK', suffix: '%' });
    chartInstances['gauge-gdpr'] = window.Charts.GaugeChart('gauge-gdpr', gdprScore.percentage, 100, { label: 'GDPR', suffix: '%' });

    // Render checklists
    renderComplianceChecklist('kvkk');
    renderComplianceChecklist('gdpr');
    renderGapAnalysis();
    renderAuditTrail();

    // Tab switching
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

    // Status change handlers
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
    const logs = window.Compliance.getAuditLog ? window.Compliance.getAuditLog() : [];
    if (!logs.length) {
      html(container, '<div class="empty-state">No audit events recorded yet. Change compliance statuses to generate audit entries.</div>');
      return;
    }
    html(container, `
      <table class="data-table">
        <thead><tr><th>Timestamp</th><th>Action</th><th>Details</th></tr></thead>
        <tbody>
          ${logs.slice(0, 20).map(l => `
            <tr>
              <td class="font-mono text-secondary">${new Date(l.timestamp).toLocaleString()}</td>
              <td>${l.action}</td>
              <td>${l.details}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    `);
  }

  // ── 6. RISK ASSESSMENT ────────────────────────────────────
  function renderRisk(firstTime) {
    const risks = window.AppData.riskRegister;
    const overallScore = window.Governance.RiskEngine.getOverallRiskScore();
    const criticalRisks = risks.filter(r => r.inherentScore >= 16).length;
    const openRisks = risks.filter(r => r.status === 'Open').length;
    const mitigated = risks.filter(r => r.status === 'Mitigated').length;

    html($('#risk-kpis'), `
      <div class="kpi-card" style="--card-accent: var(--accent-amber)">
        <div class="kpi-label">Overall Risk Score</div>
        <div class="kpi-value font-mono">${overallScore.toFixed(1)} / 5.0</div>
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

    // Charts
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
    const strideColors = { Spoofing: '#8b5cf6', Tampering: '#ef4444', Repudiation: '#f59e0b', Information_Disclosure: '#3b82f6', Denial_of_Service: '#06b6d4', Elevation_of_Privilege: '#10b981' };
    chartInstances['risk-stride'] = window.Charts.BarChart('chart-stride', {
      labels: Object.keys(strideData).map(k => k.replace(/_/g, ' ')),
      datasets: [{ label: 'Risks', values: Object.values(strideData).map(arr => arr.length), color: Object.keys(strideData).map(k => strideColors[k] || '#3b82f6') }]
    }, {});

    // Risk register
    renderRiskRegister(risks);

    // Trend & heatmap
    const trends = window.AppData.monthlyTrends;
    if (trends) {
      chartInstances['risk-trend'] = window.Charts.LineChart('chart-risk-trend', {
        labels: trends.labels,
        datasets: [{ label: 'Risk Score', values: trends.riskScore, color: '#f59e0b' }]
      }, {});
    }

    const deptRisk = window.Governance.RiskEngine.getDepartmentRiskMap();
    const deptNames = Object.keys(deptRisk);
    const cats = ['Data_Exposure', 'Data_Leakage', 'Compliance', 'Insider_Threat'];
    const heatVals = deptNames.map(d => cats.map(c => deptRisk[d]?.[c] || Math.floor(Math.random() * 5) + 1));
    chartInstances['risk-dept-heat'] = window.Charts.HeatMap('chart-risk-dept-heat', {
      rows: deptNames, cols: cats.map(c => c.replace(/_/g, ' ')), values: heatVals
    }, {});

    // Filters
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
    const sorted = [...risks].sort((a, b) => b.inherentScore - a.inherentScore);
    html(container, `
      <table class="data-table">
        <thead>
          <tr><th>ID</th><th>Risk</th><th>Category</th><th>STRIDE</th><th>L×I</th><th>Score</th><th>Residual</th><th>Status</th></tr>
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
  }

  // ── 7. LIFECYCLE ──────────────────────────────────────────
  function renderLifecycle(firstTime) {
    const stages = window.AppData.lifecycleStages;
    if (!stages) return;

    // Lifecycle diagram
    const diagram = $('#lifecycle-diagram');
    if (diagram) {
      html(diagram, `
        <div class="lifecycle-circle">
          ${stages.map((stage, i) => {
            const angle = (i / stages.length) * 360 - 90;
            const rad = angle * (Math.PI / 180);
            const radius = 160;
            const x = 50 + (radius / 3.5) * Math.cos(rad);
            const y = 50 + (radius / 3.5) * Math.sin(rad);
            return `
              <div class="lifecycle-node ${i === 0 ? 'active' : ''}" 
                   style="left: ${x}%; top: ${y}%;"
                   data-stage-id="${stage.id}"
                   title="${stage.name} / ${stage.nameTr}">
                <div class="lifecycle-icon">${stage.id}</div>
                <div class="lifecycle-label">${stage.name}</div>
                <div class="lifecycle-label-tr">${stage.nameTr}</div>
              </div>`;
          }).join('')}
          <div class="lifecycle-center">
            <div class="lifecycle-center-icon"></div>
            <div class="lifecycle-center-text">Data<br>Lifecycle</div>
          </div>
        </div>
      `);

      // Click handlers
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

    // Maturity radar
    destroyCharts('lifecycle');
    const maturity = window.Governance.LifecycleManager.getMaturityScores();
    chartInstances['maturity-radar'] = window.Charts.RadarChart('chart-maturity-radar', {
      labels: stages.map(s => s.name),
      values: stages.map(s => maturity[s.id] || 3),
      maxValue: 5
    }, {});

    // Scorecard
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
            <h3>${stage.icon} ${stage.name} <span class="text-secondary">/ ${stage.nameTr}</span></h3>
          </div>
          <span class="badge badge--internal">Stage ${stage.id} of 7</span>
        </div>
        <p style="margin-bottom: var(--space-md);">${stage.description}</p>
        <div class="grid-2">
          <div>
            <h4 class="text-secondary" style="margin-bottom: 8px;">Associated Policies</h4>
            ${(stage.policies || []).map(p => `<div class="card" style="padding: 8px; margin-bottom: 4px;">• ${p}</div>`).join('') || '<p class="text-tertiary">No policies linked</p>'}
          </div>
          <div>
            <h4 class="text-secondary" style="margin-bottom: 8px;">Key Metrics</h4>
            ${stage.metrics ? Object.entries(stage.metrics).map(([k, v]) => `
              <div class="flex-between" style="padding: 6px 0; border-bottom: 1px solid var(--border-glass);">
                <span class="text-secondary">${k}</span>
                <span class="font-mono">${v}</span>
              </div>
            `).join('') : '<p class="text-tertiary">No metrics available</p>'}
          </div>
        </div>
      </div>
    `);
  }

  function renderGovernanceScorecard() {
    const container = $('#governance-scorecard');
    if (!container) return;
    const scorecard = window.Governance.LifecycleManager.getGovernanceScorecard();
    if (!scorecard) return;

    html(container, `
      <table class="data-table">
        <thead><tr><th>Stage</th><th>Maturity</th><th>Score</th><th>Status</th></tr></thead>
        <tbody>
          ${scorecard.map(item => {
            const levels = ['', 'Initial', 'Managed', 'Defined', 'Measured', 'Optimized'];
            const level = levels[item.maturity] || 'Unknown';
            const color = item.maturity >= 4 ? 'emerald' : item.maturity >= 3 ? 'blue' : item.maturity >= 2 ? 'amber' : 'rose';
            return `
              <tr>
                <td>${item.icon} <strong>${item.name}</strong></td>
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

  // ── Modal System ──────────────────────────────────────────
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

  // ── Animated Counters ─────────────────────────────────────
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

  // ── Chart Cleanup ─────────────────────────────────────────
  function destroyCharts(prefix) {
    Object.keys(chartInstances).forEach(key => {
      if (key.startsWith(prefix)) {
        if (chartInstances[key]?.destroy) chartInstances[key].destroy();
        delete chartInstances[key];
      }
    });
  }

  // ── Init ──────────────────────────────────────────────────
  function init() {
    initModal();
    initRouter();
  }

  // Wait for DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.App = App;
})();
