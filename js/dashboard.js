/* ============================
   DASHBOARD.JS
   ============================ */

function renderDashboard() {
  const root = document.getElementById('dashboard-root');
  if (!root) return;

  const totalKcal = AppState.foods.reduce((s, f) => s + f.kcal, 0);
  const totalWorkouts = AppState.workoutHistory.length;
  const bestScore = AppState.workoutHistory.length
    ? Math.max(...AppState.workoutHistory.map(w => w.score || 0))
    : 0;

  root.innerHTML = `
    <!-- STATS -->
    <div class="stats-grid">
      ${statCard('c-purple', weekIcon(), 'This Week', `${AppState.todayExercises.length + 4} <span>workouts</span>`, 'up', '↑ +1 from last week')}
      ${statCard('c-teal', kcalIcon(), 'Calories Today', `${Math.round(totalKcal).toLocaleString()} <span>kcal</span>`, totalKcal >= AppState.goals.kcal ? 'up' : 'neutral', `${Math.round(totalKcal/AppState.goals.kcal*100)}% of goal`)}
      ${statCard('c-warn', formIcon(), 'Best Form Score', `${bestScore} <span>%</span>`, 'up', '↑ Squats today')}
      ${statCard('c-danger', fireIcon(), 'Streak', `12 <span>days</span>`, 'up', '↑ Personal best!')}
    </div>

    <!-- QUICK ACTIONS -->
    <div class="quick-actions">
      <button class="quick-action-card" onclick="openModal('modal-newWorkout')">
        <div class="qa-icon" style="background:var(--accent-soft);color:var(--accent)">${weekIcon(20)}</div>
        <div><div class="qa-title">Log Workout</div><div class="qa-sub">Start a new session</div></div>
      </button>
      <button class="quick-action-card" onclick="switchPage('form')">
        <div class="qa-icon" style="background:var(--accent2-soft);color:var(--accent2)">${formIcon(20)}</div>
        <div><div class="qa-title">Check Form</div><div class="qa-sub">AI pose analysis</div></div>
      </button>
      <button class="quick-action-card" onclick="switchPage('diet')">
        <div class="qa-icon" style="background:var(--success-soft);color:var(--success)">${kcalIcon(20)}</div>
        <div><div class="qa-title">Track Nutrition</div><div class="qa-sub">Log today's food</div></div>
      </button>
    </div>

    <!-- CHARTS ROW -->
    <div class="dash-grid">
      <!-- Weekly Volume -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Weekly Volume</div>
            <div class="card-subtitle">Total weight lifted per day</div>
          </div>
          <span class="badge badge-accent">This Week</span>
        </div>
        <div class="bar-chart-wrap">
          <div class="bar-chart" id="volumeChart"></div>
          <div class="bar-labels" id="barLabels"></div>
        </div>
      </div>

      <!-- Macro Ring -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Macros Today</div>
            <div class="card-subtitle">${Math.round(totalKcal)} / ${AppState.goals.kcal} kcal</div>
          </div>
          <span class="badge badge-teal">Today</span>
        </div>
        <div class="macro-ring-wrap">
          <div class="macro-ring" id="macroRing"></div>
          <div class="macro-legend" id="macroLegend"></div>
        </div>
      </div>
    </div>

    <!-- RECENT SESSIONS -->
    <div class="card">
      <div class="card-header">
        <div class="card-title">Recent Sessions</div>
        <button class="btn btn-ghost btn-sm" onclick="switchPage('workout')">View All</button>
      </div>
      <table class="data-table">
        <thead>
          <tr>
            <th>Exercise</th>
            <th>Sets × Reps</th>
            <th>Weight</th>
            <th>Form Score</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody id="recentWorkoutsBody"></tbody>
      </table>
    </div>

    <!-- STREAK CALENDAR -->
    <div style="margin-top:20px">
      <div class="card">
        <div class="card-header">
          <div class="card-title">Activity Streak</div>
          <span class="badge badge-accent" style="background:var(--danger-soft);color:var(--danger)">🔥 12 Days</span>
        </div>
        <div class="streak-grid" id="streakGrid"></div>
        <div style="display:flex;align-items:center;gap:6px;margin-top:10px;font-size:11px;color:var(--text3)">
          <span>Less</span>
          <div style="width:10px;height:10px;border-radius:2px;background:var(--surface2)"></div>
          <div class="streak-cell intensity-1" style="width:10px;height:10px;border-radius:2px"></div>
          <div class="streak-cell intensity-2" style="width:10px;height:10px;border-radius:2px"></div>
          <div class="streak-cell intensity-3" style="width:10px;height:10px;border-radius:2px"></div>
          <div class="streak-cell intensity-4" style="width:10px;height:10px;border-radius:2px"></div>
          <span>More</span>
        </div>
      </div>
    </div>
  `;

  renderVolumeChart();
  renderMacroRing();
  renderRecentWorkouts();
  renderStreakGrid();
}

function statCard(colorClass, icon, label, value, changeType, changeText) {
  return `
    <div class="stat-card ${colorClass}">
      <div class="stat-icon">${icon}</div>
      <div class="stat-label">${label}</div>
      <div class="stat-value">${value}</div>
      <div class="stat-change ${changeType}">${changeText}</div>
    </div>`;
}

