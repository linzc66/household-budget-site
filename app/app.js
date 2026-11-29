// HomeLedger — household budget app logic.
// Vanilla JS, no libraries. Data lives in localStorage after the first
// change, so the family's edits survive a reload; a Reset button brings
// the demo month back. Everything runs offline from these files.

import { HOUSEHOLD, CATEGORIES, TRANSACTIONS, GOALS, UPCOMING_BILLS, PAST_MONTHS, TIPS } from "./data.js";
import { drawDonut, drawBars, drawCompare } from "./charts.js";

const STORE_KEY = "homeledger-v1";

function clone(x) {
  return JSON.parse(JSON.stringify(x));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.tx)) return parsed;
    }
  } catch (e) {
    /* fall through to demo data */
  }
  return freshState();
}

function freshState() {
  return {
    tx: TRANSACTIONS.map((t, i) => ({
      id: "d" + (i + 1),
      day: t[0],
      desc: t[1],
      cat: t[2],
      amount: t[3],
      kind: t[4],
    })),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    goals: clone(GOALS),
    nextId: 1000,
  };
}

let state = loadState();

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (e) {
    /* storage full or blocked: the page still works in memory */
  }
}

const fmt = (n) => "$" + Math.round(n).toLocaleString("en-US");
const catById = (id) => CATEGORIES.find((c) => c.id === id) || { label: "Other", color: "#8a8a8a" };

function spentByCategory() {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of state.tx) {
    if (t.kind === "out" && t.cat !== "savings" && out[t.cat] !== undefined) out[t.cat] += t.amount;
  }
  return out;
}

function monthTotals() {
  let income = 0;
  let spent = 0;
  let saved = 0;
  for (const t of state.tx) {
    if (t.kind === "in") income += t.amount;
    else if (t.cat === "savings") saved += t.amount;
    else spent += t.amount;
  }
  return { income, spent, saved, left: income - spent - saved };
}

const view = document.getElementById("view");
const navLinks = Array.from(document.querySelectorAll("nav.main a"));

function setActive(route) {
  for (const a of navLinks) {
    a.classList.toggle("active", a.dataset.route === route);
  }
}

