/* ============================
   WORKOUT.JS
   ============================ */

const ExerciseLibrary = [
  { name: 'Squat',            muscles: ['Quads', 'Glutes', 'Core'],       type: 'Compound', emoji: '🏋️' },
  { name: 'Romanian Deadlift',muscles: ['Hamstrings', 'Back', 'Glutes'],  type: 'Compound', emoji: '💪' },
  { name: 'Deadlift',         muscles: ['Posterior Chain', 'Back'],        type: 'Compound', emoji: '🏋️' },
  { name: 'Bench Press',      muscles: ['Chest', 'Triceps', 'Shoulders'],  type: 'Compound', emoji: '💪' },
  { name: 'Overhead Press',   muscles: ['Shoulders', 'Triceps', 'Core'],   type: 'Compound', emoji: '🏋️' },
  { name: 'Pull-up',          muscles: ['Lats', 'Biceps', 'Core'],         type: 'Compound', emoji: '💪' },
  { name: 'Barbell Row',      muscles: ['Back', 'Biceps', 'Rear Delts'],   type: 'Compound', emoji: '🏋️' },
  { name: 'Lunge',            muscles: ['Quads', 'Glutes', 'Balance'],     type: 'Compound', emoji: '🦵' },
  { name: 'Leg Press',        muscles: ['Quads', 'Glutes'],                type: 'Machine',  emoji: '🦵' },
  { name: 'Push-up',          muscles: ['Chest', 'Triceps'],               type: 'Bodyweight', emoji: '💪' },
  { name: 'Dips',             muscles: ['Triceps', 'Chest'],               type: 'Bodyweight', emoji: '💪' },
  { name: 'Lat Pulldown',     muscles: ['Lats', 'Biceps'],                 type: 'Machine',  emoji: '🏋️' },
  { name: 'Running',          muscles: ['Cardio', 'Legs'],                 type: 'Cardio',   emoji: '🏃' },
  { name: 'Cycling',          muscles: ['Cardio', 'Quads'],                type: 'Cardio',   emoji: '🚴' },
  { name: 'Jump Rope',        muscles: ['Cardio', 'Calves'],               type: 'Cardio',   emoji: '⚡' },
];

let _setCount = 1;
let _workoutRendered = false;

function renderWorkoutPage() {
  const root = document.getElementById('workout-root');
  if (!root) return;
  _workoutRendered = true;

  root.innerHTML = `
    <div class="workout-layout">
      <!-- LEFT: LOG FORM -->
      <div>
        ${AppState.sessionActive ? `
        <div class="session-timer">
          <div class="timer-dot"></div>
          <span class="timer-label">Session Active</span>
          <span class="timer-val" id="sessionTimerDisplay">00:00</span>
          <button class="btn btn-sm btn-danger" onclick="endSession()">End Session</button>
        </div>` : ''}

        <div class="card mb-16">
          <div class="card-header">
            <div class="card-title">Log Exercise</div>
          </div>

          <!-- Exercise select -->
          <div style="display:flex;gap:10px;margin-bottom:12px;flex-wrap:wrap">
            <select class="input-field" id="exerciseName" style="flex:1.5;min-width:160px">
              <option value="">Select Exercise...</option>
              <optgroup label="Legs">
                <option>Squat</option><option>Romanian Deadlift</option>
                <option>Leg Press</option><option>Lunge</option><option>Deadlift</option>
              </optgroup>
              <optgroup label="Push">
                <option>Bench Press</option><option>Overhead Press</option>
                <option>Push-up</option><option>Dips</option>
              </optgroup>
              <optgroup label="Pull">
                <option>Pull-up</option><option>Barbell Row</option>
                <option>Lat Pulldown</option>
              </optgroup>
              <optgroup label="Cardio">
                <option>Running</option><option>Cycling</option><option>Jump Rope</option>
              </optgroup>
            </select>
            <input class="input-field" type="text" placeholder="Or type custom..." id="customExercise" style="flex:1;min-width:120px">
          </div>

          <!-- Sets table -->
          <div style="margin-bottom:4px;display:flex;align-items:center;justify-content:space-between">
            <div style="font-size:12px;font-weight:600;color:var(--text3);text-transform:uppercase;letter-spacing:1px">Sets</div>
            <button class="btn btn-ghost btn-sm" onclick="addSet()">+ Add Set</button>
          </div>
          <table class="sets-table">
            <thead>
              <tr>
                <th style="text-align:left">Set</th>
                <th>Reps</th>
                <th>Weight (kg)</th>
                <th>RPE</th>
                <th>Done</th>
                <th></th>
              </tr>
            </thead>
            <tbody id="setsBody">
              ${buildSetRow(1)}
            </tbody>
          </table>

          <div class="divider"></div>

          <div style="display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap">
            <input class="input-field" type="text" placeholder="Notes (optional)..." id="exerciseNotes" style="flex:1">
            <button class="btn btn-primary" onclick="logExercise()">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              Log Exercise
            </button>
          </div>
        </div>

        <!-- TODAY'S SESSION -->
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">Today's Session</div>
              <div class="card-subtitle" id="sessionMeta">0 exercises logged</div>
            </div>
            ${AppState.todayExercises.length ? `
            <button class="btn btn-ghost btn-sm btn-danger" onclick="clearSession()">Clear All</button>` : ''}
          </div>
          <div id="todayExercises"></div>
        </div>
      </div>

      <!-- RIGHT: EXERCISE LIBRARY -->
      <div>
        <div class="card">
          <div class="card-header">
            <div class="card-title">Exercise Library</div>
            <span class="badge badge-accent">${ExerciseLibrary.length}</span>
          </div>
          <input class="input-field" type="search" placeholder="Search exercises..." id="libSearch"
            oninput="filterLibrary(this.value)" style="margin-bottom:12px">
          <div id="exerciseLibrary"></div>
        </div>
      </div>
    </div>
  `;

  renderTodayExercises();
  renderExerciseLibrary('');

  if (AppState.sessionActive) {
    startSessionTimer();
  }

  _setCount = 1;
}