function renderVolumeChart() {
  const chart = document.getElementById('volumeChart');
  const labels = document.getElementById('barLabels');
  if (!chart) return;
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const vols = AppState.weeklyVolume;
  const max = Math.max(...vols, 1);
  const today = new Date().getDay();
  const todayIdx = today === 0 ? 6 : today - 1;

  chart.innerHTML = vols.map((v, i) => {
    const pct = (v / max) * 100;
    const isToday = i === todayIdx;
    const color = isToday
      ? 'var(--accent)'
      : v > 0
        ? 'rgba(124,92,252,0.35)'
        : 'var(--surface2)';
    const label = v > 0 ? `${(v/1000).toFixed(1)}k kg` : 'Rest';
    return `
      <div class="bar-col">
        <div class="bar" style="height:${Math.max(pct, 3)}%;background:${color}${isToday ? ';box-shadow:0 0 12px var(--accent-glow)' : ''}">
          <div class="bar-tooltip">${days[i]}: ${label}</div>
        </div>
      </div>`;
  }).join('');

  labels.innerHTML = days.map(d => `<div class="bar-lbl">${d}</div>`).join('');
}

function renderMacroRing() {
  const ringEl = document.getElementById('macroRing');
  const legendEl = document.getElementById('macroLegend');
  if (!ringEl) return;

  const protein = AppState.foods.reduce((s, f) => s + (f.protein || 0), 0);
  const carbs   = AppState.foods.reduce((s, f) => s + (f.carbs || 0), 0);
  const fat     = AppState.foods.reduce((s, f) => s + (f.fat || 0), 0);
  const totalKcal = protein * 4 + carbs * 4 + fat * 9;

  // SVG ring (3-segment donut)
  const size = 100, r = 36, circ = 2 * Math.PI * r;
  const pTotal = totalKcal > 0 ? (protein * 4 / totalKcal) : 0.33;
  const cTotal = totalKcal > 0 ? (carbs   * 4 / totalKcal) : 0.34;
  const fTotal = totalKcal > 0 ? (fat     * 9 / totalKcal) : 0.33;

  const pOff = circ * (1 - pTotal);
  const cOff = circ * (1 - cTotal);
  const fOff = circ * (1 - fTotal);
  const cRot = pTotal * 360;
  const fRot = (pTotal + cTotal) * 360;

  ringEl.innerHTML = `
    <div class="macro-ring" style="position:relative;display:inline-block">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg)">
        <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--surface2)" stroke-width="9"/>
        <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--accent)" stroke-width="9"
          stroke-dasharray="${circ}" stroke-dashoffset="${pOff}" stroke-linecap="butt"/>
        <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--accent2)" stroke-width="9"
          stroke-dasharray="${circ}" stroke-dashoffset="${cOff}" stroke-linecap="butt"
          transform="rotate(${cRot} ${size/2} ${size/2})"/>
        <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--warn)" stroke-width="9"
          stroke-dasharray="${circ}" stroke-dashoffset="${fOff}" stroke-linecap="butt"
          transform="rotate(${fRot} ${size/2} ${size/2})"/>
      </svg>
      <div class="ring-center">
        <div class="ring-val">${Math.round(totalKcal)}</div>
        <div class="ring-unit">kcal</div>
      </div>
    </div>`;

  legendEl.innerHTML = [
    { color: 'var(--accent)',  name: 'Protein', val: `${Math.round(protein)}g` },
    { color: 'var(--accent2)', name: 'Carbs',   val: `${Math.round(carbs)}g` },
    { color: 'var(--warn)',    name: 'Fat',      val: `${Math.round(fat)}g` },
  ].map(m => `
    <div class="macro-leg-row">
      <div class="macro-leg-dot" style="background:${m.color}"></div>
      <span class="macro-leg-name">${m.name}</span>
      <span class="macro-leg-val">${m.val}</span>
    </div>`).join('');
}

function renderRecentWorkouts() {
  const tbody = document.getElementById('recentWorkoutsBody');
  if (!tbody) return;
  const recent = AppState.workoutHistory.slice(0, 8);

  if (!recent.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-state">No workouts logged yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = recent.map(w => {
    const color = scoreColor(w.score);
    const { cls, label } = scoreTag(w.score);
    return `
      <tr>
        <td style="font-weight:600">${w.name}</td>
        <td style="color:var(--text2)">${w.sets}</td>
        <td style="font-family:'JetBrains Mono',monospace;font-size:12px">${w.weight}</td>
        <td>
          <div class="score-bar-wrap">
            <div class="score-bar-bg"><div class="score-bar-fill" style="width:${w.score}%;background:${color}"></div></div>
            <span style="font-size:12px;font-weight:600;min-width:34px;text-align:right">${w.score}%</span>
          </div>
        </td>
        <td><span class="tag ${cls}">${label}</span></td>
      </tr>`;
  }).join('');
}

function renderStreakGrid() {
  const grid = document.getElementById('streakGrid');
  if (!grid) return;
  const cells = 35; // 5 weeks
  const intensities = [0,0,1,2,3,4,0, 0,1,2,1,3,4,0, 0,2,0,3,4,3,0, 0,1,3,4,4,3,0, 0,0,2,3,0,0,0];
  grid.innerHTML = intensities.slice(0, cells).map(i =>
    `<div class="streak-cell ${i > 0 ? 'intensity-'+i : ''}" title="Rep ${i}"></div>`
  ).join('');
}

// Icon helpers
function weekIcon(s = 18) {
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 4v6M18 4v6M3 9h18M3 15h18M6 14v6M18 14v6"/></svg>`;
}
function kcalIcon(s = 18) {
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2a10 10 0 100 20A10 10 0 0012 2z"/><path d="M12 6v6l4 2"/></svg>`;
}
function formIcon(s = 18) {
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="7" r="3"/><path d="M12 10v4M8 21v-3a4 4 0 014-4h0a4 4 0 014 4v3"/></svg>`;
}
function fireIcon(s = 18) {
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/></svg>`;
}
