/* ============================
   SETTINGS.JS
   ============================ */

function renderSettingsPage() {
  const root = document.getElementById('settings-root');
  if (!root) return;

  root.innerHTML = `
    <div class="settings-layout">
      <!-- SETTINGS NAV -->
      <div>
        <div class="settings-nav">
          ${['profile','nutrition','appearance','notifications'].map((s, i) => `
            <button class="settings-nav-item ${i===0?'active':''}" id="snav-${s}" onclick="showSettingsPanel('${s}')">
              ${settingsNavIcon(s)}
              ${s.charAt(0).toUpperCase() + s.slice(1)}
            </button>`).join('')}
        </div>
      </div>

      <!-- PANELS -->
      <div>
        <!-- PROFILE -->
        <div class="settings-panel card active" id="spanel-profile">
          <div class="settings-section-title">Profile</div>
          <div class="profile-card-settings">
            <div class="profile-avatar-big" id="settingsAvatar">${AppState.user.initials}</div>
            <div class="profile-info-settings">
              <div class="profile-name-settings">${AppState.user.name}</div>
              <div class="profile-sub-settings">${AppState.user.plan}</div>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Display Name</label>
            <input class="input-field" type="text" id="settingName" value="${AppState.user.name}" placeholder="Your name">
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Weight (kg)</label>
              <input class="input-field" type="number" id="settingWeight" placeholder="75" value="${localStorage.getItem('bl_weight') || ''}">
            </div>
            <div class="form-group">
              <label class="form-label">Height (cm)</label>
              <input class="input-field" type="number" id="settingHeight" placeholder="180" value="${localStorage.getItem('bl_height') || ''}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Age</label>
              <input class="input-field" type="number" id="settingAge" placeholder="25" value="${localStorage.getItem('bl_age') || ''}">
            </div>
            <div class="form-group">
              <label class="form-label">Goal</label>
              <select class="input-field" id="settingGoal">
                <option ${localStorage.getItem('bl_goal') === 'lose' ? 'selected' : ''}>Lose Fat</option>
                <option ${localStorage.getItem('bl_goal') === 'gain' ? 'selected' : ''}>Build Muscle</option>
                <option ${localStorage.getItem('bl_goal') === 'maintain' ? 'selected' : ''}>Maintain</option>
                <option ${localStorage.getItem('bl_goal') === 'strength' ? 'selected' : ''}>Strength</option>
              </select>
            </div>
          </div>
          <button class="btn btn-primary" onclick="saveProfileSettings()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            Save Profile
          </button>
        </div>

        <!-- NUTRITION GOALS -->
        <div class="settings-panel card" id="spanel-nutrition">
          <div class="settings-section-title">Nutrition Goals</div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Daily Calories (kcal)</label>
              <input class="input-field" type="number" id="sGoalKcal" value="${AppState.goals.kcal}" placeholder="2000">
            </div>
            <div class="form-group">
              <label class="form-label">Protein (g)</label>
              <input class="input-field" type="number" id="sGoalProtein" value="${AppState.goals.protein}" placeholder="160">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Carbohydrates (g)</label>
              <input class="input-field" type="number" id="sGoalCarbs" value="${AppState.goals.carbs}" placeholder="200">
            </div>
            <div class="form-group">
              <label class="form-label">Fat (g)</label>
              <input class="input-field" type="number" id="sGoalFat" value="${AppState.goals.fat}" placeholder="65">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Workouts per Week</label>
            <input class="input-field" type="number" id="sGoalWorkouts" value="${AppState.goals.workoutsPerWeek}" min="1" max="7">
          </div>
          <button class="btn btn-primary" onclick="saveNutritionSettings()">Save Goals</button>
        </div>

        <!-- APPEARANCE -->
        <div class="settings-panel card" id="spanel-appearance">
          <div class="settings-section-title">Appearance</div>
          <div class="settings-row">
            <div class="settings-row-info">
              <div class="settings-row-title">Dark Mode</div>
              <div class="settings-row-desc">Toggle between dark and light theme</div>
            </div>
            <div class="toggle-switch ${AppState.theme === 'dark' ? 'on' : ''}" id="darkModeToggle" onclick="toggleThemeSetting(this)">
              <div class="knob"></div>
            </div>
          </div>
          <div class="settings-row">
            <div class="settings-row-info">
              <div class="settings-row-title">Sidebar Collapsed</div>
              <div class="settings-row-desc">Toggle compact sidebar layout</div>
            </div>
            <div class="toggle-switch" id="sidebarToggleSetting" onclick="toggleSidebarSetting(this)">
              <div class="knob"></div>
            </div>
          </div>
          <div class="settings-row">
            <div class="settings-row-info">
              <div class="settings-row-title">Accent Color</div>
              <div class="settings-row-desc">Primary interface color</div>
            </div>
            <div style="display:flex;gap:8px;align-items:center">
              ${['#7c5cfc','#00d5be','#ff5570','#ffaa00','#00e096'].map(c => `
                <div onclick="setAccent('${c}')" style="width:22px;height:22px;border-radius:50%;background:${c};cursor:pointer;border:2px solid transparent;transition:all 0.15s" data-color="${c}"></div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- NOTIFICATIONS -->
        <div class="settings-panel card" id="spanel-notifications">
          <div class="settings-section-title">Notifications & Reminders</div>
          ${['Workout Reminder','Rest Day Alert','Calorie Goal Alert','Weekly Summary'].map(n => `
            <div class="settings-row">
              <div class="settings-row-info">
                <div class="settings-row-title">${n}</div>
                <div class="settings-row-desc">Get notified about ${n.toLowerCase()}</div>
              </div>
              <div class="toggle-switch" onclick="this.classList.toggle('on')"><div class="knob"></div></div>
            </div>`).join('')}
          <div style="margin-top:20px;padding:14px;background:var(--warn-soft);border:1px solid rgba(255,170,0,0.2);border-radius:var(--radius-sm);font-size:12px;color:var(--warn)">
            Browser notifications require permission. Click "Allow" when prompted.
          </div>
        </div>
      </div>
    </div>
  `;
}

function showSettingsPanel(panel) {
  document.querySelectorAll('.settings-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.settings-nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('spanel-' + panel)?.classList.add('active');
  document.getElementById('snav-' + panel)?.classList.add('active');
}

function saveProfileSettings() {
  const name = document.getElementById('settingName')?.value?.trim();
  if (name) {
    AppState.user.name = name;
    AppState.user.initials = name.charAt(0).toUpperCase();
    document.getElementById('userAvatar').textContent = AppState.user.initials;
    document.getElementById('userName').textContent = name;
    document.getElementById('settingsAvatar').textContent = AppState.user.initials;
  }
  localStorage.setItem('bl_weight', document.getElementById('settingWeight')?.value || '');
  localStorage.setItem('bl_height', document.getElementById('settingHeight')?.value || '');
  localStorage.setItem('bl_age',    document.getElementById('settingAge')?.value    || '');
  localStorage.setItem('bl_goal',   document.getElementById('settingGoal')?.value   || '');
  showToast('Profile saved!', 'success');
}

function saveNutritionSettings() {
  AppState.goals.kcal          = Number(document.getElementById('sGoalKcal')?.value)     || AppState.goals.kcal;
  AppState.goals.protein       = Number(document.getElementById('sGoalProtein')?.value)  || AppState.goals.protein;
  AppState.goals.carbs         = Number(document.getElementById('sGoalCarbs')?.value)    || AppState.goals.carbs;
  AppState.goals.fat           = Number(document.getElementById('sGoalFat')?.value)      || AppState.goals.fat;
  AppState.goals.workoutsPerWeek = Number(document.getElementById('sGoalWorkouts')?.value) || AppState.goals.workoutsPerWeek;
  AppState.saveGoals();
  showToast('Nutrition goals updated!', 'success');
}

function toggleThemeSetting(el) {
  el.classList.toggle('on');
  toggleTheme();
  // Sync the sidebar theme toggle too
  const themeToggle = document.getElementById('themeToggle');
}

function toggleSidebarSetting(el) {
  el.classList.toggle('on');
  document.getElementById('sidebarToggle').click();
}

function setAccent(color) {
  document.documentElement.style.setProperty('--accent', color);
  showToast('Accent color updated!', 'success');
}

function settingsNavIcon(s) {
  const icons = {
    profile: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>`,
    nutrition: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a10 10 0 100 20A10 10 0 0012 2z"/><path d="M12 6v6l4 2"/></svg>`,
    appearance: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`,
    notifications: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>`,
  };
  return icons[s] || '';
}
