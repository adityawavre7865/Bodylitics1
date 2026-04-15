/* ============================
   NAVIGATION.JS
   ============================ */

// saveGoals is defined in diet.js — stub here to avoid reference errors
if (typeof saveGoals === 'undefined') { window.saveGoals = function() {}; }

const PageMeta = {
  dashboard: {
    title: 'Dashboard',
    subtitle: () => `Welcome back, ${AppState.user.name} 👋`,
    btnLabel: 'Log Workout',
    btnAction: () => openModal('modal-newWorkout'),
  },
  workout: {
    title: 'Workout Log',
    subtitle: () => `Track your sets, reps, and weights`,
    btnLabel: 'New Session',
    btnAction: () => openModal('modal-newWorkout'),
  },
  diet: {
    title: 'Diet & Nutrition',
    subtitle: () => `Track your daily nutrition intake`,
    btnLabel: 'Add Food',
    btnAction: () => document.getElementById('foodName')?.focus(),
  },
  form: {
    title: 'Form Corrector',
    subtitle: () => `AI-powered real-time pose analysis`,
    btnLabel: 'Start Camera',
    btnAction: () => toggleCamera(),
  },
  settings: {
    title: 'Settings',
    subtitle: () => `Manage your preferences and goals`,
    btnLabel: 'Save Changes',
    btnAction: () => showToast('Settings saved!', 'success'),
  },
};

let _currentPage = 'dashboard';

function switchPage(page) {
  const isSamePage = (_currentPage === page);

  // Stop camera / sim if leaving form page
  if (_currentPage === 'form' && !isSamePage) {
    if (typeof stopCamera === 'function' && AppState.form.active && !AppState.form.usingSim) stopCamera();
    if (typeof stopSimulation === 'function' && AppState.form.usingSim) stopSimulation();
  }

  _currentPage = page;

  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  // Show target
  const target = document.getElementById('page-' + page);
  if (target) target.classList.add('active');

  // Update nav items
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const activeNav = document.getElementById('nav-' + page);
  if (activeNav) activeNav.classList.add('active');

  // Update topbar
  const meta = PageMeta[page];
  if (meta) {
    document.getElementById('pageTitle').textContent = meta.title;
    document.getElementById('pageSubtitle').textContent = meta.subtitle();
    document.getElementById('topbarBtnLabel').textContent = meta.btnLabel;
    document.getElementById('topbarActionBtn').onclick = meta.btnAction;
  }

  // Always render — this handles initial load too
  renderPage(page);
}

function renderPage(page) {
  switch(page) {
    case 'dashboard': renderDashboard(); break;
    case 'workout':   renderWorkoutPage(); break;
    case 'diet':      renderDietPage(); break;
    case 'form':      renderFormPage(); break;
    case 'settings':  renderSettingsPage(); break;
  }
}

function handleTopbarAction() {
  const meta = PageMeta[_currentPage];
  if (meta) meta.btnAction();
}

// Sidebar collapse toggle
document.getElementById('sidebarToggle').addEventListener('click', () => {
  const sidebar = document.getElementById('sidebar');
  const main = document.getElementById('mainContent');
  sidebar.classList.toggle('collapsed');
  if (sidebar.classList.contains('collapsed')) {
    document.documentElement.style.setProperty('--sidebar-w', '64px');
  } else {
    document.documentElement.style.setProperty('--sidebar-w', '250px');
  }
});

// Session start (from modal)
function startSession() {
  closeModal('modal-newWorkout');
  AppState.sessionActive = true;
  AppState.sessionStart = Date.now();
  switchPage('workout');
  renderWorkoutPage();
  showToast('Session started! Get after it 💪', 'success');
}
