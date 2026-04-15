/* ============================
   APP.JS — Entry Point
   ============================ */

window.addEventListener('DOMContentLoaded', () => {
  // Apply saved theme
  applyTheme(AppState.theme);

  // Set today's date in session modal
  const dateInput = document.getElementById('sessionDate');
  if (dateInput) dateInput.value = todayStr();

  // Pre-populate some sample foods if none saved
  if (!AppState.foods.length) {
    const QuickFoodsSample = [
      { id: 'f_s1', name: 'Chicken Breast 100g', emoji: '🍗', kcal: 165, protein: 31, carbs: 0, fat: 3.6, meal: 'Lunch' },
      { id: 'f_s2', name: 'Brown Rice 100g', emoji: '🍚', kcal: 112, protein: 2.6, carbs: 23, fat: 0.9, meal: 'Lunch' },
      { id: 'f_s3', name: 'Egg (1 large)', emoji: '🥚', kcal: 70, protein: 6, carbs: 0.6, fat: 5, meal: 'Breakfast' },
    ];
    QuickFoodsSample.forEach(f => AppState.foods.push(f));
    AppState.saveFoods();
  }

  // Update user info in sidebar
  document.getElementById('userAvatar').textContent = AppState.user.initials;
  document.getElementById('userName').textContent   = AppState.user.name;

  // Initial render: dashboard
  switchPage('dashboard');

  // Set topbar action
  document.getElementById('topbarActionBtn').onclick = handleTopbarAction;

  console.log('%c🏋️ Bodylitics loaded', 'font-size:16px;font-weight:bold;color:#7c5cfc');
  console.log('%cAI Form Corrector powered by MediaPipe Pose', 'color:#00d5be');
});