function el(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

/* ---------------- Dashboard ---------------- */

function renderDashboard() {
  setActive("dashboard");
  const totals = monthTotals();
  const spent = spentByCategory();
  const totalBudget = CATEGORIES.reduce((s, c) => s + state.budgets[c.id], 0);
  const savingsRate = totals.income > 0 ? Math.round(((totals.saved + totals.left) / totals.income) * 100) : 0;

  view.innerHTML = "";
  view.appendChild(el(`
    <div>
      <h1>November at a glance</h1>
      <p class="lede">${HOUSEHOLD.name} — ${HOUSEHOLD.members.join(", ")}.
      Income, spending and savings for ${HOUSEHOLD.month}, all in one place.</p>
      <div class="grid three">
        <div class="card kpi"><div class="label">Income</div><div class="value good">${fmt(totals.income)}</div><div class="sub">2 salaries + freelance work</div></div>
        <div class="card kpi"><div class="label">Spent</div><div class="value">${fmt(totals.spent)}</div><div class="sub">of ${fmt(totalBudget)} budgeted</div></div>
        <div class="card kpi"><div class="label">Left over</div><div class="value ${totals.left >= 0 ? "good" : "warn"}">${fmt(totals.left)}</div><div class="sub">Savings rate ${savingsRate}% incl. transfers</div></div>
      </div>
      <div class="grid main-side" style="margin-top:18px">
        <div class="card">
          <h2>Where the money went</h2>
          <canvas class="chart" id="donut" height="210"></canvas>
          <div class="legend" id="donutLegend"></div>
        </div>
        <div>
          <div class="card" style="margin-bottom:18px">
            <h2>Bills coming up</h2>
            <ul class="plain">
              ${UPCOMING_BILLS.map((b) => `<li><span class="due">${b.due}</span>${b.label}<span class="amount">${fmt(b.amount)}</span></li>`).join("")}
            </ul>
          </div>
          <div class="card">
            <h2>Good news</h2>
            ${TIPS.slice(0, 3).map((t) => `<div class="tip">${t}</div>`).join("")}
          </div>
        </div>
      </div>
      <div class="grid two" style="margin-top:18px">
        <div class="card">
          <h2>Biggest categories</h2>
          ${topCategories(spent, 4)}
        </div>
        <div class="card">
          <h2>Savings goals</h2>
          ${state.goals.map(goalRow).join("")}
          <p><a href="#/goals">Open all goals →</a></p>
        </div>
      </div>
    </div>`));

  const slices = CATEGORIES.filter((c) => spent[c.id] > 0)
    .map((c) => ({ label: c.label, value: spent[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value);
  drawDonut(document.getElementById("donut"), slices);
  document.getElementById("donutLegend").innerHTML = slices
    .map((s) => `<span><span class="cat-dot" style="background:${s.color}"></span>${s.label} ${fmt(s.value)}</span>`)
    .join("");
}

function topCategories(spent, n) {
  const rows = CATEGORIES.map((c) => ({ ...c, spent: spent[c.id] || 0 }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, n);
  return rows.map((c) => {
    const pct = state.budgets[c.id] > 0 ? Math.round((c.spent / state.budgets[c.id]) * 100) : 0;
    return `<div class="budget-row">
      <div class="head"><b>${c.label}</b><span class="pct">${fmt(c.spent)} of ${fmt(state.budgets[c.id])} · ${pct}%</span></div>
      <div class="bar"><span style="width:${Math.min(pct, 100)}%" class="${pct > 100 ? "over" : pct >= 85 ? "near" : ""}"></span></div>
    </div>`;
  }).join("");
}

function goalRow(g) {
  const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
  return `<div class="goal">
    <div class="head"><b>${g.label}</b><span>${fmt(g.saved)} / ${fmt(g.target)} · ${pct}%</span></div>
    <div class="bar"><span style="width:${pct}%"></span></div>
  </div>`;
}

/* ---------------- Transactions ---------------- */

function renderTransactions(filterText, filterCat) {
  setActive("transactions");
  const q = (filterText || "").toLowerCase();
  const rows = state.tx
    .filter((t) => (!q || t.desc.toLowerCase().includes(q)) && (!filterCat || t.cat === filterCat))
    .slice()
    .sort((a, b) => b.day - a.day);

  view.innerHTML = "";
  const root = el(`
    <div>
      <h1>Transactions</h1>
      <p class="lede">Every dollar in and out in ${HOUSEHOLD.month}. Add one below, or delete a mistake — the totals update everywhere.</p>
      <div class="card">
        <div class="toolbar">
          <input type="search" id="q" placeholder="Search transactions…" value="${escapeHtml(filterText || "")}">
          <select id="catFilter">
            <option value="">All categories</option>
            ${CATEGORIES.map((c) => `<option value="${c.id}" ${filterCat === c.id ? "selected" : ""}>${c.label}</option>`).join("")}
            <option value="income" ${filterCat === "income" ? "selected" : ""}>Income</option>
            <option value="savings" ${filterCat === "savings" ? "selected" : ""}>Savings transfer</option>
          </select>
        </div>
        <table>
          <thead><tr><th>Day</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
          <tbody id="txBody"></tbody>
        </table>
        <div id="txEmpty" class="empty" style="display:none">No transactions match that search.</div>
      </div>
      <div class="card" style="margin-top:18px">
        <h2>Add a transaction</h2>
        <form class="add" id="addForm">
          <div><label>Day of month</label><input type="number" id="fDay" min="1" max="31" value="29" required style="width:80px"></div>
          <div><label>Description</label><input type="text" id="fDesc" placeholder="e.g. Weekly shop" required style="width:220px"></div>
          <div><label>Category</label><select id="fCat">
            ${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join("")}
            <option value="savings">Savings transfer</option>
          </select></div>
          <div><label>Amount ($)</label><input type="number" id="fAmount" min="0" step="0.01" placeholder="0.00" required style="width:110px"></div>
          <div><label>Type</label><select id="fKind"><option value="out">Spending</option><option value="in">Income</option></select></div>
          <button type="submit">Add it</button>
        </form>
      </div>
    </div>`);
  view.appendChild(root);

  const body = root.querySelector("#txBody");
  body.innerHTML = rows.map((t) => {
    const cat = t.cat === "income" ? { label: "Income", color: "#2f6f4f" }
      : t.cat === "savings" ? { label: "Savings transfer", color: "#2f6f4f" } : catById(t.cat);
    return `<tr class="${t.kind}">
      <td>Nov ${t.day}</td>
      <td>${escapeHtml(t.desc)}</td>
      <td><span class="cat-dot" style="background:${cat.color}"></span>${cat.label}</td>
      <td class="num amount">${t.kind === "in" ? "+" : "−"}${fmt(t.amount)}</td>
      <td><button class="danger" data-del="${t.id}">Delete</button></td>
    </tr>`;
  }).join("");
  root.querySelector("#txEmpty").style.display = rows.length ? "none" : "block";

  root.querySelector("#q").addEventListener("input", (e) => {
    renderTransactions(e.target.value, root.querySelector("#catFilter").value);
    root.querySelector("#q").focus();
  });
  root.querySelector("#catFilter").addEventListener("change", (e) => {
    renderTransactions(root.querySelector("#q").value, e.target.value);
  });
  body.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-del]");
    if (!btn) return;
    state.tx = state.tx.filter((t) => t.id !== btn.dataset.del);
    save();
    renderTransactions(root.querySelector("#q").value, root.querySelector("#catFilter").value);
  });
  root.querySelector("#addForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const day = Math.max(1, Math.min(31, Number(root.querySelector("#fDay").value) || 1));
    state.tx.push({
      id: "u" + (state.nextId++),
      day,
      desc: root.querySelector("#fDesc").value.trim(),
      cat: root.querySelector("#fCat").value,
      amount: Math.max(0, Number(root.querySelector("#fAmount").value) || 0),
      kind: root.querySelector("#fKind").value,
    });
    save();
    renderTransactions("", "");
  });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

/* ---------------- Budget ---------------- */

function renderBudget() {
  setActive("budget");
  const spent = spentByCategory();
  const totals = monthTotals();
  const totalBudget = CATEGORIES.reduce((s, c) => s + state.budgets[c.id], 0);

  view.innerHTML = "";
  const root = el(`
    <div>
      <h1>Monthly budgets</h1>
      <p class="lede">Set a limit per category and watch it fill up. ${fmt(totals.spent)} spent of ${fmt(totalBudget)} budgeted — ${fmt(Math.max(0, totalBudget - totals.spent))} still in the envelope.</p>
      <div class="card" id="budgetCard"></div>
      <p style="margin-top:14px"><button class="ghost" id="resetBtn">Reset demo data</button>
      <span style="color:var(--muted); font-size:13px; margin-left:10px">Resets every change on every page back to the November demo month.</span></p>
    </div>`);
  view.appendChild(root);
  const card = root.querySelector("#budgetCard");

  function draw() {
    const s = spentByCategory();
    card.innerHTML = CATEGORIES.map((c) => {
      const used = s[c.id] || 0;
      const limit = state.budgets[c.id];
      const pct = limit > 0 ? Math.round((used / limit) * 100) : 0;
      const pill = pct > 100 ? '<span class="pill over">Over budget</span>'
        : pct >= 85 ? '<span class="pill near">Almost there</span>'
        : '<span class="pill">On track</span>';
      return `<div class="budget-row">
        <div class="head"><b><span class="cat-dot" style="background:${c.color}"></span>${c.label}</b>
          <span>${pill} &nbsp;${fmt(used)} / ${fmt(limit)} · ${pct}%</span></div>
        <div class="bar"><span style="width:${Math.min(pct, 100)}%" class="${pct > 100 ? "over" : pct >= 85 ? "near" : ""}"></span></div>
        <div class="note">Monthly limit:
          <input type="number" min="0" step="10" value="${limit}" data-budget="${c.id}" style="width:90px; padding:4px 8px; font-size:14px"> $
          <button class="ghost small" data-save-budget="${c.id}">Save</button>
          ${used > limit ? `<span style="color:var(--red)"> ${fmt(used - limit)} over — move money from another category or trim next week.</span>` : ""}
        </div>
      </div>`;
    }).join("");
  }
  draw();

  card.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-save-budget]");
    if (!btn) return;
    const id = btn.dataset.saveBudget;
    const input = card.querySelector(`[data-budget="${id}"]`);
    const v = Math.max(0, Number(input.value) || 0);
    state.budgets[id] = v;
    save();
    draw();
  });
  root.querySelector("#resetBtn").addEventListener("click", () => {
    state = freshState();
    save();
    draw();
  });
}

