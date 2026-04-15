/* ============================
   DIET.JS
   ============================ */

const QuickFoods = [
  { name: 'Chicken Breast 100g', emoji: '🍗', kcal: 165, protein: 31,  carbs: 0,  fat: 3.6 },
  { name: 'Brown Rice 100g',     emoji: '🍚', kcal: 112, protein: 2.6, carbs: 23, fat: 0.9 },
  { name: 'Egg (1 large)',        emoji: '🥚', kcal: 70,  protein: 6,   carbs: 0.6, fat: 5  },
  { name: 'Greek Yogurt 150g',   emoji: '🥛', kcal: 90,  protein: 15,  carbs: 7,  fat: 0.7 },
  { name: 'Banana',               emoji: '🍌', kcal: 89,  protein: 1.1, carbs: 23, fat: 0.3 },
  { name: 'Whey Protein',        emoji: '💪', kcal: 120, protein: 25,  carbs: 3,  fat: 1.5 },
  { name: 'Oats 80g',            emoji: '🥣', kcal: 298, protein: 10,  carbs: 51, fat: 6   },
  { name: 'Almonds 30g',         emoji: '🥜', kcal: 173, protein: 6,   carbs: 6,  fat: 15  },
  { name: 'Sweet Potato 100g',   emoji: '🍠', kcal: 86,  protein: 1.6, carbs: 20, fat: 0.1 },
  { name: 'Salmon 100g',         emoji: '🐟', kcal: 208, protein: 20,  carbs: 0,  fat: 13  },
];

function renderDietPage() {
  const root = document.getElementById('diet-root');
  if (!root) return;

  const { kcal, protein, carbs, fat } = getMacroTotals();
  const { goals } = AppState;

  root.innerHTML = `
    <div class="diet-layout">
      <!-- LEFT: ADD + LOG -->
      <div>
        <!-- ADD FOOD FORM -->
        <div class="card" style="margin-bottom:20px">
          <div class="card-header">
            <div class="card-title">Add Food</div>
            <span class="badge badge-teal">Manual Entry</span>
          </div>
          <div style="display:flex;gap:10px;margin-bottom:10px;flex-wrap:wrap">
            <input class="input-field" type="text" placeholder="Food name..." id="foodName" style="flex:2;min-width:140px">
            <input class="input-field" type="number" placeholder="Serving (g)" id="foodServing" min="1" style="flex:1;min-width:100px">
          </div>
          <div style="display:flex;gap:10px;margin-bottom:10px;flex-wrap:wrap">
            <input class="input-field" type="number" placeholder="Calories" id="foodKcal" min="0">
            <input class="input-field" type="number" placeholder="Protein (g)" id="foodProtein" min="0">
            <input class="input-field" type="number" placeholder="Carbs (g)" id="foodCarbs" min="0">
            <input class="input-field" type="number" placeholder="Fat (g)" id="foodFat" min="0">
          </div>
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
            <select class="input-field" id="mealType" style="flex:1">
              <option>Breakfast</option><option>Lunch</option><option>Dinner</option>
              <option>Snack</option><option>Pre-Workout</option><option>Post-Workout</option>
            </select>
            <button class="btn btn-primary" onclick="addFood()">Add Food</button>
            <button class="btn btn-ghost" onclick="openModal('modal-goalEdit')">Edit Goals</button>
          </div>
        </div>

        <!-- FOOD LOG -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">Today's Food Log</div>
            <div style="display:flex;gap:8px">
              <span class="badge badge-accent">${Math.round(kcal)} kcal</span>
              ${AppState.foods.length ? `<button class="btn btn-ghost btn-sm btn-danger" onclick="clearFoods()">Clear</button>` : ''}
            </div>
          </div>
          <div id="foodLog"></div>
        </div>
      </div>

      <!-- RIGHT: NUTRITION SIDEBAR -->
      <div style="display:flex;flex-direction:column;gap:16px">
        <!-- CALORIE RING -->
        <div class="card kcal-ring-card">
          <div class="card-title" style="margin-bottom:10px;text-align:center">Calorie Goal</div>
          <div class="kcal-ring" id="kcalRingWrap"></div>
          <div class="kcal-ring-goal" style="text-align:center;color:var(--text3);font-size:12px">${Math.round(kcal)} / ${goals.kcal} kcal</div>
        </div>

        <!-- MACROS -->
        <div class="card">
          <div class="card-title" style="margin-bottom:14px">Macros</div>
          <div class="macro-prog-section" id="macroProgressBars"></div>
          <div class="nutrition-mini-grid" style="margin-top:14px">
            <div class="nutr-mini"><div class="nutr-mini-val" style="color:var(--accent)">${Math.round(protein)}</div><div class="nutr-mini-label">Protein (g)</div></div>
            <div class="nutr-mini"><div class="nutr-mini-val" style="color:var(--accent2)">${Math.round(carbs)}</div><div class="nutr-mini-label">Carbs (g)</div></div>
            <div class="nutr-mini"><div class="nutr-mini-val" style="color:var(--warn)">${Math.round(fat)}</div><div class="nutr-mini-label">Fat (g)</div></div>
            <div class="nutr-mini"><div class="nutr-mini-val" style="color:var(--success)">${AppState.foods.length}</div><div class="nutr-mini-label">Foods</div></div>
          </div>
        </div>

        <!-- QUICK ADD -->
        <div class="card">
          <div class="card-title" style="margin-bottom:12px">Quick Add</div>
          <div class="quick-food-grid" id="quickFoods"></div>
        </div>
      </div>
    </div>
  `;

  renderFoodLog();
  renderKcalRing();
  renderMacroProgressBars();
  renderQuickFoods();
}

