// HomeLedger chart helpers — plain canvas, no libraries.
// Every chart is drawn from the numbers passed in, nothing is fetched.

function setupCanvas(canvas, height) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 600;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  return { ctx, width, height };
}

function money(n) {
  return "$" + Math.round(n).toLocaleString("en-US");
}

// Donut of spending by category. slices: [{label, value, color}].
export function drawDonut(canvas, slices) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const { ctx, width, height } = setupCanvas(canvas, 210);
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 8;
  const inner = outer * 0.58;
  if (total <= 0) {
    ctx.fillStyle = "#8a8a8a";
    ctx.font = "14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("No spending yet", cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#24312a";
  ctx.font = "bold 20px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(money(total), cx, cy - 2);
  ctx.fillStyle = "#6d7a6f";
  ctx.font = "12px sans-serif";
  ctx.fillText("spent in November", cx, cy + 16);
}

// Grouped bars: income vs spending per month. rows: [{label, income, spent}].
export function drawBars(canvas, rows) {
  const { ctx, width, height } = setupCanvas(canvas, 220);
  const padL = 46;
  const padB = 26;
  const padT = 12;
  const plotW = width - padL - 8;
  const plotH = height - padT - padB;
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spent)), 1);
  const step = niceStep(max / 4);
  const top = Math.ceil(max / step) * step;

  ctx.strokeStyle = "#e4ddcd";
  ctx.fillStyle = "#6d7a6f";
  ctx.font = "11px sans-serif";
  ctx.textAlign = "right";
  for (let v = 0; v <= top; v += step) {
    const y = padT + plotH - (v / top) * plotH;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(width - 8, y);
    ctx.stroke();
    ctx.fillText("$" + (v / 1000) + "k", padL - 6, y + 4);
  }

  const slot = plotW / rows.length;
  const barW = Math.min(22, (slot - 18) / 2);
  rows.forEach((r, i) => {
    const x0 = padL + i * slot + (slot - barW * 2 - 6) / 2;
    const hIn = (r.income / top) * plotH;
    const hOut = (r.spent / top) * plotH;
    ctx.fillStyle = "#2f6f4f";
    ctx.fillRect(x0, padT + plotH - hIn, barW, hIn);
    ctx.fillStyle = "#c98a2e";
    ctx.fillRect(x0 + barW + 6, padT + plotH - hOut, barW, hOut);
    ctx.fillStyle = "#24312a";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(r.label || r.month || "", padL + i * slot + slot / 2, height - 8);
  });

  ctx.textAlign = "left";
  ctx.fillStyle = "#2f6f4f";
  ctx.fillRect(width - 150, 2, 10, 10);
  ctx.fillStyle = "#24312a";
  ctx.fillText("Income", width - 136, 11);
  ctx.fillStyle = "#c98a2e";
  ctx.fillRect(width - 78, 2, 10, 10);
  ctx.fillStyle = "#24312a";
  ctx.fillText("Spent", width - 64, 11);
}

function niceStep(raw) {
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / pow;
  if (f <= 1) return pow;
  if (f <= 2) return 2 * pow;
  if (f <= 5) return 5 * pow;
  return 10 * pow;
}

// Horizontal comparison bars: one row per item, value against a max.
// items: [{label, value, color}]. Drawn as divs' canvas twin for the report page.
export function drawCompare(canvas, items) {
  const { ctx, width, height } = setupCanvas(canvas, items.length * 34 + 8);
  const max = Math.max(...items.map((x) => x.value), 1);
  ctx.font = "13px sans-serif";
  items.forEach((item, i) => {
    const y = 8 + i * 34;
    ctx.fillStyle = "#24312a";
    ctx.textAlign = "left";
    ctx.fillText(item.label, 0, y + 13);
    const barX = 150;
    const barW = (width - barX - 70) * (item.value / max);
    ctx.fillStyle = "#eee8d6";
    ctx.fillRect(barX, y, width - barX - 70, 14);
    ctx.fillStyle = item.color;
    ctx.fillRect(barX, y, Math.max(barW, 2), 14);
    ctx.fillStyle = "#24312a";
    ctx.fillText(money(item.value), width - 62, y + 13);
  });
}