function buildSetRow(num) {
  return `
    <tr class="set-row" id="set-row-${num}">
      <td class="set-num">${num}</td>
      <td><input class="set-input" type="number" placeholder="12" min="1"></td>
      <td><input class="set-input" type="number" placeholder="60" min="0" step="2.5"></td>
      <td><input class="set-input" type="number" placeholder="7" min="1" max="10"></td>
      <td>
        <div class="set-check" onclick="toggleSetDone(this)" title="Mark as done">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
      </td>
      <td>
        <button class="set-del-btn" onclick="deleteSet(this)" title="Remove">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </td>
    </tr>`;
}

function addSet() {
  const tbody = document.getElementById('setsBody');
  if (!tbody) return;
  _setCount++;
  const row = document.createElement('tr');
  row.className = 'set-row';
  row.id = `set-row-${_setCount}`;
  row.innerHTML = buildSetRow(_setCount).replace(/<tr[^>]*>/, '').replace(/<\/tr>$/, '');
  tbody.appendChild(row);
  renumberSets();
}

function deleteSet(btn) {
  const rows = document.querySelectorAll('#setsBody .set-row');
  if (rows.length <= 1) return showToast('At least one set required', 'error');
  btn.closest('tr').remove();
  renumberSets();
}

function renumberSets() {
  document.querySelectorAll('#setsBody .set-row').forEach((r, i) => {
    r.querySelector('.set-num').textContent = i + 1;
  });
  _setCount = document.querySelectorAll('#setsBody .set-row').length;
}

function toggleSetDone(el) {
  el.classList.toggle('done');
}

function logExercise() {
  const nameEl = document.getElementById('exerciseName');
  const customEl = document.getElementById('customExercise');
  const name = (nameEl?.value || customEl?.value || '').trim();
  if (!name) return showToast('Please select or enter an exercise name', 'error');

  const rows = document.querySelectorAll('#setsBody .set-row');
  const sets = [];
  rows.forEach(r => {
    const inputs = r.querySelectorAll('.set-input');
    sets.push({
      reps:   inputs[0]?.value || '?',
      weight: inputs[1]?.value || '',
      rpe:    inputs[2]?.value || '',
    });
  });

  const score = Math.floor(Math.random() * 18 + 72);
  const ex = {
    id: Date.now(),
    name,
    sets,
    notes: document.getElementById('exerciseNotes')?.value || '',
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    score,
  };

  AppState.todayExercises.push(ex);
  AppState.workoutHistory.unshift({
    id: ex.id, name,
    sets: `${sets.length}×${sets[0]?.reps || '?'}`,
    weight: sets[0]?.weight ? `${sets[0].weight}kg` : 'BW',
    score, status: 'good', date: new Date().toISOString(),
  });
  AppState.saveWorkouts();

  // Reset form
  if (nameEl) nameEl.value = '';
  if (customEl) customEl.value = '';
  document.getElementById('exerciseNotes').value = '';
  document.getElementById('setsBody').innerHTML = buildSetRow(1);
  _setCount = 1;

  renderTodayExercises();
  showToast(`${name} logged! 💪`, 'success');
}

