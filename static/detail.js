/* =============================================================
   TestEvo-Bench — detail.js
   Renders the "Coverage and mutation detail" tables on the
   Leaderboard tab from data/leaderboard_detail.json: pooled
   counts of mutants killed and lines covered by the agent's and
   the developer's tests on the same targets (the paper's Table 4),
   and, for refinement, the test before it was refined.
============================================================= */

(function () {
  const DATA = "data/leaderboard_detail.json";

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  const num = (n) => n.toLocaleString("en-US");
  // count with its share of the total, e.g. "3,033 (59.9%)"
  const share = (n, total, best) => {
    const txt = `${num(n)} <span class="ld-pct">(${(100 * n / total).toFixed(1)}%)</span>`;
    return best ? `<strong>${txt}</strong>` : txt;
  };

  function fill(tbodyId, rows, cells) {
    const tbody = $(tbodyId);
    if (!tbody) return;
    tbody.innerHTML = rows.map(r =>
      `<tr><td>${esc(r.agent)}</td><td>${esc(r.model)}</td>${cells(r)}</tr>`).join("");
  }

  async function init() {
    if (!$("ld-mut-tbody")) return;
    try {
      const res = await fetch(DATA, { cache: "no-cache" });
      if (!res.ok) throw new Error(`Failed to load ${DATA}: ${res.status}`);
      const d = await res.json();
      // In each row, bold the larger of the developer and agent counts.
      fill("ld-mut-tbody", d.detail, r =>
        `<td>${num(r.mt)}</td><td>${share(r.md, r.mt, r.md > r.ma)}</td><td>${share(r.ma, r.mt, r.ma > r.md)}</td>`);
      fill("ld-cov-tbody", d.detail, r =>
        `<td>${num(r.lt)}</td><td>${share(r.ld, r.lt, r.ld > r.la)}</td><td>${share(r.la, r.lt, r.la > r.ld)}</td>`);
      fill("ld-ref-tbody", d.refinement_original, r => {
        const top = Math.max(r.mo, r.md, r.ma);
        return `<td>${num(r.mt)}</td><td>${share(r.mo, r.mt, r.mo === top)}</td>` +
               `<td>${share(r.md, r.mt, r.md === top)}</td><td>${share(r.ma, r.mt, r.ma === top)}</td>`;
      });
    } catch (err) {
      console.error(err);
      for (const id of ["ld-mut-tbody", "ld-cov-tbody", "ld-ref-tbody"]) {
        const tb = $(id);
        if (tb) tb.innerHTML = `<tr><td colspan="6" class="empty">Failed to load: ${esc(err.message)}</td></tr>`;
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
