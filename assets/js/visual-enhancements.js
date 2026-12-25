/*
 * V2ray_Sub visual enhancement layer
 * Vanilla JavaScript adaptation of the selected React Bits patterns.
 * No React runtime, bundler, WebGL dependency or remote animation package is required.
 */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === true;
  const faDigits = '۰۱۲۳۴۵۶۷۸۹';
  const digitMap = Object.fromEntries([...faDigits].map((digit, index) => [digit, String(index)]));
  const normalizeDigits = value => String(value ?? '')
    .replace(/[۰-۹]/g, digit => digitMap[digit])
    .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
  const parseMetric = value => {
    const match = normalizeDigits(value).replace(/[٬،]/g, ',').match(/-?\d[\d,]*(?:\.\d+)?/);
    if (!match) return null;
    const parsed = Number(match[0].replace(/,/g, ''));
    return Number.isFinite(parsed) ? parsed : null;
  };
  const numberFormat = locale => new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const $ = selector => document.querySelector(selector);

  // LatticeLoader: render a small, deterministic CSS grid in the existing startup screen.
  const lattice = $('[data-lattice-loader]');
  if (lattice && !lattice.childElementCount) {
    const fragment = document.createDocumentFragment();
    for (let index = 0; index < 49; index += 1) {
      const cell = document.createElement('span');
      cell.style.setProperty('--lattice-index', String(index));
      fragment.appendChild(cell);
    }
    lattice.appendChild(fragment);
  }

  // MagicBento: give existing functional cards a consistent, low-cost hover treatment.
  document.querySelectorAll('.v5-step, .config-metric, .external-metric, .external-card, .external-distribution-card')
    .forEach(card => card.setAttribute('data-v2sr-bento', ''));

  // Counter: animate only numeric KPI nodes. Text, timestamps, labels and source data remain untouched.
  const counterSelectors = [
    '#totalConfigs', '#starsCount', '#forksCount', '#issuesCount',
    '#configUpdateCount', '#configActiveCount',
    '#externalMetricTotal', '#externalMetricAvailable', '#externalMetricConfigs',
    '#externalUniqueMetric', '#externalDuplicateMetric', '#externalInvalidMetric',
    '#externalProtocolMetric', '#externalCountryMetric',
    '#analyticsViews', '#analyticsVisitors', '#analyticsSessions'
  ];
  const counterNodes = [...new Set(counterSelectors.flatMap(selector => [...document.querySelectorAll(selector)]))];
  const counterState = new WeakMap();

  function animateCounter(node, from, to, locale) {
    if (reduceMotion || !Number.isFinite(from) || !Number.isFinite(to) || from === to) {
      node.textContent = numberFormat(locale).format(to);
      return;
    }
    const start = performance.now();
    const duration = Math.min(760, 260 + Math.abs(to - from) * 0.015);
    node.dataset.v2srAnimating = 'true';
    const draw = now => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      const current = Math.round(from + (to - from) * eased);
      node.textContent = numberFormat(locale).format(current);
      if (progress < 1) requestAnimationFrame(draw);
      else {
        node.textContent = numberFormat(locale).format(to);
        delete node.dataset.v2srAnimating;
      }
    };
    requestAnimationFrame(draw);
  }

  counterNodes.forEach(node => {
    const initial = parseMetric(node.textContent);
    if (initial !== null) counterState.set(node, initial);
  });

  if (counterNodes.length && 'MutationObserver' in window) {
    const observer = new MutationObserver(records => {
      const changed = new Set(records.map(record => record.target.nodeType === Node.TEXT_NODE ? record.target.parentElement : record.target));
      changed.forEach(node => {
        if (!node || node.dataset?.v2srAnimating !== undefined) return;
        const value = parseMetric(node.textContent);
        if (value === null) return;
        const previous = counterState.get(node);
        counterState.set(node, value);
        if (previous === undefined || previous === value) return;
        const locale = /[۰-۹٠-٩]/.test(node.textContent) ? 'fa-IR' : 'en-US';
        animateCounter(node, previous, value, locale);
      });
    });
    counterNodes.forEach(node => observer.observe(node, { childList: true, characterData: true, subtree: true }));
    window.addEventListener('pagehide', () => observer.disconnect(), { once: true });
  }

  // ActivityRibbon: real timeline made from the current and archived Mix revisions.
  const historyUi = {
    root: $('#configActivityRibbon'), svg: $('#configActivitySvg'), area: $('#configActivityArea'),
    line: $('#configActivityLine'), cursor: $('#configActivityCursor'), point: $('#configActivityPoint'),
    range: $('#configActivityRange'), value: $('#configActivityValue'), version: $('#configActivityVersion'),
    date: $('#configActivityDate'), delta: $('#configActivityDelta'), axis: $('#configActivityAxis')
  };
  let historyPoints = [];
  let selectedHistoryIndex = 0;

  const faNumber = value => new Intl.NumberFormat('fa-IR').format(Number(value || 0));
  const faDate = value => {
    if (!value) return 'ثبت نشده';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'نامشخص';
    return new Intl.DateTimeFormat('fa-IR', {
      timeZone: 'Asia/Tehran', dateStyle: 'medium', timeStyle: 'short'
    }).format(date);
  };

  function drawHistory(index) {
    if (!historyPoints.length || !historyUi.svg) return;
    selectedHistoryIndex = Math.max(0, Math.min(historyPoints.length - 1, Number(index) || 0));
    const values = historyPoints.map(item => Math.max(0, Number(item.count) || 0));
    const peak = Math.max(1, ...values) * 1.08;
    const left = 26, right = 974, top = 18, bottom = 190;
    const xAt = i => historyPoints.length === 1 ? 500 : left + (right - left) * i / (historyPoints.length - 1);
    const yAt = value => bottom - (Math.max(0, value) / peak) * (bottom - top);
    const points = values.map((value, i) => ({ x: xAt(i), y: yAt(value) }));
    const linePath = points.map((point, i) => `${i ? 'L' : 'M'}${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(' ');
    const areaPath = `${linePath} L${points.at(-1).x.toFixed(2)} ${bottom} L${points[0].x.toFixed(2)} ${bottom} Z`;
    historyUi.line.setAttribute('d', linePath);
    historyUi.area.setAttribute('d', areaPath);
    const selected = historyPoints[selectedHistoryIndex];
    const coordinate = points[selectedHistoryIndex];
    historyUi.cursor.setAttribute('x1', coordinate.x.toFixed(2));
    historyUi.cursor.setAttribute('x2', coordinate.x.toFixed(2));
    historyUi.point.setAttribute('cx', coordinate.x.toFixed(2));
    historyUi.point.setAttribute('cy', coordinate.y.toFixed(2));
    historyUi.value.textContent = faNumber(selected.count);
    historyUi.version.textContent = `نسخه v${selected.version} · ${selected.source || 'منبع ثبت نشده'}`;
    historyUi.date.textContent = `تاریخ انتشار: ${faDate(selected.updatedAt)}`;
    const previous = historyPoints[selectedHistoryIndex - 1];
    if (previous) {
      const change = Number(selected.count || 0) - Number(previous.count || 0);
      const sign = change > 0 ? '+' : '';
      historyUi.delta.textContent = `تغییر با نسخه قبل: ${sign}${faNumber(change)}`;
      historyUi.delta.dataset.direction = change > 0 ? 'up' : change < 0 ? 'down' : 'flat';
    } else {
      historyUi.delta.textContent = 'اولین نسخه در تاریخچه';
      historyUi.delta.dataset.direction = 'flat';
    }
    if (historyUi.range) {
      historyUi.range.value = String(selectedHistoryIndex);
      historyUi.range.setAttribute('aria-valuetext', `نسخه ${selected.version}، ${faNumber(selected.count)} کانفیگ`);
    }
  }

  function renderHistory(detail) {
    if (!historyUi.root || !Array.isArray(detail?.points)) return;
    historyPoints = detail.points
      .filter(item => Number.isFinite(Number(item.version)) && Number.isFinite(Number(item.count)))
      .sort((a, b) => Number(a.version) - Number(b.version));
    if (!historyPoints.length) {
      historyUi.root.dataset.state = 'empty';
      historyUi.value.textContent = '—';
      historyUi.version.textContent = 'دادهٔ تاریخچه وجود ندارد';
      return;
    }
    historyUi.root.dataset.state = 'ready';
    if (historyUi.range) {
      historyUi.range.disabled = historyPoints.length < 2;
      historyUi.range.min = '0';
      historyUi.range.max = String(historyPoints.length - 1);
      historyUi.range.value = String(historyPoints.length - 1);
    }
    historyUi.axis.replaceChildren();
    const labelIndexes = [...new Set([0, Math.floor((historyPoints.length - 1) / 2), historyPoints.length - 1])];
    labelIndexes.forEach(index => {
      const label = document.createElement('span');
      label.textContent = `v${historyPoints[index].version}`;
      historyUi.axis.appendChild(label);
    });
    drawHistory(historyPoints.length - 1);
  }

  window.addEventListener('v2ray:history-loaded', event => renderHistory(event.detail));
  historyUi.range?.addEventListener('input', event => drawHistory(event.currentTarget.value));

  // ContextMeter + Radar: source-health visualization based on the signed Actions report.
  const healthUi = {
    dial: $('#v2srHealthDial'), available: $('#v2srHealthAvailable'), ratio: $('#v2srHealthRatio'),
    summary: $('#v2srHealthSummary'), legend: $('#v2srHealthLegend')
  };
  function renderHealth(detail) {
    if (!healthUi.dial || !Array.isArray(detail?.sources)) return;
    const sources = detail.sources;
    const counts = {
      available: sources.filter(item => item.health === 'available').length,
      partial: sources.filter(item => item.health === 'partial').length,
      offline: sources.filter(item => item.health === 'offline').length,
      unknown: sources.filter(item => ['unknown', 'empty', 'disabled'].includes(item.health)).length
    };
    const total = sources.length;
    const pct = key => total ? `${(counts[key] / total * 100).toFixed(2)}%` : '0%';
    const stops = [
      ['available', '#4be6a2'], ['partial', '#ffc95c'], ['offline', '#ff6b7c'], ['unknown', '#64748b']
    ];
    let current = 0;
    const bands = stops.map(([key, color]) => {
      const next = current + (total ? counts[key] / total * 100 : 0);
      const band = `${color} ${current.toFixed(2)}% ${next.toFixed(2)}%`;
      current = next;
      return band;
    });
    healthUi.dial.style.setProperty('--v2sr-health-gradient', `conic-gradient(${bands.join(', ')})`);
    healthUi.dial.setAttribute('aria-label', `${total} منبع: ${counts.available} قابل دریافت، ${counts.partial} نیازمند بررسی، ${counts.offline} خطا یا قطع و ${counts.unknown} بررسی‌نشده، خالی یا غیرفعال`);
    healthUi.available.textContent = faNumber(counts.available);
    healthUi.ratio.textContent = `${faNumber(total)} منبع ثبت‌شده`;
    healthUi.summary.textContent = total
      ? `${faNumber(counts.available)} منبع پاسخ معتبر داده‌اند؛ ${faNumber(counts.partial)} مورد نیازمند بررسی و ${faNumber(counts.offline)} مورد در آخرین بررسی با خطا روبه‌رو بوده‌اند.`
      : 'گزارش موجود است اما منبعی در فهرست ثبت نشده است.';
    Object.entries(counts).forEach(([key, count]) => {
      const value = healthUi.legend?.querySelector(`[data-health="${key}"] b`);
      if (value) value.textContent = faNumber(count);
    });
    healthUi.dial.dataset.ready = 'true';
  }
  window.addEventListener('v2ray:external-health', event => renderHealth(event.detail));

  // AgentRelay + ThoughtLine: show the real external-data processing stages.
  const relaySteps = [...document.querySelectorAll('[data-relay-step]')];
  const relayStatus = $('#v2srRelayStatus');
  const relayOrder = ['fetch', 'validate', 'index', 'publish'];
  let lastRelayIndex = 0;
  function renderRelay(detail) {
    if (!relaySteps.length || !detail) return;
    const stage = String(detail.stage || 'fetch');
    const activeIndex = relayOrder.indexOf(stage);
    if (activeIndex >= 0) lastRelayIndex = activeIndex;
    const failedIndex = stage === 'error' ? lastRelayIndex : -1;
    relaySteps.forEach((step, index) => {
      const state = stage === 'error'
        ? index < failedIndex ? 'done' : index === failedIndex ? 'error' : 'pending'
        : stage === 'publish' || index < activeIndex
          ? 'done'
          : index === activeIndex ? 'active' : 'pending';
      step.dataset.state = state;
    });
    if (relayStatus && detail.message) relayStatus.textContent = detail.message;
  }
  window.addEventListener('v2ray:external-progress', event => renderRelay(event.detail));

  // Respect reduced-motion changes for CSS-driven enhancements without recreating canvases.
  document.documentElement.classList.toggle('v2sr-reduced-motion', reduceMotion);
})();
