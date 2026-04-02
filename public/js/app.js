/**
 * Brand Performance Newsletters — Frontend App
 * Fetches brand data from the API and renders newsletter cards
 */

// ─── State ──────────────────────────────────────────────────────
let allBrands = [];
let brandsData = {};  // orgId → { brand, newsletters }
let currentSearch = "";
let currentGM = "all";
let currentVertical = "all";

// ─── DOM refs ───────────────────────────────────────────────────
const $container = document.getElementById("brandsContainer");
const $loading = document.getElementById("loadingState");
const $search = document.getElementById("searchInput");
const $gmFilter = document.getElementById("gmFilter");
const $verticalFilter = document.getElementById("verticalFilter");
const $lastUpdated = document.getElementById("lastUpdated");
const $modal = document.getElementById("reportModal");
const $modalClose = document.getElementById("modalClose");
const $reportContent = document.getElementById("reportContent");
const $toast = document.getElementById("toast");

// ─── Icons ──────────────────────────────────────────────────────
const ICONS = {
  eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  link: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
};

// ─── Init ───────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", init);

async function init() {
  setupEventListeners();
  await loadBrands();
}

function setupEventListeners() {
  let searchTimeout;
  $search.addEventListener("input", () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      currentSearch = $search.value.trim();
      renderBrands();
    }, 250);
  });

  $gmFilter.addEventListener("change", () => {
    currentGM = $gmFilter.value;
    renderBrands();
  });

  $verticalFilter.addEventListener("change", () => {
    currentVertical = $verticalFilter.value;
    renderBrands();
  });

  $modalClose.addEventListener("click", closeModal);
  $modal.addEventListener("click", (e) => {
    if (e.target === $modal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
}

// ─── Data Loading ───────────────────────────────────────────────
async function loadBrands() {
  try {
    const res = await fetch("/api/brands");
    const data = await res.json();
    
    allBrands = data.brands;
    $lastUpdated.textContent = data.lastUpdated;

    // Populate filters
    populateFilters(data.filters);

    // Load newsletters for each brand
    await loadAllNewsletters();
    renderBrands();
  } catch (err) {
    console.error("Failed to load brands:", err);
    $loading.innerHTML = `<p style="color:#ef4444;">Failed to load data. Please refresh.</p>`;
  }
}

function populateFilters(filters) {
  if (filters.gms) {
    filters.gms.forEach(gm => {
      const opt = document.createElement("option");
      opt.value = gm;
      opt.textContent = gm;
      $gmFilter.appendChild(opt);
    });
  }
  if (filters.verticals) {
    filters.verticals.forEach(v => {
      const opt = document.createElement("option");
      opt.value = v;
      opt.textContent = v;
      $verticalFilter.appendChild(opt);
    });
  }
}

async function loadAllNewsletters() {
  const promises = allBrands.map(async (brand) => {
    try {
      const res = await fetch(`/api/brands/${brand.id}/newsletters`);
      const data = await res.json();
      brandsData[brand.id] = data;
    } catch (err) {
      console.warn(`Failed to load newsletters for ${brand.name}:`, err);
      brandsData[brand.id] = { brand, newsletters: [], reportCount: 0 };
    }
  });
  await Promise.all(promises);
}

// ─── Rendering ──────────────────────────────────────────────────
function renderBrands() {
  // Filter brands
  let filtered = allBrands.filter(brand => {
    const matchSearch = !currentSearch ||
      brand.name.toLowerCase().includes(currentSearch.toLowerCase()) ||
      brand.vertical.toLowerCase().includes(currentSearch.toLowerCase()) ||
      brand.gm.toLowerCase().includes(currentSearch.toLowerCase());
    
    const matchGM = currentGM === "all" || brand.gm === currentGM;
    const matchVertical = currentVertical === "all" || brand.vertical === currentVertical;

    return matchSearch && matchGM && matchVertical;
  });

  if (filtered.length === 0) {
    $container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🔍</div>
        <p>No brands match your filters.</p>
      </div>`;
    return;
  }

  $container.innerHTML = filtered.map(brand => renderBrandRow(brand)).join("");
}

function renderBrandRow(brand) {
  const data = brandsData[brand.id] || { newsletters: [], reportCount: 0 };
  const initials = brand.name.split(" ").map(w => w[0]).join("").substring(0, 2).toUpperCase();
  const reportCount = data.newsletters?.length || 0;

  const logoHtml = brand.logo
    ? `<img src="${brand.logo}" alt="${brand.name}" />`
    : initials;

  const cardsHtml = (data.newsletters || []).map(nl => renderNewsletterCard(nl, brand)).join("");

  return `
    <div class="brand-row">
      <div class="brand-header">
        <div class="brand-logo">${logoHtml}</div>
        <span class="brand-name">${esc(brand.name)}</span>
        <div class="brand-tags">
          <span class="brand-tag">${esc(brand.gm)}</span>
          <span class="brand-tag">${esc(brand.vertical)}</span>
          <span class="brand-tag">${reportCount} reports</span>
        </div>
      </div>
      <div class="newsletter-cards">
        ${cardsHtml || '<p style="color:#9ca3af;font-size:14px;">No reports available yet.</p>'}
      </div>
    </div>`;
}

function renderNewsletterCard(nl, brand) {
  const m = nl.metrics;
  return `
    <div class="newsletter-card">
      <div class="card-header">
        <span class="card-date">${nl.generatedAt}</span>
        <span class="card-title">${esc(nl.title)}</span>
        <span class="card-period">${esc(nl.period)}</span>
      </div>
      <div class="metrics-row">
        <div class="metric">
          <span class="metric-value">${fmtNum(m.sessions)}</span>
          <span class="metric-label">Sessions</span>
        </div>
        <div class="metric">
          <span class="metric-value">${fmtCurrency(m.revenue)}</span>
          <span class="metric-label">Revenue</span>
        </div>
        <div class="metric">
          <span class="metric-value">${fmtNum(m.purchases)}</span>
          <span class="metric-label">Purchases</span>
        </div>
        <div class="metric">
          <span class="metric-value">${fmtPercent(m.cvr)}</span>
          <span class="metric-label">CVR</span>
        </div>
      </div>
      <div class="card-actions">
        <button class="btn btn-primary" onclick="viewReport('${nl.orgId}','${nl.dateFrom}','${nl.dateTo}','${esc(brand.name)}')">
          ${ICONS.eye} View Report
        </button>
        <button class="btn btn-secondary" onclick="copyLink('${nl.orgId}','${nl.dateFrom}','${nl.dateTo}')">
          ${ICONS.link} Copy Link
        </button>
        <button class="btn btn-secondary" onclick="emailReport('${esc(brand.name)}','${nl.period}','${fmtNum(m.sessions)}','${fmtCurrency(m.revenue)}','${fmtNum(m.purchases)}','${fmtPercent(m.cvr)}')">
          ${ICONS.mail} Email
        </button>
      </div>
    </div>`;
}

// ─── Actions ────────────────────────────────────────────────────
async function viewReport(orgId, dateFrom, dateTo, brandName) {
  $reportContent.innerHTML = `<div class="loading-state"><div class="spinner"></div><p>Loading report...</p></div>`;
  $modal.classList.add("active");

  try {
    const res = await fetch(`/api/newsletter/${orgId}/${dateFrom}/${dateTo}`);
    const data = await res.json();
    const m = data.metrics;
    const brand = data.brand;

    $reportContent.innerHTML = `
      <div class="report-header">
        <div class="report-brand">${esc(brand.name)}</div>
        <div class="report-title">Performance Newsletter</div>
        <div class="report-period">${dateFrom} → ${dateTo}</div>
      </div>
      <div class="report-metrics-grid">
        ${reportMetric(fmtNum(m.sessions), "Sessions")}
        ${reportMetric(fmtCurrency(m.revenue), "Revenue")}
        ${reportMetric(fmtNum(m.purchases), "Purchases")}
        ${reportMetric(fmtPercent(m.cvr), "CVR")}
        ${reportMetric(fmtCurrency(m.aov || 0), "AOV")}
        ${reportMetric(fmtNum(m.addToCarts || 0), "Add to Carts")}
        ${reportMetric(fmtNum(m.checkouts || 0), "Checkouts")}
        ${reportMetric(fmtCurrency(m.rps || 0), "Rev/Session")}
        ${reportMetric(fmtNum(m.pdpViews || 0), "PDP Views")}
      </div>
      <div class="report-footer">
        Powered by FERMAT funnel data · Generated ${new Date().toLocaleDateString()}
      </div>`;
  } catch (err) {
    $reportContent.innerHTML = `<p style="color:#ef4444;text-align:center;">Failed to load report.</p>`;
  }
}

function reportMetric(value, label) {
  return `
    <div class="report-metric-card">
      <div class="report-metric-value">${value}</div>
      <div class="report-metric-label">${label}</div>
    </div>`;
}

function copyLink(orgId, dateFrom, dateTo) {
  const url = `${window.location.origin}/report/${orgId}/${dateFrom}/${dateTo}`;
  navigator.clipboard.writeText(url).then(() => {
    showToast("Link copied to clipboard!");
  }).catch(() => {
    showToast("Failed to copy link");
  });
}

function emailReport(brandName, period, sessions, revenue, purchases, cvr) {
  const subject = encodeURIComponent(`${brandName} — Performance Newsletter (${period})`);
  const body = encodeURIComponent(
    `Hi,\n\nHere's the latest performance report for ${brandName}:\n\n` +
    `📊 Period: ${period}\n` +
    `👁 Sessions: ${sessions}\n` +
    `💰 Revenue: ${revenue}\n` +
    `🛒 Purchases: ${purchases}\n` +
    `📈 CVR: ${cvr}\n\n` +
    `— Powered by FERMAT`
  );
  window.open(`mailto:?subject=${subject}&body=${body}`, "_self");
}

function closeModal() {
  $modal.classList.remove("active");
}

// ─── Utilities ──────────────────────────────────────────────────
function fmtNum(n) {
  if (n == null) return "—";
  return Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
}

function fmtCurrency(n) {
  if (n == null) return "—";
  const val = Number(n);
  if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
  if (val >= 1000) return `$${(val / 1000).toFixed(1)}K`;
  return `$${val.toFixed(2)}`;
}

function fmtPercent(n) {
  if (n == null) return "—";
  return (Number(n) * 100).toFixed(2) + "%";
}

function esc(str) {
  if (!str) return "";
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function showToast(message) {
  $toast.textContent = message;
  $toast.classList.add("show");
  setTimeout(() => $toast.classList.remove("show"), 2500);
}