function getMacroTotals() {
  return AppState.foods.reduce(
    (acc, f) => ({
      kcal:    acc.kcal    + (f.kcal    || 0),
      protein: acc.protein + (f.protein || 0),
      carbs:   acc.carbs   + (f.carbs   || 0),
      fat:     acc.fat     + (f.fat     || 0),
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

function renderKcalRing() {
  const wrap = document.getElementById('kcalRingWrap');
  if (!wrap) return;
  const { kcal } = getMacroTotals();
  const { goals } = AppState;
  const size = 130, strokeW = 10, r = (size - strokeW) / 2;
  const circ = 2 * Math.PI * r;
  const pct = clamp(kcal / goals.kcal, 0, 1);
  const offset = circ * (1 - pct);
  const color = kcal > goals.kcal * 1.05 ? 'var(--danger)' : kcal >= goals.kcal * 0.9 ? 'var(--success)' : 'var(--accent)';

  wrap.innerHTML = `
    <div class="kcal-ring">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg)">
        <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--surface2)" stroke-width="${strokeW}"/>
        <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${color}" stroke-width="${strokeW}"
          stroke-dasharray="${circ}" stroke-dashoffset="${offset}" stroke-linecap="round"/>
      </svg>
      <div class="kcal-ring-center">
        <div class="kcal-ring-val" style="color:${color}">${Math.round(kcal)}</div>
        <div class="kcal-ring-unit">kcal</div>
      </div>
    </div>`;
}

function renderMacroProgressBars() {
  const cont = document.getElementById('macroProgressBars');
  if (!cont) return;
  const { kcal, protein, carbs, fat } = getMacroTotals();
  const { goals } = AppState;

  const macros = [
    { name: 'Protein', val: protein, goal: goals.protein, color: 'var(--accent)' },
    { name: 'Carbs',   val: carbs,   goal: goals.carbs,   color: 'var(--accent2)' },
    { name: 'Fat',     val: fat,     goal: goals.fat,     color: 'var(--warn)' },
    { name: 'Calories',val: kcal,    goal: goals.kcal,    color: 'var(--success)' },
  ];

  cont.innerHTML = macros.map(m => {
    const pct = Math.min(100, (m.val / m.goal) * 100);
    const over = m.val > m.goal;
    return `
      <div class="macro-prog-row">
        <div class="macro-prog-name">${m.name}</div>
        <div class="macro-prog-track">
          <div class="macro-prog-fill" style="width:${pct}%;background:${over ? 'var(--danger)' : m.color}"></div>
        </div>
        <div class="macro-prog-val">${Math.round(m.val)} / ${m.goal}${m.name === 'Calories' ? '' : 'g'}</div>
      </div>`;
  }).join('');
}

function renderFoodLog() {
  const log = document.getElementById('foodLog');
  if (!log) return;
  if (!AppState.foods.length) {
    log.innerHTML = `<div class="empty-state">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2a10 10 0 100 20A10 10 0 0012 2z"/><path d="M12 6v6l4 2"/></svg>
      No food logged yet.<br>Add your first meal above or use Quick Add!
    </div>`;
    return;
  }

  // Group by meal
  const byMeal = {};
  AppState.foods.forEach(f => {
    if (!byMeal[f.meal]) byMeal[f.meal] = [];
    byMeal[f.meal].push(f);
  });

  log.innerHTML = Object.entries(byMeal).map(([meal, foods]) => {
    const mealKcal = foods.reduce((s, f) => s + (f.kcal || 0), 0);
    return `
      <div class="meal-section">
        <div class="meal-header">
          <span class="meal-name">${meal}</span>
          <span class="meal-kcal">${Math.round(mealKcal)} kcal</span>
        </div>
        ${foods.map((f, idx) => `
          <div class="food-entry">
            <div class="food-emoji">${f.emoji || '🍽️'}</div>
            <div class="food-info">
              <div class="food-name">${f.name}</div>
              <div class="food-macros-mini">P ${f.protein || 0}g · C ${f.carbs || 0}g · F ${f.fat || 0}g${f.serving ? ` · ${f.serving}g` : ''}</div>
            </div>
            <div class="food-kcal-badge">${f.kcal} kcal</div>
            <button class="food-del-btn" onclick="removeFood('${f.id}')" title="Remove">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>`).join('')}
      </div>`;
  }).join('');
}

function renderQuickFoods() {
  const cont = document.getElementById('quickFoods');
  if (!cont) return;
  cont.innerHTML = QuickFoods.map(f => `
    <button class="quick-food-btn" onclick="quickAddFood(${QuickFoods.indexOf(f)})">
      <span class="qf-emoji">${f.emoji}</span>
      <span class="qf-name">${f.name}</span>
      <span class="qf-kcal">${f.kcal} kcal</span>
    </button>`).join('');
}

function addFood() {
  const name = document.getElementById('foodName')?.value?.trim();
  if (!name) return showToast('Please enter a food name', 'error');

  const food = {
    id: `f_${Date.now()}`,
    name,
    emoji: '🍽️',
    kcal:    Number(document.getElementById('foodKcal')?.value)    || 0,
    protein: Number(document.getElementById('foodProtein')?.value) || 0,
    carbs:   Number(document.getElementById('foodCarbs')?.value)   || 0,
    fat:     Number(document.getElementById('foodFat')?.value)     || 0,
    serving: document.getElementById('foodServing')?.value || '',
    meal:    document.getElementById('mealType')?.value || 'Snack',
  };

  AppState.foods.push(food);
  AppState.saveFoods();
  refreshDietUI();
  ['foodName','foodServing','foodKcal','foodProtein','foodCarbs','foodFat'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  showToast(`${name} added!`, 'success');
}

function quickAddFood(idx) {
  const f = QuickFoods[idx];
  if (!f) return;
  AppState.foods.push({
    id: `f_${Date.now()}`,
    ...f,
    meal: 'Snack',
  });
  AppState.saveFoods();
  refreshDietUI();
  showToast(`${f.name} added!`, 'success');
}

function removeFood(id) {
  AppState.foods = AppState.foods.filter(f => f.id !== id);
  AppState.saveFoods();
  refreshDietUI();
}

function clearFoods() {
  AppState.foods = [];
  AppState.saveFoods();
  renderDietPage();
}

function refreshDietUI() {
  renderFoodLog();
  renderKcalRing();
  renderMacroProgressBars();
  // Update dashboard if visible
  const dashRoot = document.getElementById('dashboard-root');
  if (dashRoot?.innerHTML) renderDashboard();
  // Update topbar kcal stats
  const kcalStat = document.getElementById('todayKcal');
  if (kcalStat) {
    const { kcal } = getMacroTotals();
    kcalStat.innerHTML = `${Math.round(kcal).toLocaleString()} <span>kcal</span>`;
  }
  // Update the food log badge
  const badge = document.querySelector('#page-diet .badge-accent');
  if (badge) {
    const { kcal } = getMacroTotals();
    badge.textContent = `${Math.round(kcal)} kcal`;
  }
}

function saveGoals() {
  AppState.goals.kcal    = Number(document.getElementById('goalKcal')?.value)    || AppState.goals.kcal;
  AppState.goals.protein = Number(document.getElementById('goalProtein')?.value) || AppState.goals.protein;
  AppState.goals.carbs   = Number(document.getElementById('goalCarbs')?.value)   || AppState.goals.carbs;
  AppState.goals.fat     = Number(document.getElementById('goalFat')?.value)     || AppState.goals.fat;
  AppState.saveGoals();
  closeModal('modal-goalEdit');
  renderDietPage();
  showToast('Nutrition goals updated!', 'success');
}