function renderTodayExercises() {
  const cont = document.getElementById('todayExercises');
  const meta = document.getElementById('sessionMeta');
  if (!cont) return;

  const count = AppState.todayExercises.length;
  if (meta) meta.textContent = `${count} exercise${count !== 1 ? 's' : ''} logged`;

  if (!count) {
    cont.innerHTML = `<div class="empty-state">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 4v6M18 4v6M3 9h18M3 15h18M6 14v6M18 14v6"/></svg>
      No exercises logged yet.<br>Start by logging your first exercise above.
    </div>`;
    return;
  }

  cont.innerHTML = AppState.todayExercises.map((ex, idx) => `
    <div class="ex-log-card">
      <div class="ex-log-card-header">
        <div>
          <div class="ex-log-name">${ex.name}</div>
          <div style="font-size:11px;color:var(--text3);margin-top:2px">${ex.time}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <span class="tag ${scoreTag(ex.score).cls}">${ex.score}%</span>
          <button class="set-del-btn" onclick="removeExercise(${idx})" title="Remove">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      </div>
      <div class="ex-log-sets">
        ${ex.sets.map((s, i) => `
          <div class="set-chip">
            Set ${i+1}: ${s.reps} reps${s.weight ? ` @ ${s.weight}kg` : ' (BW)'}${s.rpe ? ` · RPE ${s.rpe}` : ''}
          </div>`).join('')}
      </div>
      ${ex.notes ? `<div style="font-size:12px;color:var(--text3);margin-top:8px">📝 ${ex.notes}</div>` : ''}
    </div>`).join('');
}

function removeExercise(idx) {
  AppState.todayExercises.splice(idx, 1);
  renderTodayExercises();
}

function clearSession() {
  AppState.todayExercises = [];
  renderTodayExercises();
  showToast('Session cleared', 'info');
}

function renderExerciseLibrary(query) {
  const cont = document.getElementById('exerciseLibrary');
  if (!cont) return;
  const q = (query || '').toLowerCase();
  const filtered = ExerciseLibrary.filter(e =>
    !q || e.name.toLowerCase().includes(q) || e.muscles.some(m => m.toLowerCase().includes(q))
  );

  if (!filtered.length) {
    cont.innerHTML = `<div class="empty-state" style="padding:20px">No exercises found.</div>`;
    return;
  }

  cont.innerHTML = filtered.map(e => `
    <div class="lib-item" onclick="selectLibExercise('${e.name}')">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
        <span>${e.emoji}</span>
        <div class="lib-name">${e.name}</div>
      </div>
      <div class="lib-chips">
        ${e.muscles.map(m => `<span class="tag tag-purple">${m}</span>`).join('')}
        <span class="tag tag-blue">${e.type}</span>
      </div>
    </div>`).join('');
}

function filterLibrary(q) {
  renderExerciseLibrary(q);
}

function selectLibExercise(name) {
  const sel = document.getElementById('exerciseName');
  if (sel) {
    for (let opt of sel.options) {
      if (opt.value === name || opt.text === name) { sel.value = opt.value; break; }
    }
  }
  showToast(`Selected: ${name}`, 'info');
}

function endSession() {
  if (!AppState.sessionActive) return;
  AppState.sessionActive = false;
  clearInterval(AppState.sessionTimerInterval);
  AppState.sessionStart = null;
  const count = AppState.todayExercises.length;
  showToast(`Session complete! ${count} exercise${count !== 1 ? 's' : ''} logged 🎉`, 'success');
  renderWorkoutPage();
}

let _timerSeconds = 0;
function startSessionTimer() {
  if (!AppState.sessionStart) return;
  clearInterval(AppState.sessionTimerInterval);
  AppState.sessionTimerInterval = setInterval(() => {
    _timerSeconds = Math.floor((Date.now() - AppState.sessionStart) / 1000);
    const el = document.getElementById('sessionTimerDisplay');
    if (el) el.textContent = formatTime(_timerSeconds);
  }, 1000);
}
