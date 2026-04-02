const fetch = require("node-fetch");

const BASE_URL = process.env.FERMAT_API_BASE_URL || "https://api.fermatcommerce.com";
const API_KEY = process.env.FERMAT_API_KEY || "";

/**
 * Fetch funnel metrics for an org from Fermat's analytics pipeline.
 * Falls back to cached/mock data if API is unavailable.
 */
async function getFunnelMetrics(orgId, dateFrom, dateTo) {
  try {
    const url = `${BASE_URL}/v1/analytics/funnel-metrics?org_id=${orgId}&date_from=${dateFrom}&date_to=${dateTo}`;
    const res = await fetch(url, {
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
      },
      timeout: 10000
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return aggregateMetrics(data);
  } catch (err) {
    console.warn(`[Fermat API] Failed for org ${orgId}: ${err.message}. Using fallback.`);
    return null;
  }
}

/**
 * Aggregate daily metrics into period totals
 */
function aggregateMetrics(dailyData) {
  if (!dailyData || !Array.isArray(dailyData) || dailyData.length === 0) return null;

  const totals = dailyData.reduce((acc, day) => {
    acc.sessions += day["fct_product_funnels.sessions"] || 0;
    acc.purchases += day["fct_product_funnels.purchases"] || 0;
    acc.revenue += day["fct_product_funnels.revenue"] || 0;
    acc.addToCarts += day["fct_product_funnels.add_to_carts"] || 0;
    acc.checkouts += day["fct_product_funnels.checkouts"] || 0;
    acc.pdpViews += day["fct_product_funnels.product_pdp_views"] || 0;
    return acc;
  }, { sessions: 0, purchases: 0, revenue: 0, addToCarts: 0, checkouts: 0, pdpViews: 0 });

  totals.cvr = totals.sessions > 0 ? (totals.purchases / totals.sessions) : 0;
  totals.aov = totals.purchases > 0 ? (totals.revenue / totals.purchases) : 0;
  totals.rps = totals.sessions > 0 ? (totals.revenue / totals.sessions) : 0;

  return totals;
}

/**
 * Generate date ranges for the last N newsletter periods (bi-weekly)
 */
function getNewsletterPeriods(count = 4) {
  const periods = [];
  const today = new Date();
  
  for (let i = 0; i < count; i++) {
    const endDate = new Date(today);
    endDate.setDate(endDate.getDate() - (i * 7));
    // Snap to last Saturday or today
    
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - 14);

    periods.push({
      dateFrom: startDate.toISOString().split("T")[0],
      dateTo: endDate.toISOString().split("T")[0],
      label: `${formatShortDate(startDate)} – ${formatShortDate(endDate)}`,
      generatedAt: endDate.toISOString().split("T")[0]
    });
  }
  return periods;
}

function formatShortDate(d) {
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

module.exports = { getFunnelMetrics, aggregateMetrics, getNewsletterPeriods };