/* ---------------- Goals ---------------- */

function renderGoals() {
  setActive("goals");
  view.innerHTML = "";
  const root = el(`
    <div>
      <h1>Savings goals</h1>
      <p class="lede">What the household is saving for, and how close each goal is. Add a contribution and watch the bar move.</p>
      <div class="grid two" id="goalGrid"></div>
    </div>`);
  view.appendChild(root);
  const grid = root.querySelector("#goalGrid");

  function draw() {
    grid.innerHTML = state.goals.map((g) => {
      const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      const remaining = Math.max(0, g.target - g.saved);
      return `<div class="card">
        <h2>${g.label}</h2>
        <p style="color:var(--muted); font-size:14px">${g.note}</p>
        <div class="goal">
          <div class="head"><b>${fmt(g.saved)} saved</b><span>Target ${fmt(g.target)} · ${pct}%</span></div>
          <div class="bar"><span style="width:${pct}%"></span></div>
          <p style="font-size:13.5px; color:var(--muted); margin:8px 0 0">${remaining > 0 ? fmt(remaining) + " to go" : "Goal reached — nicely done!"}</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap">
          <button class="ghost" data-add-goal="${g.id}" data-amount="50">+ $50</button>
          <button class="ghost" data-add-goal="${g.id}" data-amount="100">+ $100</button>
          <button class="ghost" data-add-goal="${g.id}" data-amount="250">+ $250</button>
        </div>
      </div>`;
    }).join("") + `
      <div class="card">
        <h2>How saving works here</h2>
        <p style="font-size:15px">On the 1st of each month, $1,000 moves to savings before anything else is spent — pay yourself first. Whatever is left over at month's end is split between the emergency fund and the car fund.</p>
        <p style="font-size:15px">Total saved across all goals: <b>${fmt(state.goals.reduce((s, g) => s + g.saved, 0))}</b></p>
      </div>`;
  }
  draw();
  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add-goal]");
    if (!btn) return;
    const g = state.goals.find((x) => x.id === btn.dataset.addGoal);
    if (!g) return;
    g.saved = Math.min(g.target, g.saved + Number(btn.dataset.amount));
    save();
    draw();
  });
}

