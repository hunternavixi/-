/* ═══════════════════════════════════════════════════════════════════════════════
 *  Enterprise Information Governance — Canvas Chart Library
 *  charts.js  |  v1.0.0  |  Zero Dependencies
 *  Attach to window.Charts
 * ═══════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ─── Color Palette ──────────────────────────────────────────────────────── */
  const COLORS = {
    emerald:  '#10b981',
    blue:     '#3b82f6',
    amber:    '#f59e0b',
    rose:     '#ef4444',
    purple:   '#8b5cf6',
    cyan:     '#06b6d4',
    slate:    '#64748b',
    text:     '#f1f5f9',
    textDim:  '#94a3b8',
    bg:       '#0a0e27',
  };

  const PALETTE = [
    COLORS.blue, COLORS.emerald, COLORS.amber, COLORS.rose,
    COLORS.purple, COLORS.cyan, COLORS.slate,
  ];

  /* ─── Fonts ──────────────────────────────────────────────────────────────── */
  const FONT_UI   = "'Inter', 'Segoe UI', system-ui, sans-serif";
  const FONT_DATA = "'JetBrains Mono', 'Cascadia Code', 'Consolas', monospace";

  /* ─── Easing Functions ───────────────────────────────────────────────────── */
  const ease = {
    outCubic:    t => 1 - Math.pow(1 - t, 3),
    outExpo:     t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t),
    inOutQuad:   t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  };

  /* ─── Utility Helpers ────────────────────────────────────────────────────── */
  function hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function formatNumber(n) {
    if (n == null) return '0';
    return n.toLocaleString('en-US');
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ─── DPI-aware Canvas Setup ─────────────────────────────────────────────── */
  function setupCanvas(canvasId) {
    const canvas = typeof canvasId === 'string'
      ? document.getElementById(canvasId)
      : canvasId;
    if (!canvas) throw new Error(`Canvas "${canvasId}" not found`);
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width  = rect.width  * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    return { canvas, ctx, w: rect.width, h: rect.height, dpr };
  }

  /* ─── Tooltip System ─────────────────────────────────────────────────────── */
  class Tooltip {
    constructor() {
      this.el = document.createElement('div');
      Object.assign(this.el.style, {
        position: 'fixed',
        pointerEvents: 'none',
        background: 'rgba(10,14,39,0.92)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(148,163,184,0.2)',
        borderRadius: '10px',
        padding: '10px 14px',
        color: COLORS.text,
        fontFamily: FONT_UI,
        fontSize: '13px',
        lineHeight: '1.5',
        zIndex: '99999',
        opacity: '0',
        transition: 'opacity .15s ease, transform .15s ease',
        transform: 'translateY(4px)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.45)',
        maxWidth: '260px',
      });
      document.body.appendChild(this.el);
    }
    show(x, y, html) {
      this.el.innerHTML = html;
      this.el.style.opacity = '1';
      this.el.style.transform = 'translateY(0)';
      /* Offset so it doesn't sit under the cursor */
      const bw = document.documentElement.clientWidth;
      const bh = document.documentElement.clientHeight;
      let left = x + 14;
      let top  = y + 14;
      const r = this.el.getBoundingClientRect();
      if (left + r.width  > bw - 8) left = x - r.width - 14;
      if (top  + r.height > bh - 8) top  = y - r.height - 14;
      this.el.style.left = left + 'px';
      this.el.style.top  = top  + 'px';
    }
    hide() {
      this.el.style.opacity = '0';
      this.el.style.transform = 'translateY(4px)';
    }
    destroy() {
      this.el.remove();
    }
  }

  /* ─── Base Chart Class ───────────────────────────────────────────────────── */
  class BaseChart {
    constructor(canvasId) {
      const { canvas, ctx, w, h, dpr } = setupCanvas(canvasId);
      this.canvas = canvas;
      this.ctx    = ctx;
      this.w      = w;
      this.h      = h;
      this.dpr    = dpr;
      this.tooltip = new Tooltip();
      this._animId = null;
      this._handlers = {};
      this._resizeObs = new ResizeObserver(() => this._onResize());
      this._resizeObs.observe(this.canvas);
    }

    _onResize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = window.devicePixelRatio || 1;
      this.canvas.width  = rect.width  * dpr;
      this.canvas.height = rect.height * dpr;
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.ctx.scale(dpr, dpr);
      this.w = rect.width;
      this.h = rect.height;
      this.dpr = dpr;
      this.draw(1);
    }

    _listen(event, fn) {
      this._handlers[event] = fn;
      this.canvas.addEventListener(event, fn);
    }

    animate(duration, easeFn, onFrame, onDone) {
      if (this._animId) cancelAnimationFrame(this._animId);
      const start = performance.now();
      const step = now => {
        const raw = clamp((now - start) / duration, 0, 1);
        const t = easeFn(raw);
        onFrame(t);
        if (raw < 1) {
          this._animId = requestAnimationFrame(step);
        } else {
          this._animId = null;
          if (onDone) onDone();
        }
      };
      this._animId = requestAnimationFrame(step);
    }

    destroy() {
      if (this._animId) cancelAnimationFrame(this._animId);
      for (const [evt, fn] of Object.entries(this._handlers)) {
        this.canvas.removeEventListener(evt, fn);
      }
      this._resizeObs.disconnect();
      this.tooltip.destroy();
    }

    _mousePos(e) {
      const r = this.canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, cx: e.clientX, cy: e.clientY };
    }

    _clear() {
      this.ctx.clearRect(0, 0, this.w, this.h);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  1. DonutChart
   * ═══════════════════════════════════════════════════════════════════════════ */
  function DonutChart(canvasId, data, options = {}) {
    const chart = new BaseChart(canvasId);
    const ctx = chart.ctx;
    let hoverIdx = -1;
    let progress = 0;

    const cfg = {
      lineWidth: options.lineWidth || 28,
      centerText: options.centerText || null,  // null = show total
      centerLabel: options.centerLabel || '',
      innerRadiusRatio: options.innerRadiusRatio || 0.62,
      legendHeight: options.legendHeight || 60,
      ...options,
    };

    function total() { return data.reduce((s, d) => s + d.value, 0); }

    chart.draw = function (t) {
      progress = t;
      ctx.save();
      chart._clear();

      const chartH = chart.h - cfg.legendHeight;
      const cx = chart.w / 2;
      const cy = chartH / 2;
      const radius = Math.min(cx, cy) - cfg.lineWidth / 2 - 8;
      const innerR = radius * cfg.innerRadiusRatio;

      const sum = total();
      let startAngle = -Math.PI / 2;
      const arcs = [];

      data.forEach((d, i) => {
        const sweep = (d.value / sum) * 2 * Math.PI * t;
        arcs.push({ start: startAngle, end: startAngle + sweep, color: d.color || PALETTE[i % PALETTE.length] });
        startAngle += sweep;
      });

      /* Draw arcs */
      arcs.forEach((a, i) => {
        ctx.beginPath();
        ctx.arc(cx, cy, radius, a.start, a.end);
        ctx.arc(cx, cy, innerR, a.end, a.start, true);
        ctx.closePath();

        if (i === hoverIdx) {
          ctx.shadowColor = a.color;
          ctx.shadowBlur = 18;
        }
        ctx.fillStyle = i === hoverIdx ? a.color : hexToRgba(a.color, 0.85);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      /* Center text */
      if (t > 0.3) {
        const cAlpha = clamp((t - 0.3) / 0.4, 0, 1);
        ctx.globalAlpha = cAlpha;
        const centerVal = cfg.centerText != null ? cfg.centerText : formatNumber(sum);
        ctx.fillStyle = COLORS.text;
        ctx.font = `700 ${Math.round(radius * 0.28)}px ${FONT_DATA}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(centerVal, cx, cy - 6);
        if (cfg.centerLabel) {
          ctx.fillStyle = COLORS.textDim;
          ctx.font = `500 ${Math.round(radius * 0.12)}px ${FONT_UI}`;
          ctx.fillText(cfg.centerLabel, cx, cy + radius * 0.18);
        }
        ctx.globalAlpha = 1;
      }

      /* Legend */
      const legendY = chartH + 12;
      const itemW = Math.min(140, chart.w / Math.min(data.length, 4));
      const totalLegendW = data.length * itemW;
      let lx = (chart.w - totalLegendW) / 2;
      data.forEach((d, i) => {
        ctx.fillStyle = d.color || PALETTE[i % PALETTE.length];
        ctx.beginPath();
        ctx.arc(lx + 7, legendY + 7, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = i === hoverIdx ? COLORS.text : COLORS.textDim;
        ctx.font = `500 11px ${FONT_UI}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const label = d.label.length > 12 ? d.label.slice(0, 11) + '…' : d.label;
        ctx.fillText(label, lx + 16, legendY + 7);
        lx += itemW;
      });

      ctx.restore();
    };

    /* Hit test */
    function hitTest(mx, my) {
      const chartH = chart.h - cfg.legendHeight;
      const cx = chart.w / 2;
      const cy = chartH / 2;
      const radius = Math.min(cx, cy) - cfg.lineWidth / 2 - 8;
      const innerR = radius * cfg.innerRadiusRatio;
      const dx = mx - cx, dy = my - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < innerR || dist > radius) return -1;
      let angle = Math.atan2(dy, dx) + Math.PI / 2;
      if (angle < 0) angle += Math.PI * 2;
      const sum = total();
      let cum = 0;
      for (let i = 0; i < data.length; i++) {
        cum += data[i].value / sum;
        if (angle / (Math.PI * 2) <= cum) return i;
      }
      return -1;
    }

    chart._listen('mousemove', e => {
      const { x, y, cx: ex, cy: ey } = chart._mousePos(e);
      const idx = hitTest(x, y);
      if (idx !== hoverIdx) {
        hoverIdx = idx;
        chart.draw(progress);
      }
      if (idx >= 0) {
        const d = data[idx];
        const pct = ((d.value / total()) * 100).toFixed(1);
        chart.tooltip.show(ex, ey,
          `<div style="font-weight:600;margin-bottom:3px;color:${d.color || PALETTE[idx % PALETTE.length]}">${d.label}</div>` +
          `<span style="font-family:${FONT_DATA};font-size:14px">${formatNumber(d.value)}</span>` +
          `<span style="color:${COLORS.textDim};margin-left:6px">(${pct}%)</span>`);
      } else {
        chart.tooltip.hide();
      }
    });

    chart._listen('mouseleave', () => { hoverIdx = -1; chart.tooltip.hide(); chart.draw(progress); });

    chart.update = function (newData) { data = newData; chart.animate(800, ease.outCubic, t => chart.draw(t)); };
    chart.animate(800, ease.outCubic, t => chart.draw(t));
    return chart;
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  2. BarChart
   * ═══════════════════════════════════════════════════════════════════════════ */
  function BarChart(canvasId, data, options = {}) {
    const chart = new BaseChart(canvasId);
    const ctx = chart.ctx;
    let hoverBar = null; // { di, bi }
    let progress = 0;

    const cfg = {
      padding: { top: 24, right: 20, bottom: 48, left: 52 },
      barRadius: 4,
      barGap: 4,
      ...options,
    };

    function maxVal() {
      let m = 0;
      data.datasets.forEach(ds => ds.values.forEach(v => { if (v > m) m = v; }));
      return m || 1;
    }

    chart.draw = function (t) {
      progress = t;
      ctx.save();
      chart._clear();

      const p = cfg.padding;
      const plotW = chart.w - p.left - p.right;
      const plotH = chart.h - p.top - p.bottom;
      const mv = maxVal();
      const niceMax = Math.ceil(mv / Math.pow(10, Math.floor(Math.log10(mv || 1)))) * Math.pow(10, Math.floor(Math.log10(mv || 1)));
      const numBars = data.labels.length;
      const numDs = data.datasets.length;
      const groupW = plotW / numBars;
      const barW = Math.max(4, (groupW - cfg.barGap * (numDs + 1)) / numDs);

      /* Grid lines */
      const gridSteps = 5;
      ctx.strokeStyle = hexToRgba(COLORS.slate, 0.15);
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      for (let i = 0; i <= gridSteps; i++) {
        const gy = p.top + plotH - (plotH / gridSteps) * i;
        ctx.beginPath();
        ctx.moveTo(p.left, gy);
        ctx.lineTo(chart.w - p.right, gy);
        ctx.stroke();
        /* Y labels */
        ctx.fillStyle = COLORS.textDim;
        ctx.font = `500 10px ${FONT_DATA}`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(formatNumber(Math.round(niceMax / gridSteps * i)), p.left - 8, gy);
      }
      ctx.setLineDash([]);

      /* X labels */
      ctx.fillStyle = COLORS.textDim;
      ctx.font = `500 11px ${FONT_UI}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      data.labels.forEach((lbl, i) => {
        const x = p.left + groupW * i + groupW / 2;
        ctx.fillText(lbl, x, chart.h - p.bottom + 10);
      });

      /* Bars */
      const barRects = [];
      data.datasets.forEach((ds, di) => {
        const color = ds.color || PALETTE[di % PALETTE.length];
        ds.values.forEach((v, bi) => {
          const x = p.left + groupW * bi + cfg.barGap + (barW + cfg.barGap) * di;
          const barH = (v / niceMax) * plotH * t;
          const y = p.top + plotH - barH;
          const isHover = hoverBar && hoverBar.di === di && hoverBar.bi === bi;

          barRects.push({ x, y, w: barW, h: barH, di, bi, color, value: v, label: ds.label, category: data.labels[bi] });

          /* Rounded rect */
          ctx.beginPath();
          const r = Math.min(cfg.barRadius, barW / 2, barH);
          if (barH < 1) { ctx.closePath(); return; }
          ctx.moveTo(x, y + barH);
          ctx.lineTo(x, y + r);
          ctx.arcTo(x, y, x + r, y, r);
          ctx.arcTo(x + barW, y, x + barW, y + r, r);
          ctx.lineTo(x + barW, y + barH);
          ctx.closePath();

          if (isHover) {
            ctx.shadowColor = color;
            ctx.shadowBlur = 14;
          }
          ctx.fillStyle = isHover ? color : hexToRgba(color, 0.78);
          ctx.fill();
          ctx.shadowBlur = 0;
        });
      });

      chart._barRects = barRects;
      ctx.restore();
    };

    function hitTest(mx, my) {
      if (!chart._barRects) return null;
      for (const r of chart._barRects) {
        if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) {
          return r;
        }
      }
      return null;
    }

    chart._listen('mousemove', e => {
      const { x, y, cx: ex, cy: ey } = chart._mousePos(e);
      const hit = hitTest(x, y);
      const newHover = hit ? { di: hit.di, bi: hit.bi } : null;
      if (JSON.stringify(newHover) !== JSON.stringify(hoverBar)) {
        hoverBar = newHover;
        chart.draw(progress);
      }
      if (hit) {
        chart.tooltip.show(ex, ey,
          `<div style="color:${hit.color};font-weight:600">${hit.label} — ${hit.category}</div>` +
          `<span style="font-family:${FONT_DATA};font-size:15px">${formatNumber(hit.value)}</span>`);
      } else {
        chart.tooltip.hide();
      }
    });
    chart._listen('mouseleave', () => { hoverBar = null; chart.tooltip.hide(); chart.draw(progress); });

    chart.update = function (newData) { data = newData; chart.animate(600, ease.outCubic, t => chart.draw(t)); };
    chart.animate(600, ease.outCubic, t => chart.draw(t));
    return chart;
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  3. LineChart
   * ═══════════════════════════════════════════════════════════════════════════ */
  function LineChart(canvasId, data, options = {}) {
    const chart = new BaseChart(canvasId);
    const ctx = chart.ctx;
    let hoverIdx = -1;
    let progress = 0;

    const cfg = {
      padding: { top: 24, right: 20, bottom: 48, left: 52 },
      dotRadius: 4,
      lineWidth: 2.5,
      fill: true,
      ...options,
    };

    function maxVal() {
      let m = 0;
      data.datasets.forEach(ds => ds.values.forEach(v => { if (v > m) m = v; }));
      return m || 1;
    }

    function buildPoints(ds, t) {
      const p = cfg.padding;
      const plotW = chart.w - p.left - p.right;
      const plotH = chart.h - p.top - p.bottom;
      const mv = maxVal();
      const niceMax = Math.ceil(mv * 1.1);
      const n = ds.values.length;
      const pts = [];
      for (let i = 0; i < n; i++) {
        const x = p.left + (plotW / (n - 1 || 1)) * i;
        const y = p.top + plotH - (ds.values[i] / niceMax) * plotH;
        pts.push({ x, y: lerp(p.top + plotH, y, t), rawY: y, val: ds.values[i] });
      }
      return pts;
    }

    function bezierLine(pts) {
      if (pts.length < 2) return;
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 0; i < pts.length - 1; i++) {
        const cpx = (pts[i].x + pts[i + 1].x) / 2;
        ctx.bezierCurveTo(cpx, pts[i].y, cpx, pts[i + 1].y, pts[i + 1].x, pts[i + 1].y);
      }
    }

    chart.draw = function (t) {
      progress = t;
      ctx.save();
      chart._clear();

      const p = cfg.padding;
      const plotW = chart.w - p.left - p.right;
      const plotH = chart.h - p.top - p.bottom;
      const mv = maxVal();
      const niceMax = Math.ceil(mv * 1.1);

      /* Grid */
      const gridSteps = 5;
      ctx.strokeStyle = hexToRgba(COLORS.slate, 0.15);
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      for (let i = 0; i <= gridSteps; i++) {
        const gy = p.top + plotH - (plotH / gridSteps) * i;
        ctx.beginPath();
        ctx.moveTo(p.left, gy);
        ctx.lineTo(chart.w - p.right, gy);
        ctx.stroke();
        ctx.fillStyle = COLORS.textDim;
        ctx.font = `500 10px ${FONT_DATA}`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(formatNumber(Math.round(niceMax / gridSteps * i)), p.left - 8, gy);
      }
      ctx.setLineDash([]);

      /* X labels */
      ctx.fillStyle = COLORS.textDim;
      ctx.font = `500 11px ${FONT_UI}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const n = data.labels.length;
      data.labels.forEach((lbl, i) => {
        const x = p.left + (plotW / (n - 1 || 1)) * i;
        ctx.fillText(lbl, x, chart.h - p.bottom + 10);
      });

      /* Draw lines with clip for left-to-right reveal */
      const clipX = p.left + plotW * t;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, clipX, chart.h);
      ctx.clip();

      data.datasets.forEach((ds, di) => {
        const color = ds.color || PALETTE[di % PALETTE.length];
        const pts = buildPoints(ds, 1);

        /* Gradient fill */
        if (cfg.fill) {
          const grad = ctx.createLinearGradient(0, p.top, 0, p.top + plotH);
          grad.addColorStop(0, hexToRgba(color, 0.25));
          grad.addColorStop(1, hexToRgba(color, 0));
          ctx.beginPath();
          bezierLine(pts);
          ctx.lineTo(pts[pts.length - 1].x, p.top + plotH);
          ctx.lineTo(pts[0].x, p.top + plotH);
          ctx.closePath();
          ctx.fillStyle = grad;
          ctx.fill();
        }

        /* Line */
        ctx.beginPath();
        bezierLine(pts);
        ctx.strokeStyle = color;
        ctx.lineWidth = cfg.lineWidth;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();

        /* Hover dots */
        if (hoverIdx >= 0 && hoverIdx < pts.length) {
          const hp = pts[hoverIdx];
          ctx.beginPath();
          ctx.arc(hp.x, hp.y, cfg.dotRadius + 3, 0, Math.PI * 2);
          ctx.fillStyle = hexToRgba(color, 0.25);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(hp.x, hp.y, cfg.dotRadius, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
          ctx.strokeStyle = COLORS.bg;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });
      ctx.restore();

      /* Hover vertical line */
      if (hoverIdx >= 0) {
        const x = p.left + (plotW / (n - 1 || 1)) * hoverIdx;
        ctx.beginPath();
        ctx.moveTo(x, p.top);
        ctx.lineTo(x, p.top + plotH);
        ctx.strokeStyle = hexToRgba(COLORS.slate, 0.3);
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.restore();
    };

    chart._listen('mousemove', e => {
      const { x, cx: ex, cy: ey } = chart._mousePos(e);
      const p = cfg.padding;
      const plotW = chart.w - p.left - p.right;
      const n = data.labels.length;
      let idx = Math.round((x - p.left) / (plotW / (n - 1 || 1)));
      idx = clamp(idx, 0, n - 1);
      if (x < p.left - 10 || x > chart.w - p.right + 10) idx = -1;
      if (idx !== hoverIdx) { hoverIdx = idx; chart.draw(progress); }
      if (idx >= 0) {
        let html = `<div style="font-weight:600;margin-bottom:4px">${data.labels[idx]}</div>`;
        data.datasets.forEach((ds, di) => {
          const c = ds.color || PALETTE[di % PALETTE.length];
          html += `<div style="display:flex;align-items:center;gap:6px;margin-top:2px">
            <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${c}"></span>
            <span style="color:${COLORS.textDim}">${ds.label}:</span>
            <span style="font-family:${FONT_DATA};font-weight:600">${formatNumber(ds.values[idx])}</span></div>`;
        });
        chart.tooltip.show(ex, ey, html);
      } else {
        chart.tooltip.hide();
      }
    });
    chart._listen('mouseleave', () => { hoverIdx = -1; chart.tooltip.hide(); chart.draw(progress); });

    chart.update = function (newData) { data = newData; chart.animate(1000, ease.inOutQuad, t => chart.draw(t)); };
    chart.animate(1000, ease.inOutQuad, t => chart.draw(t));
    return chart;
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  4. GaugeChart
   * ═══════════════════════════════════════════════════════════════════════════ */
  function GaugeChart(canvasId, value, max, options = {}) {
    const chart = new BaseChart(canvasId);
    const ctx = chart.ctx;
    let progress = 0;

    const cfg = {
      label: options.label || '',
      thresholds: options.thresholds || [0.33, 0.66],  // fraction breakpoints
      arcWidth: options.arcWidth || 22,
      suffix: options.suffix || '',
      ...options,
    };

    function valueColor(ratio) {
      if (ratio < cfg.thresholds[0]) return COLORS.rose;
      if (ratio < cfg.thresholds[1]) return COLORS.amber;
      return COLORS.emerald;
    }

    chart.draw = function (t) {
      progress = t;
      ctx.save();
      chart._clear();

      const cx = chart.w / 2;
      const cy = chart.h * 0.62;
      const radius = Math.min(cx, cy) - cfg.arcWidth / 2 - 12;
      const startA = Math.PI;
      const endA   = 2 * Math.PI;
      const ratio  = clamp(value / max, 0, 1);
      const currentAngle = startA + (endA - startA) * ratio * t;

      /* Background arc */
      ctx.beginPath();
      ctx.arc(cx, cy, radius, startA, endA);
      ctx.strokeStyle = hexToRgba(COLORS.slate, 0.18);
      ctx.lineWidth = cfg.arcWidth;
      ctx.lineCap = 'round';
      ctx.stroke();

      /* Gradient arc */
      const grad = ctx.createLinearGradient(cx - radius, cy, cx + radius, cy);
      grad.addColorStop(0, COLORS.rose);
      grad.addColorStop(0.5, COLORS.amber);
      grad.addColorStop(1, COLORS.emerald);
      ctx.beginPath();
      ctx.arc(cx, cy, radius, startA, currentAngle);
      ctx.strokeStyle = grad;
      ctx.lineWidth = cfg.arcWidth;
      ctx.lineCap = 'round';
      ctx.stroke();

      /* Needle tip dot */
      const needleX = cx + radius * Math.cos(currentAngle);
      const needleY = cy + radius * Math.sin(currentAngle);
      ctx.beginPath();
      ctx.arc(needleX, needleY, cfg.arcWidth / 2 + 2, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(valueColor(ratio * t), 0.3);
      ctx.fill();

      /* Center value */
      const displayVal = Math.round(value * t);
      ctx.fillStyle = COLORS.text;
      ctx.font = `700 ${Math.round(radius * 0.36)}px ${FONT_DATA}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(displayVal + cfg.suffix, cx, cy - 4);

      /* Label */
      if (cfg.label) {
        ctx.fillStyle = COLORS.textDim;
        ctx.font = `500 ${Math.round(radius * 0.14)}px ${FONT_UI}`;
        ctx.fillText(cfg.label, cx, cy + radius * 0.24);
      }

      /* Min / Max labels */
      ctx.fillStyle = COLORS.textDim;
      ctx.font = `500 10px ${FONT_DATA}`;
      ctx.textAlign = 'center';
      ctx.fillText('0', cx - radius, cy + 18);
      ctx.fillText(formatNumber(max), cx + radius, cy + 18);

      ctx.restore();
    };

    chart.update = function (newVal, newMax) {
      value = newVal;
      if (newMax !== undefined) max = newMax;
      chart.animate(1000, ease.outCubic, t => chart.draw(t));
    };
    chart.animate(1000, ease.outCubic, t => chart.draw(t));
    return chart;
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  5. RiskMatrix
   * ═══════════════════════════════════════════════════════════════════════════ */
  function RiskMatrix(canvasId, risks, options = {}) {
    const chart = new BaseChart(canvasId);
    const ctx = chart.ctx;
    let hoverRisk = null;
    let progress = 0;

    const cfg = {
      size: 5,
      impactLabels:     options.impactLabels     || ['Negligible', 'Minor', 'Moderate', 'Major', 'Catastrophic'],
      likelihoodLabels: options.likelihoodLabels  || ['Rare', 'Unlikely', 'Possible', 'Likely', 'Almost Certain'],
      onClick: options.onClick || null,
      padding: { top: 20, right: 20, bottom: 56, left: 90 },
      ...options,
    };

    /* Risk score → color */
    function cellColor(li, im) {
      const score = (li + 1) * (im + 1);
      if (score <= 4)  return hexToRgba(COLORS.emerald, 0.55);
      if (score <= 9)  return hexToRgba(COLORS.amber, 0.40);
      if (score <= 15) return hexToRgba('#f97316', 0.50);  // orange
      return hexToRgba(COLORS.rose, 0.55);
    }

    chart.draw = function (t) {
      progress = t;
      ctx.save();
      chart._clear();

      const p = cfg.padding;
      const gridW = chart.w - p.left - p.right;
      const gridH = chart.h - p.top - p.bottom;
      const cellW = gridW / cfg.size;
      const cellH = gridH / cfg.size;

      /* Cells */
      for (let li = 0; li < cfg.size; li++) {
        for (let im = 0; im < cfg.size; im++) {
          const x = p.left + im * cellW;
          const y = p.top + (cfg.size - 1 - li) * cellH;
          ctx.globalAlpha = t;
          ctx.fillStyle = cellColor(li, im);
          ctx.fillRect(x + 1, y + 1, cellW - 2, cellH - 2);
          ctx.globalAlpha = 1;
          /* cell border */
          ctx.strokeStyle = hexToRgba(COLORS.slate, 0.15);
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 1, y + 1, cellW - 2, cellH - 2);
        }
      }

      /* Y-axis labels (Likelihood) */
      ctx.fillStyle = COLORS.textDim;
      ctx.font = `500 10px ${FONT_UI}`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (let li = 0; li < cfg.size; li++) {
        const y = p.top + (cfg.size - 1 - li) * cellH + cellH / 2;
        ctx.fillText(cfg.likelihoodLabels[li], p.left - 8, y);
      }

      /* X-axis labels (Impact) */
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      for (let im = 0; im < cfg.size; im++) {
        const x = p.left + im * cellW + cellW / 2;
        ctx.fillText(cfg.impactLabels[im], x, chart.h - p.bottom + 8);
      }

      /* Axis titles */
      ctx.fillStyle = COLORS.text;
      ctx.font = `600 12px ${FONT_UI}`;
      ctx.textAlign = 'center';
      ctx.fillText('Impact →', p.left + gridW / 2, chart.h - p.bottom + 32);
      ctx.save();
      ctx.translate(14, p.top + gridH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('Likelihood →', 0, 0);
      ctx.restore();

      /* Plot risk dots */
      risks.forEach(r => {
        const li = clamp(r.likelihood - 1, 0, cfg.size - 1);
        const im = clamp(r.impact - 1, 0, cfg.size - 1);
        const cx = p.left + im * cellW + cellW / 2;
        const cy = p.top + (cfg.size - 1 - li) * cellH + cellH / 2;
        const isHover = hoverRisk && hoverRisk.id === r.id;
        const dotR = Math.min(cellW, cellH) * 0.22 * t;

        ctx.beginPath();
        ctx.arc(cx, cy, dotR + (isHover ? 4 : 0), 0, Math.PI * 2);
        if (isHover) {
          ctx.shadowColor = COLORS.text;
          ctx.shadowBlur = 14;
        }
        ctx.fillStyle = isHover ? COLORS.text : hexToRgba(COLORS.text, 0.9);
        ctx.fill();
        ctx.shadowBlur = 0;

        /* Tiny label */
        if (cellW > 50) {
          ctx.fillStyle = COLORS.bg;
          ctx.font = `700 9px ${FONT_DATA}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const shortLabel = (r.label || r.id || '').slice(0, 3).toUpperCase();
          ctx.fillText(shortLabel, cx, cy);
        }
      });

      ctx.restore();
    };

    function hitTest(mx, my) {
      const p = cfg.padding;
      const gridW = chart.w - p.left - p.right;
      const gridH = chart.h - p.top - p.bottom;
      const cellW = gridW / cfg.size;
      const cellH = gridH / cfg.size;
      for (const r of risks) {
        const li = clamp(r.likelihood - 1, 0, cfg.size - 1);
        const im = clamp(r.impact - 1, 0, cfg.size - 1);
        const cx = p.left + im * cellW + cellW / 2;
        const cy = p.top + (cfg.size - 1 - li) * cellH + cellH / 2;
        const dist = Math.sqrt((mx - cx) ** 2 + (my - cy) ** 2);
        if (dist < Math.min(cellW, cellH) * 0.3) return r;
      }
      return null;
    }

    chart._listen('mousemove', e => {
      const { x, y, cx: ex, cy: ey } = chart._mousePos(e);
      const hit = hitTest(x, y);
      if (hit !== hoverRisk) { hoverRisk = hit; chart.draw(progress); }
      if (hit) {
        chart.tooltip.show(ex, ey,
          `<div style="font-weight:600;margin-bottom:3px">${hit.label || hit.id}</div>` +
          `<div style="color:${COLORS.textDim};font-size:12px">Likelihood: ${hit.likelihood} · Impact: ${hit.impact}</div>` +
          `<div style="color:${COLORS.textDim};font-size:12px">Score: ${hit.likelihood * hit.impact}</div>`);
      } else {
        chart.tooltip.hide();
      }
    });
    chart._listen('mouseleave', () => { hoverRisk = null; chart.tooltip.hide(); chart.draw(progress); });

    chart._listen('click', e => {
      const { x, y } = chart._mousePos(e);
      const p = cfg.padding;
      const gridW = chart.w - p.left - p.right;
      const gridH = chart.h - p.top - p.bottom;
      const cellW = gridW / cfg.size;
      const cellH = gridH / cfg.size;
      const im = Math.floor((x - p.left) / cellW);
      const li = cfg.size - 1 - Math.floor((y - p.top) / cellH);
      if (cfg.onClick && im >= 0 && im < cfg.size && li >= 0 && li < cfg.size) {
        const hit = hitTest(x, y);
        cfg.onClick({ likelihood: li + 1, impact: im + 1, risk: hit });
      }
    });

    chart.update = function (newRisks) { risks = newRisks; chart.animate(800, ease.outCubic, t => chart.draw(t)); };
    chart.animate(800, ease.outCubic, t => chart.draw(t));
    return chart;
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  6. HeatMap
   * ═══════════════════════════════════════════════════════════════════════════ */
  function HeatMap(canvasId, data, options = {}) {
    const chart = new BaseChart(canvasId);
    const ctx = chart.ctx;
    let hoverCell = null;
    let progress = 0;

    const cfg = {
      padding: { top: 20, right: 20, bottom: 56, left: 80 },
      colorLow:  options.colorLow  || COLORS.blue,
      colorHigh: options.colorHigh || COLORS.rose,
      ...options,
    };

    function getRange() {
      let mn = Infinity, mx = -Infinity;
      data.values.forEach(row => row.forEach(v => { mn = Math.min(mn, v); mx = Math.max(mx, v); }));
      return { min: mn, max: mx || 1 };
    }

    function interpolateColor(ratio) {
      const lo = hexToRgba(cfg.colorLow, 1).match(/\d+/g).map(Number);
      const hi = hexToRgba(cfg.colorHigh, 1).match(/\d+/g).map(Number);
      const r = Math.round(lerp(lo[0], hi[0], ratio));
      const g = Math.round(lerp(lo[1], hi[1], ratio));
      const b = Math.round(lerp(lo[2], hi[2], ratio));
      return `rgba(${r},${g},${b},${0.25 + ratio * 0.65})`;
    }

    chart.draw = function (t) {
      progress = t;
      ctx.save();
      chart._clear();

      const p = cfg.padding;
      const gridW = chart.w - p.left - p.right;
      const gridH = chart.h - p.top - p.bottom;
      const nRows = data.rows.length;
      const nCols = data.cols.length;
      const cellW = gridW / nCols;
      const cellH = gridH / nRows;
      const range = getRange();

      for (let ri = 0; ri < nRows; ri++) {
        for (let ci = 0; ci < nCols; ci++) {
          const v = data.values[ri][ci];
          const ratio = (v - range.min) / (range.max - range.min || 1);
          const x = p.left + ci * cellW;
          const y = p.top + ri * cellH;
          const isHover = hoverCell && hoverCell.r === ri && hoverCell.c === ci;

          ctx.globalAlpha = t;
          ctx.fillStyle = interpolateColor(ratio);
          const inset = isHover ? 0 : 1;
          ctx.fillRect(x + inset, y + inset, cellW - inset * 2, cellH - inset * 2);
          ctx.globalAlpha = 1;

          if (isHover) {
            ctx.strokeStyle = COLORS.text;
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 1, y + 1, cellW - 2, cellH - 2);
          }

          /* Value text inside cell */
          if (cellW > 36 && cellH > 22) {
            ctx.fillStyle = ratio > 0.5 ? COLORS.text : COLORS.textDim;
            ctx.font = `600 10px ${FONT_DATA}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.globalAlpha = t;
            ctx.fillText(v, x + cellW / 2, y + cellH / 2);
            ctx.globalAlpha = 1;
          }
        }
      }

      /* Row labels */
      ctx.fillStyle = COLORS.textDim;
      ctx.font = `500 10px ${FONT_UI}`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      data.rows.forEach((lbl, i) => {
        ctx.fillText(lbl, p.left - 8, p.top + i * cellH + cellH / 2);
      });

      /* Column labels */
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      data.cols.forEach((lbl, i) => {
        ctx.save();
        const x = p.left + i * cellW + cellW / 2;
        const y = chart.h - p.bottom + 8;
        ctx.translate(x, y);
        if (lbl.length > 8) ctx.rotate(-0.4);
        ctx.fillText(lbl, 0, 0);
        ctx.restore();
      });

      ctx.restore();
    };

    chart._listen('mousemove', e => {
      const { x, y, cx: ex, cy: ey } = chart._mousePos(e);
      const p = cfg.padding;
      const gridW = chart.w - p.left - p.right;
      const gridH = chart.h - p.top - p.bottom;
      const cellW = gridW / data.cols.length;
      const cellH = gridH / data.rows.length;
      const ci = Math.floor((x - p.left) / cellW);
      const ri = Math.floor((y - p.top) / cellH);
      const newHover = (ci >= 0 && ci < data.cols.length && ri >= 0 && ri < data.rows.length)
        ? { r: ri, c: ci } : null;
      if (JSON.stringify(newHover) !== JSON.stringify(hoverCell)) {
        hoverCell = newHover;
        chart.draw(progress);
      }
      if (newHover) {
        chart.tooltip.show(ex, ey,
          `<div style="font-weight:600">${data.rows[ri]} × ${data.cols[ci]}</div>` +
          `<span style="font-family:${FONT_DATA};font-size:15px">${formatNumber(data.values[ri][ci])}</span>`);
      } else {
        chart.tooltip.hide();
      }
    });
    chart._listen('mouseleave', () => { hoverCell = null; chart.tooltip.hide(); chart.draw(progress); });

    chart.update = function (newData) { data = newData; chart.animate(800, ease.outCubic, t => chart.draw(t)); };
    chart.animate(800, ease.outCubic, t => chart.draw(t));
    return chart;
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  7. RadarChart
   * ═══════════════════════════════════════════════════════════════════════════ */
  function RadarChart(canvasId, data, options = {}) {
    const chart = new BaseChart(canvasId);
    const ctx = chart.ctx;
    let progress = 0;

    const cfg = {
      rings: options.rings || 5,
      color: options.color || COLORS.blue,
      fillOpacity: options.fillOpacity || 0.2,
      ...options,
    };

    chart.draw = function (t) {
      progress = t;
      ctx.save();
      chart._clear();

      const cx = chart.w / 2;
      const cy = chart.h / 2;
      const radius = Math.min(cx, cy) - 40;
      const n = data.labels.length;
      const maxV = data.maxValue || Math.max(...data.values, 1);
      const angleStep = (Math.PI * 2) / n;

      /* Rings */
      for (let r = 1; r <= cfg.rings; r++) {
        const rr = (radius / cfg.rings) * r;
        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
          const a = -Math.PI / 2 + angleStep * i;
          const px = cx + rr * Math.cos(a);
          const py = cy + rr * Math.sin(a);
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.strokeStyle = hexToRgba(COLORS.slate, 0.15);
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      /* Spokes */
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + angleStep * i;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + radius * Math.cos(a), cy + radius * Math.sin(a));
        ctx.strokeStyle = hexToRgba(COLORS.slate, 0.12);
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      /* Data polygon */
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const idx = i % n;
        const a = -Math.PI / 2 + angleStep * idx;
        const v = (data.values[idx] / maxV) * radius * t;
        const px = cx + v * Math.cos(a);
        const py = cy + v * Math.sin(a);
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      grad.addColorStop(0, hexToRgba(cfg.color, cfg.fillOpacity + 0.15));
      grad.addColorStop(1, hexToRgba(cfg.color, cfg.fillOpacity));
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = cfg.color;
      ctx.lineWidth = 2;
      ctx.stroke();

      /* Dots on vertices */
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + angleStep * i;
        const v = (data.values[i] / maxV) * radius * t;
        const px = cx + v * Math.cos(a);
        const py = cy + v * Math.sin(a);
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fillStyle = cfg.color;
        ctx.fill();
        ctx.strokeStyle = COLORS.bg;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      /* Labels */
      ctx.fillStyle = COLORS.textDim;
      ctx.font = `500 11px ${FONT_UI}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + angleStep * i;
        const lx = cx + (radius + 20) * Math.cos(a);
        const ly = cy + (radius + 20) * Math.sin(a);
        if (Math.abs(Math.cos(a)) > 0.5) ctx.textAlign = Math.cos(a) > 0 ? 'left' : 'right';
        else ctx.textAlign = 'center';
        ctx.fillText(data.labels[i], lx, ly);
      }

      ctx.restore();
    };

    chart.update = function (newData) { data = newData; chart.animate(800, ease.outCubic, t => chart.draw(t)); };
    chart.animate(800, ease.outCubic, t => chart.draw(t));
    return chart;
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  8. AnimatedCounter
   * ═══════════════════════════════════════════════════════════════════════════ */
  function AnimatedCounter(elementId, targetValue, options = {}) {
    const el = typeof elementId === 'string'
      ? document.getElementById(elementId)
      : elementId;
    if (!el) throw new Error(`Element "${elementId}" not found`);

    const cfg = {
      duration: options.duration || 1500,
      suffix: options.suffix || '',
      prefix: options.prefix || '',
      decimals: options.decimals || 0,
      ...options,
    };

    let _animId = null;
    let currentTarget = targetValue;

    function formatVal(v) {
      const fixed = v.toFixed(cfg.decimals);
      const parts = fixed.split('.');
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return cfg.prefix + parts.join('.') + cfg.suffix;
    }

    function run(from, to) {
      if (_animId) cancelAnimationFrame(_animId);
      const start = performance.now();
      const step = now => {
        const raw = clamp((now - start) / cfg.duration, 0, 1);
        const t = ease.outExpo(raw);
        const v = lerp(from, to, t);
        el.textContent = formatVal(v);
        if (raw < 1) _animId = requestAnimationFrame(step);
        else _animId = null;
      };
      _animId = requestAnimationFrame(step);
    }

    run(0, targetValue);

    return {
      update(newTarget) {
        const prev = currentTarget;
        currentTarget = newTarget;
        run(prev, newTarget);
      },
      destroy() { if (_animId) cancelAnimationFrame(_animId); },
    };
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  9. Sparkline
   * ═══════════════════════════════════════════════════════════════════════════ */
  function Sparkline(canvasId, values, color) {
    const chart = new BaseChart(canvasId);
    const ctx = chart.ctx;
    color = color || COLORS.blue;
    let progress = 0;

    chart.draw = function (t) {
      progress = t;
      ctx.save();
      chart._clear();

      const n = values.length;
      if (n < 2) { ctx.restore(); return; }
      const mn = Math.min(...values);
      const mx = Math.max(...values) || 1;
      const range = mx - mn || 1;
      const pad = 2;
      const plotW = chart.w - pad * 2;
      const plotH = chart.h - pad * 2;

      function pt(i) {
        return {
          x: pad + (plotW / (n - 1)) * i,
          y: pad + plotH - ((values[i] - mn) / range) * plotH,
        };
      }

      /* Clip for animation */
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, chart.w * t, chart.h);
      ctx.clip();

      /* Gradient fill */
      const grad = ctx.createLinearGradient(0, 0, 0, chart.h);
      grad.addColorStop(0, hexToRgba(color, 0.2));
      grad.addColorStop(1, hexToRgba(color, 0));
      ctx.beginPath();
      const p0 = pt(0);
      ctx.moveTo(p0.x, p0.y);
      for (let i = 0; i < n - 1; i++) {
        const a = pt(i), b = pt(i + 1);
        const cpx = (a.x + b.x) / 2;
        ctx.bezierCurveTo(cpx, a.y, cpx, b.y, b.x, b.y);
      }
      const last = pt(n - 1);
      ctx.lineTo(last.x, chart.h);
      ctx.lineTo(p0.x, chart.h);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      /* Line */
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      for (let i = 0; i < n - 1; i++) {
        const a = pt(i), b = pt(i + 1);
        const cpx = (a.x + b.x) / 2;
        ctx.bezierCurveTo(cpx, a.y, cpx, b.y, b.x, b.y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.lineJoin = 'round';
      ctx.stroke();

      ctx.restore();

      /* End dot */
      if (t > 0.9) {
        ctx.beginPath();
        ctx.arc(last.x, last.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      }

      ctx.restore();
    };

    chart.update = function (newVals, newColor) {
      values = newVals;
      if (newColor) color = newColor;
      chart.animate(600, ease.outCubic, t => chart.draw(t));
    };
    chart.animate(600, ease.outCubic, t => chart.draw(t));
    return chart;
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  10. StackedBar (horizontal)
   * ═══════════════════════════════════════════════════════════════════════════ */
  function StackedBar(canvasId, data, options = {}) {
    const chart = new BaseChart(canvasId);
    const ctx = chart.ctx;
    let hoverSegment = null;
    let progress = 0;

    const cfg = {
      padding: { top: 16, right: 20, bottom: 48, left: 100 },
      barHeight: options.barHeight || 28,
      barGap: options.barGap || 12,
      percentMode: options.percentMode || false,
      barRadius: options.barRadius || 4,
      ...options,
    };

    function rowTotal(bi) {
      return data.datasets.reduce((s, ds) => s + (ds.values[bi] || 0), 0);
    }
    function globalMax() {
      let m = 0;
      for (let bi = 0; bi < data.labels.length; bi++) {
        const t = rowTotal(bi);
        if (t > m) m = t;
      }
      return m || 1;
    }

    chart.draw = function (t) {
      progress = t;
      ctx.save();
      chart._clear();

      const p = cfg.padding;
      const plotW = chart.w - p.left - p.right;
      const gm = globalMax();
      const segments = [];

      data.labels.forEach((lbl, bi) => {
        const y = p.top + bi * (cfg.barHeight + cfg.barGap);
        let x = p.left;
        const rt = rowTotal(bi);
        const denom = cfg.percentMode ? rt : gm;

        data.datasets.forEach((ds, di) => {
          const v = ds.values[bi] || 0;
          const segW = (v / denom) * plotW * t;
          const color = ds.color || PALETTE[di % PALETTE.length];
          const isHover = hoverSegment && hoverSegment.di === di && hoverSegment.bi === bi;

          if (segW > 0) {
            ctx.fillStyle = isHover ? color : hexToRgba(color, 0.78);
            if (isHover) { ctx.shadowColor = color; ctx.shadowBlur = 10; }

            /* Simple rounded rect for first & last segments */
            const isFirst = di === 0;
            const isLast = di === data.datasets.length - 1 || data.datasets.slice(di + 1).every(d => (d.values[bi] || 0) === 0);
            const r = cfg.barRadius;

            ctx.beginPath();
            if (isFirst && isLast) {
              ctx.roundRect(x, y, segW, cfg.barHeight, r);
            } else if (isFirst) {
              ctx.roundRect(x, y, segW, cfg.barHeight, [r, 0, 0, r]);
            } else if (isLast) {
              ctx.roundRect(x, y, segW, cfg.barHeight, [0, r, r, 0]);
            } else {
              ctx.rect(x, y, segW, cfg.barHeight);
            }
            ctx.fill();
            ctx.shadowBlur = 0;

            segments.push({ x, y, w: segW, h: cfg.barHeight, di, bi, color, value: v, dsLabel: ds.label, catLabel: lbl, rt });
          }
          x += segW;
        });

        /* Row label */
        ctx.fillStyle = COLORS.textDim;
        ctx.font = `500 11px ${FONT_UI}`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(lbl, p.left - 10, y + cfg.barHeight / 2);
      });

      chart._segments = segments;

      /* Legend */
      const legendY = p.top + data.labels.length * (cfg.barHeight + cfg.barGap) + 16;
      let lx = p.left;
      data.datasets.forEach((ds, di) => {
        const c = ds.color || PALETTE[di % PALETTE.length];
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(lx + 6, legendY + 6, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = COLORS.textDim;
        ctx.font = `500 11px ${FONT_UI}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(ds.label, lx + 16, legendY + 6);
        lx += ctx.measureText(ds.label).width + 36;
      });

      ctx.restore();
    };

    chart._listen('mousemove', e => {
      const { x, y, cx: ex, cy: ey } = chart._mousePos(e);
      let hit = null;
      if (chart._segments) {
        for (const s of chart._segments) {
          if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) { hit = s; break; }
        }
      }
      const newH = hit ? { di: hit.di, bi: hit.bi } : null;
      if (JSON.stringify(newH) !== JSON.stringify(hoverSegment)) {
        hoverSegment = newH;
        chart.draw(progress);
      }
      if (hit) {
        const pct = ((hit.value / hit.rt) * 100).toFixed(1);
        chart.tooltip.show(ex, ey,
          `<div style="font-weight:600;color:${hit.color}">${hit.dsLabel}</div>` +
          `<div style="color:${COLORS.textDim}">${hit.catLabel}</div>` +
          `<span style="font-family:${FONT_DATA};font-size:14px">${formatNumber(hit.value)}</span>` +
          `<span style="color:${COLORS.textDim};margin-left:6px">(${pct}%)</span>`);
      } else {
        chart.tooltip.hide();
      }
    });
    chart._listen('mouseleave', () => { hoverSegment = null; chart.tooltip.hide(); chart.draw(progress); });

    chart.update = function (newData, newOpts) {
      data = newData;
      if (newOpts) Object.assign(cfg, newOpts);
      chart.animate(600, ease.outCubic, t => chart.draw(t));
    };
    chart.animate(600, ease.outCubic, t => chart.draw(t));
    return chart;
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  Public API
   * ═══════════════════════════════════════════════════════════════════════════ */
  window.Charts = {
    COLORS,
    PALETTE,
    DonutChart,
    BarChart,
    LineChart,
    GaugeChart,
    RiskMatrix,
    HeatMap,
    RadarChart,
    AnimatedCounter,
    Sparkline,
    StackedBar,
  };

})();
