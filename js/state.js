/* ============================
   STATE.JS — Global App State
   ============================ */

const AppState = {
  // USER
  user: {
    name: 'Athlete',
    initials: 'A',
    plan: 'Pro Plan',
  },

  // GOALS
  goals: {
    kcal: 2000,
    protein: 160,
    carbs: 200,
    fat: 65,
    workoutsPerWeek: 5,
  },

  // THEME
  theme: localStorage.getItem('bl_theme') || 'dark',

  // WORKOUTS
  workoutHistory: JSON.parse(localStorage.getItem('bl_workouts') || 'null') || [
    { id: 1, name: 'Squat',            sets: '4×8',  weight: '80kg', score: 84, status: 'good', date: new Date().toISOString() },
    { id: 2, name: 'Romanian Deadlift', sets: '3×10', weight: '60kg', score: 71, status: 'warn', date: new Date().toISOString() },
    { id: 3, name: 'Leg Press',        sets: '3×12', weight: '120kg', score: 92, status: 'good', date: new Date().toISOString() },
    { id: 4, name: 'Pull-up',          sets: '4×6',  weight: 'BW',   score: 88, status: 'good', date: new Date().toISOString() },
    { id: 5, name: 'Bench Press',      sets: '4×8',  weight: '70kg', score: 78, status: 'good', date: new Date().toISOString() },
  ],

  // TODAY'S SESSION
  todayExercises: [],
  sessionActive: false,
  sessionStart: null,
  sessionTimerInterval: null,

  // FOODS
  foods: JSON.parse(localStorage.getItem('bl_foods') || 'null') || [],

  // FORM CORRECTOR
  form: {
    active: false,
    selectedExercise: 'Squat',
    reps: 0,
    stage: null,
    lastScore: null,
    stream: null,
    poseDetector: null,
    animFrame: null,
    fpsTime: Date.now(),
    fpsCount: 0,
    fps: 0,
    simInterval: null,
    usingSim: false,
    simPhase: 0,
  },

  // WEEKLY VOLUME DATA (kg)
  weeklyVolume: [12200, 0, 9500, 14800, 8800, 11000, 0],

  // SAVE helpers
  saveWorkouts() {
    localStorage.setItem('bl_workouts', JSON.stringify(this.workoutHistory));
  },
  saveFoods() {
    localStorage.setItem('bl_foods', JSON.stringify(this.foods));
  },
  saveGoals() {
    localStorage.setItem('bl_goals', JSON.stringify(this.goals));
  },
};

// Load persisted goals
const _savedGoals = localStorage.getItem('bl_goals');
if (_savedGoals) Object.assign(AppState.goals, JSON.parse(_savedGoals));