/* ---------------- Reports ---------------- */

function renderReports() {
  setActive("reports");
  const totals = monthTotals();
  const spent = spentByCategory();
  const months = [...PAST_MONTHS, { month: "Nov", income: totals.income, spent: totals.spent }];

  view.innerHTML = "";
  view.appendChild(el(`
    <div>
      <h1>Reports</h1>
      <p class="lede">Six months of income against spending, and where November's money actually went.</p>
      <div class="grid main-side">
        <div class="card">
          <h2>Income vs spending — Jun to Nov</h2>
          <canvas class="chart" id="trend" height="220"></canvas>
          <p style="font-size:14px; color:var(--muted)">November spending is ${fmt(totals.spent)} against ${fmt(totals.income)} of income. The household has spent less than it earned in every one of these six months.</p>
        </div>
        <div class="card">
          <h2>November by category</h2>
          <canvas class="chart" id="compare" height="220"></canvas>
        </div>
      </div>
      <div class="card" style="margin-top:18px">
        <h2>What the numbers say</h2>
        ${TIPS.map((t) => `<div class="tip">${t}</div>`).join("")}
        <p style="font-size:14px; color:var(--muted)">Housing is the biggest single cost at ${fmt(spent.housing || 0)} — mostly the mortgage. Groceries come next at ${fmt(spent.groceries || 0)}, then transport at ${fmt(spent.transport || 0)}.</p>
      </div>
    </div>`));

  drawBars(document.getElementById("trend"), months);
  const items = CATEGORIES.filter((c) => (spent[c.id] || 0) > 0)
    .map((c) => ({ label: c.label, value: spent[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value);
  drawCompare(document.getElementById("compare"), items);
}

/* ---------------- router ---------------- */

const ROUTES = {
  dashboard: renderDashboard,
  transactions: () => renderTransactions("", ""),
  budget: renderBudget,
  goals: renderGoals,
  reports: renderReports,
};

function route() {
  const hash = (location.hash || "#/").replace(/^#\/?/, "");
  const name = ROUTES[hash] ? hash : "dashboard";
  ROUTES[name]();
}

window.addEventListener("hashchange", route);
route();
