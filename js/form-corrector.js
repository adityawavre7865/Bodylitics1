/* ============================
   FORM-CORRECTOR.JS
   Full MediaPipe Pose detection with per-exercise analysis
   ============================ */

/* ─── EXERCISE DEFINITIONS ──────────────────────── */
const ExerciseProfiles = {
  'Squat': {
    color: '#7c5cfc',
    description: 'Barbell / Bodyweight Squat',
    keyPoints: [
      'Keep knees tracking over toes',
      'Hip crease below knee at bottom',
      'Chest up, neutral spine',
      'Feet shoulder-width apart',
    ],
    repAngles: { joint: 'knee', up: 160, down: 90 },
    getMetrics(lm) {
      const knee  = calcAngle(lm[23], lm[25], lm[27]); // hip-knee-ankle
      const hip   = calcAngle(lm[11], lm[23], lm[25]); // shoulder-hip-knee
      const ankle = calcAngle(lm[25], lm[27], lm[31]); // knee-ankle-foot
      return { knee, hip, ankle,
        angles: [
          { label: 'Knee', val: knee, target: 90, color: '#7c5cfc' },
          { label: 'Hip',  val: hip,  target: 80, color: '#00d5be' },
          { label: 'Ankle',val: ankle, target: 70, color: '#ffaa00' },
        ]
      };
    },
    getFeedback(m) {
      const fb = [];
      if (m.knee > 100)  fb.push({ text: 'Squat deeper — aim for 90° knee angle', type: 'warn' });
      if (m.knee < 75)   fb.push({ text: 'Excellent depth!', type: 'good' });
      if (m.hip < 60)    fb.push({ text: 'Keep chest upright — lean forward too much', type: 'bad' });
      if (m.hip > 60 && m.hip < 100) fb.push({ text: 'Good back angle', type: 'good' });
      if (m.ankle < 60)  fb.push({ text: 'Push knees out over toes', type: 'warn' });
      if (!fb.length)    fb.push({ text: 'Great form — keep it up!', type: 'good' });
      return fb;
    },
    calcScore(m) {
      const kScore = Math.max(0, 100 - Math.abs(m.knee - 90) * 1.5);
      const hScore = Math.max(0, 100 - Math.abs(m.hip - 75) * 1.2);
      return Math.round((kScore + hScore) / 2);
    },
    countRep(m, stage) {
      let next = stage;
      if (m.knee > 160 && stage !== 'up')   next = 'up';
      if (m.knee < 92  && stage === 'up')   next = 'down';
      return { next, counted: next === 'down' && stage === 'up' };
    },
  },

  'Deadlift': {
    color: '#ff5570',
    description: 'Conventional Deadlift',
    keyPoints: [
      'Bar close to body throughout lift',
      'Hips push back, chest tall',
      'Full hip extension at top',
      'Neutral spine — avoid rounding',
    ],
    repAngles: { joint: 'hip', up: 170, down: 100 },
    getMetrics(lm) {
      const hip  = calcAngle(lm[11], lm[23], lm[25]);
      const knee = calcAngle(lm[23], lm[25], lm[27]);
      const back = calcAngle(lm[7],  lm[11], lm[23]);
      return { hip, knee, back,
        angles: [
          { label: 'Hip',  val: hip,  target: 170, color: '#ff5570' },
          { label: 'Knee', val: knee, target: 150, color: '#7c5cfc' },
          { label: 'Back', val: back, target: 160, color: '#00d5be' },
        ]
      };
    },
    getFeedback(m) {
      const fb = [];
      if (m.back < 140)   fb.push({ text: 'Back rounding detected — brace harder', type: 'bad' });
      if (m.back >= 155)  fb.push({ text: 'Spine neutral — solid position', type: 'good' });
      if (m.hip < 155 && m.knee > 140) fb.push({ text: 'Full hip extension needed', type: 'warn' });
      if (m.hip >= 165)   fb.push({ text: 'Good lockout at top', type: 'good' });
      if (!fb.length)     fb.push({ text: 'Strong pull — maintain tension', type: 'good' });
      return fb;
    },
    calcScore(m) {
      const hScore = Math.max(0, 100 - Math.abs(m.hip  - 170) * 2);
      const bScore = Math.max(0, 100 - Math.abs(m.back - 160) * 2);
      return Math.round((hScore + bScore) / 2);
    },
    countRep(m, stage) {
      let next = stage;
      if (m.hip > 165 && stage !== 'up')  next = 'up';
      if (m.hip < 105 && stage === 'up')  next = 'down';
      return { next, counted: next === 'down' && stage === 'up' };
    },
  },

  'Push-up': {
    color: '#00d5be',
    description: 'Standard Push-up',
    keyPoints: [
      'Elbows at 45° from body',
      'Chest touches (or near) floor',
      'Straight line from head to heels',
      'Core tight throughout',
    ],
    repAngles: { joint: 'elbow', up: 160, down: 90 },
    getMetrics(lm) {
      const elbow = calcAngle(lm[11], lm[13], lm[15]);
      const hip   = calcAngle(lm[11], lm[23], lm[25]);
      const wrist = calcAngle(lm[13], lm[15], lm[17]);
      return { elbow, hip, wrist,
        angles: [
          { label: 'Elbow', val: elbow, target: 90,  color: '#00d5be' },
          { label: 'Body',  val: hip,   target: 170, color: '#7c5cfc' },
          { label: 'Wrist', val: wrist, target: 180, color: '#ffaa00' },
        ]
      };
    },
    getFeedback(m) {
      const fb = [];
      if (m.elbow > 110) fb.push({ text: 'Lower your chest closer to floor', type: 'warn' });
      if (m.elbow < 85)  fb.push({ text: 'Full depth reached!', type: 'good' });
      if (m.hip < 155)   fb.push({ text: 'Hips sagging — engage core', type: 'bad' });
      if (m.hip > 165)   fb.push({ text: 'Body alignment is great', type: 'good' });
      if (!fb.length)    fb.push({ text: 'Excellent push-up form!', type: 'good' });
      return fb;
    },
    calcScore(m) {
      const eScore = Math.max(0, 100 - Math.abs(m.elbow - 90) * 1.4);
      const hScore = Math.max(0, 100 - Math.abs(m.hip   - 170) * 2);
      return Math.round((eScore + hScore) / 2);
    },
    countRep(m, stage) {
      let next = stage;
      if (m.elbow > 158 && stage !== 'up')  next = 'up';
      if (m.elbow < 92  && stage === 'up')  next = 'down';
      return { next, counted: next === 'down' && stage === 'up' };
    },
  },

  'Lunge': {
    color: '#ffaa00',
    description: 'Forward / Reverse Lunge',
    keyPoints: [
      'Front knee tracks over foot',
      'Back knee close to floor',
      'Torso upright, shoulders back',
      'Step wide enough for stability',
    ],
    repAngles: { joint: 'frontKnee', up: 170, down: 90 },
    getMetrics(lm) {
      const frontKnee = calcAngle(lm[23], lm[25], lm[27]);
      const backKnee  = calcAngle(lm[24], lm[26], lm[28]);
      const torso     = calcAngle(lm[11], lm[23], lm[25]);
      return { frontKnee, backKnee, torso,
        angles: [
          { label: 'Front Knee', val: frontKnee, target: 90,  color: '#ffaa00' },
          { label: 'Back Knee',  val: backKnee,  target: 100, color: '#ff5570' },
          { label: 'Torso',      val: torso,     target: 170, color: '#7c5cfc' },
        ]
      };
    },
    getFeedback(m) {
      const fb = [];
      if (m.frontKnee > 110) fb.push({ text: 'Lunge deeper on front leg', type: 'warn' });
      if (m.frontKnee < 85)  fb.push({ text: 'Great lunge depth!', type: 'good' });
      if (m.torso < 155)     fb.push({ text: 'Stand more upright — lean forward too much', type: 'bad' });
      if (m.torso >= 165)    fb.push({ text: 'Torso position is correct', type: 'good' });
      if (!fb.length)        fb.push({ text: 'Perfect lunge mechanics!', type: 'good' });
      return fb;
    },
    calcScore(m) {
      const kScore = Math.max(0, 100 - Math.abs(m.frontKnee - 90) * 1.5);
      const tScore = Math.max(0, 100 - Math.abs(m.torso     - 168) * 1.5);
      return Math.round((kScore + tScore) / 2);
    },
    countRep(m, stage) {
      let next = stage;
      if (m.frontKnee > 165 && stage !== 'up')  next = 'up';
      if (m.frontKnee < 92  && stage === 'up')  next = 'down';
      return { next, counted: next === 'down' && stage === 'up' };
    },
  },

  'Bicep Curl': {
    color: '#00e096',
    description: 'Dumbbell / Barbell Bicep Curl',
    keyPoints: [
      'Keep elbows pinned at sides',
      'Full extension at bottom',
      'Squeeze at top of movement',
      'Avoid swinging torso',
    ],
    repAngles: { joint: 'elbow', up: 40, down: 160 },
    getMetrics(lm) {
      const elbow = calcAngle(lm[11], lm[13], lm[15]);
      const shoulder = calcAngle(lm[23], lm[11], lm[13]);
      return { elbow, shoulder,
        angles: [
          { label: 'Elbow',    val: elbow,    target: 40,  color: '#00e096' },
          { label: 'Shoulder', val: shoulder, target: 30,  color: '#7c5cfc' },
        ]
      };
    },
    getFeedback(m) {
      const fb = [];
      if (m.elbow > 50 && m.shoulder < 160) fb.push({ text: 'Curl higher — squeeze at top', type: 'warn' });
      if (m.elbow < 45)   fb.push({ text: 'Full contraction achieved!', type: 'good' });
      if (m.elbow > 155)  fb.push({ text: 'Extend fully at the bottom', type: 'good' });
      if (m.shoulder > 40) fb.push({ text: 'Keep elbows pinned to sides', type: 'bad' });
      if (!fb.length)     fb.push({ text: 'Great curl form!', type: 'good' });
      return fb;
    },
    calcScore(m) {
      const eScore = Math.max(0, 100 - Math.abs(m.elbow - 40) * 1.5);
      const sScore = Math.max(0, 100 - m.shoulder * 1.5);
      return Math.round((eScore + clamp(sScore, 0, 100)) / 2);
    },
    countRep(m, stage) {
      let next = stage;
      if (m.elbow > 155 && stage !== 'down') next = 'down';
      if (m.elbow < 45  && stage === 'down') next = 'up';
      return { next, counted: next === 'up' && stage === 'down' };
    },
  },

  'Overhead Press': {
    color: '#ff8800',
    description: 'Standing / Seated Overhead Press',
    keyPoints: [
      'Bar path straight over head',
      'Full lockout at top',
      'Core braced, no back arch',
      'Elbows slightly in front at bottom',
    ],
    repAngles: { joint: 'elbow', up: 170, down: 90 },
    getMetrics(lm) {
      const elbow    = calcAngle(lm[11], lm[13], lm[15]);
      const shoulder = calcAngle(lm[23], lm[11], lm[13]);
      const hip      = calcAngle(lm[11], lm[23], lm[25]);
      return { elbow, shoulder, hip,
        angles: [
          { label: 'Elbow',    val: elbow,    target: 170, color: '#ff8800' },
          { label: 'Shoulder', val: shoulder, target: 160, color: '#7c5cfc' },
          { label: 'Core',     val: hip,      target: 170, color: '#00d5be' },
        ]
      };
    },
    getFeedback(m) {
      const fb = [];
      if (m.elbow < 155)    fb.push({ text: 'Full lockout — extend arms completely', type: 'warn' });
      if (m.elbow >= 165)   fb.push({ text: 'Good lockout position!', type: 'good' });
      if (m.hip < 155)      fb.push({ text: 'Excessive back arch — brace core', type: 'bad' });
      if (m.hip >= 165)     fb.push({ text: 'Core stable and neutral', type: 'good' });
      if (!fb.length)       fb.push({ text: 'Strong press!', type: 'good' });
      return fb;
    },
    calcScore(m) {
      const eScore = Math.max(0, 100 - Math.abs(m.elbow - 170) * 2);
      const hScore = Math.max(0, 100 - Math.abs(m.hip   - 170) * 2);
      return Math.round((eScore + hScore) / 2);
    },
    countRep(m, stage) {
      let next = stage;
      if (m.elbow > 165 && stage !== 'up')  next = 'up';
      if (m.elbow < 95  && stage === 'up')  next = 'down';
      return { next, counted: next === 'down' && stage === 'up' };
    },
  },
};

/* ─── PAGE RENDER ─────────────────────────────── */
function renderFormPage() {
  const root = document.getElementById('form-root');
  if (!root) return;

  root.innerHTML = `
    <!-- EXERCISE CHIPS -->
    <div class="exercise-chips" id="exerciseChips">
      ${Object.keys(ExerciseProfiles).map((name, i) => `
        <button class="ex-chip ${i === 0 ? 'active' : ''}" onclick="selectExercise(this, '${name}')">
          <span class="ex-chip-dot"></span>
          ${name}
        </button>`).join('')}
    </div>

    <!-- EXERCISE INFO -->
    <div class="ex-info-card" id="exInfoCard">
      <div class="ex-info-name" id="exInfoName">Squat</div>
      <div class="ex-info-desc" id="exInfoDesc"></div>
      <div class="ex-key-points" id="exKeyPoints"></div>
    </div>

    <div class="form-layout">
      <!-- LEFT: CAMERA -->
      <div>
        <div class="cam-box">
          <div class="cam-viewport" id="camViewport">
            <video id="camVideo" autoplay playsinline muted></video>
            <canvas id="poseCanvas"></canvas>
            <div class="cam-placeholder" id="camPlaceholder">
              <div class="cam-placeholder-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
              </div>
              <div class="cam-placeholder-title">Camera Not Active</div>
              <div class="cam-placeholder-text">Click <strong>Start Camera</strong> to enable real-time AI pose analysis with joint skeleton overlay and rep counting.</div>
            </div>
            <div class="cam-live-tag" id="camLiveTag">
              <div class="cam-live-dot"></div>
              LIVE
            </div>
            <div class="cam-fps" id="camFpsDisplay">-- FPS</div>
            <div class="cam-instruction" id="camInstruction"></div>
          </div>
          <div class="cam-controls">
            <button class="btn btn-primary" id="camBtn" onclick="toggleCamera()">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M20 7h-3l-2-3H9L7 7H4a2 2 0 00-2 2v9a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/></svg>
              Start Camera
            </button>
            <button class="btn btn-ghost" id="simBtn" onclick="toggleSimulation()">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              Demo Mode
            </button>
            <span class="cam-status-text" id="camStatusText">Camera off</span>
            <div style="flex:1"></div>
            <button class="btn btn-ghost btn-sm" onclick="resetForm()">Reset</button>
          </div>
        </div>
        <!-- INFO CARD -->
        <div style="margin-top:12px;padding:14px 16px;background:rgba(124,92,252,0.05);border:1px solid rgba(124,92,252,0.15);border-radius:var(--radius);font-size:12px;color:var(--text2);line-height:1.7">
          <strong style="color:var(--accent)">How it works:</strong> Uses <strong>Google MediaPipe Pose</strong> to detect 33 body landmarks in real-time.
          Joint angles are calculated via vector maths and scored against exercise-specific ideal ranges. Reps are counted automatically by tracking the primary joint movement cycle.
        </div>
      </div>

      <!-- RIGHT: METRICS -->
      <div class="metrics-panel">
        <!-- REP COUNTER -->
        <div class="metric-card">
          <div class="metric-label">Rep Count</div>
          <div class="rep-display">
            <div class="rep-count" id="repCount">0</div>
            <div class="rep-stage" id="repStage">— Ready</div>
          </div>
        </div>

        <!-- FORM SCORE -->
        <div class="metric-card">
          <div class="metric-label">Form Score</div>
          <div class="score-wrap">
            <div>
              <div class="score-big" id="formScore">—</div>
              <div style="font-size:12px;color:var(--text3);margin-top:2px">out of 100</div>
            </div>
            <div class="score-arc-wrap">
              <svg width="70" height="70" viewBox="0 0 70 70" style="transform:rotate(-90deg)">
                <circle cx="35" cy="35" r="28" fill="none" stroke="var(--surface2)" stroke-width="7"/>
                <circle id="scoreArc" cx="35" cy="35" r="28" fill="none" stroke="var(--accent)"
                  stroke-width="7" stroke-dasharray="176" stroke-dashoffset="176" stroke-linecap="round"/>
              </svg>
            </div>
          </div>
        </div>

        <!-- JOINT ANGLES -->
        <div class="metric-card">
          <div class="metric-label">Joint Angles</div>
          <div id="angleDisplay">
            <div style="font-size:12px;color:var(--text3)">Start camera to see joint angles.</div>
          </div>
        </div>

        <!-- LIVE FEEDBACK -->
        <div class="metric-card">
          <div class="metric-label">Live Feedback</div>
          <div class="feedback-list" id="feedbackList">
            <div class="feedback-item feedback-warn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              Start camera to get real-time feedback
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  updateExerciseInfo(AppState.form.selectedExercise);
}

function selectExercise(el, name) {
  document.querySelectorAll('.ex-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  AppState.form.selectedExercise = name;
  AppState.form.reps  = 0;
  AppState.form.stage = null;
  updateExerciseInfo(name);
  if (document.getElementById('repCount')) document.getElementById('repCount').textContent = '0';
}

function updateExerciseInfo(name) {
  const prof = ExerciseProfiles[name];
  if (!prof) return;
  const nameEl  = document.getElementById('exInfoName');
  const descEl  = document.getElementById('exInfoDesc');
  const ptEl    = document.getElementById('exKeyPoints');
  const infoCard = document.getElementById('exInfoCard');
  if (nameEl)  nameEl.textContent = name;
  if (descEl)  descEl.textContent = prof.description;
  if (ptEl)    ptEl.innerHTML = prof.keyPoints.map(p => `<div class="ex-key-point">${p}</div>`).join('');
  if (infoCard) infoCard.style.borderColor = prof.color + '40';
  if (nameEl)  nameEl.style.color = prof.color;
}

/* ─── CAMERA + MEDIAPIPE ─────────────────────── */
let _poseDetector = null;
let _camRunning   = false;

async function toggleCamera() {
  if (_camRunning) { stopCamera(); return; }

  const btn        = document.getElementById('camBtn');
  const statusText = document.getElementById('camStatusText');
  const placeholder= document.getElementById('camPlaceholder');
  const video      = document.getElementById('camVideo');
  const canvas     = document.getElementById('poseCanvas');
  const liveTag    = document.getElementById('camLiveTag');
  const fpsDisplay = document.getElementById('camFpsDisplay');

  if (btn) { btn.disabled = true; btn.innerHTML = `<span style="opacity:.6">Starting...</span>`; }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }
    });

    AppState.form.stream = stream;
    video.srcObject = stream;
    await video.play();

    // Match canvas to video
    const resize = () => {
      canvas.width  = video.videoWidth;
      canvas.height = video.videoHeight;
    };
    video.addEventListener('loadedmetadata', resize);
    resize();

    // Show video, hide placeholder
    video.style.display = 'block';
    canvas.style.display = 'block';
    if (placeholder) placeholder.style.display = 'none';
    if (liveTag)     liveTag.classList.add('visible');
    if (fpsDisplay)  fpsDisplay.classList.add('visible');

    btn.disabled = false;
    btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/></svg> Stop Camera`;
    if (statusText) statusText.textContent = 'Loading AI model...';

    _camRunning = true;
    AppState.form.active  = true;
    AppState.form.usingSim = false;

    // Init MediaPipe Pose
    const pose = new Pose({
      locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${f}`,
    });
    pose.setOptions({
      modelComplexity: 1,
      smoothLandmarks: true,
      enableSegmentation: false,
      smoothSegmentation: false,
      minDetectionConfidence: 0.55,
      minTrackingConfidence: 0.55,
    });
    pose.onResults(onPoseResults);
    _poseDetector = pose;

    // Camera loop via MediaPipe
    const mpCamera = new Camera(video, {
      onFrame: async () => { if (_camRunning) await pose.send({ image: video }); },
      width: 1280, height: 720,
    });
    await mpCamera.start();
    AppState.form.poseDetector = mpCamera;

    if (statusText) statusText.textContent = 'Analysing form...';

  } catch(err) {
    console.warn('Camera/MediaPipe error:', err);
    btn.disabled = false;
    if (placeholder) placeholder.style.display = 'flex';
    video.style.display  = 'none';
    canvas.style.display = 'none';
    if (liveTag) liveTag.classList.remove('visible');
    _camRunning = false;
    AppState.form.active = false;

    // Offer simulation
    showToast('Camera unavailable — try Demo Mode instead', 'info', 5000);
    if (statusText) statusText.textContent = 'Camera blocked';
    btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M20 7h-3l-2-3H9L7 7H4a2 2 0 00-2 2v9a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/></svg> Start Camera`;
  }
}

function stopCamera() {
  _camRunning = false;
  AppState.form.active = false;

  if (AppState.form.stream) {
    AppState.form.stream.getTracks().forEach(t => t.stop());
    AppState.form.stream = null;
  }
  if (AppState.form.poseDetector?.stop) {
    AppState.form.poseDetector.stop();
    AppState.form.poseDetector = null;
  }

  const video      = document.getElementById('camVideo');
  const canvas     = document.getElementById('poseCanvas');
  const placeholder= document.getElementById('camPlaceholder');
  const liveTag    = document.getElementById('camLiveTag');
  const fpsDisplay = document.getElementById('camFpsDisplay');
  const btn        = document.getElementById('camBtn');
  const statusText = document.getElementById('camStatusText');

  if (video)    { video.srcObject = null; video.style.display = 'none'; }
  if (canvas)   canvas.style.display = 'none';
  if (placeholder) placeholder.style.display = 'flex';
  if (liveTag)  liveTag.classList.remove('visible');
  if (fpsDisplay) fpsDisplay.classList.remove('visible');
  if (btn) btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M20 7h-3l-2-3H9L7 7H4a2 2 0 00-2 2v9a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/></svg> Start Camera`;
  if (statusText) statusText.textContent = 'Camera off';

  resetFormUI();
}

/* ─── POSE RESULTS CALLBACK ──────────────────── */
function onPoseResults(results) {
  const canvas  = document.getElementById('poseCanvas');
  const video   = document.getElementById('camVideo');
  if (!canvas || !video) return;

  canvas.width  = video.videoWidth;
  canvas.height = video.videoHeight;

  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!results.poseLandmarks) {
    ctx.restore();
    return;
  }

  const lm = results.poseLandmarks;

  // DRAW SKELETON
  drawSkeleton(ctx, lm, canvas.width, canvas.height);

  // METRICS
  const prof = ExerciseProfiles[AppState.form.selectedExercise];
  if (!prof) { ctx.restore(); return; }

  let metrics;
  try { metrics = prof.getMetrics(lm); }
  catch(e) { ctx.restore(); return; }

  // DRAW ANGLE ARCS on canvas
  drawAngleArcs(ctx, lm, metrics, canvas.width, canvas.height, prof.color);

  ctx.restore();

  // REP COUNT
  const repResult = prof.countRep(metrics, AppState.form.stage);
  AppState.form.stage = repResult.next;
  if (repResult.counted) {
    AppState.form.reps++;
    flashRepCounter();
  }

  // SCORE
  const score = prof.calcScore(metrics);
  AppState.form.lastScore = score;

  // FEEDBACK
  const feedback = prof.getFeedback(metrics);

  // FPS
  updateFPS();

  // UPDATE UI
  updateFormUI(metrics, score, feedback);
}

/* ─── SKELETON DRAWING ───────────────────────── */
const POSE_CONNECTIONS = [
  // Face
  [0,1],[1,2],[2,3],[3,7],[0,4],[4,5],[5,6],[6,8],
  // Torso
  [11,12],[11,23],[12,24],[23,24],
  // Left arm
  [11,13],[13,15],[15,17],[17,19],[19,15],[15,21],
  // Right arm
  [12,14],[14,16],[16,18],[18,20],[20,16],[16,22],
  // Left leg
  [23,25],[25,27],[27,29],[29,31],[31,27],
  // Right leg
  [24,26],[26,28],[28,30],[30,32],[32,28],
];

function drawSkeleton(ctx, lm, W, H) {
  const prof = ExerciseProfiles[AppState.form.selectedExercise];
  const color = prof?.color || '#7c5cfc';

  // Draw connections
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = color + 'cc';
  POSE_CONNECTIONS.forEach(([a, b]) => {
    const p1 = lm[a], p2 = lm[b];
    if (!p1 || !p2 || p1.visibility < 0.4 || p2.visibility < 0.4) return;
    ctx.beginPath();
    ctx.moveTo(p1.x * W, p1.y * H);
    ctx.lineTo(p2.x * W, p2.y * H);
    ctx.stroke();
  });

  // Draw joint dots
  const KEY_JOINTS = [11,12,13,14,15,16,23,24,25,26,27,28];
  lm.forEach((pt, i) => {
    if (pt.visibility < 0.4) return;
    const x = pt.x * W, y = pt.y * H;
    const isKey = KEY_JOINTS.includes(i);

    ctx.beginPath();
    ctx.arc(x, y, isKey ? 5 : 3, 0, Math.PI * 2);
    ctx.fillStyle = isKey ? color : 'rgba(255,255,255,0.6)';
    ctx.fill();

    if (isKey) {
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.strokeStyle = color + '55';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  });
}

function drawAngleArcs(ctx, lm, metrics, W, H, color) {
  if (!metrics.angles) return;
  metrics.angles.forEach(angle => {
    // Draw angle text near the joint
    // Find relevant joint (simplified)
    const jointMap = { 'Knee': 25, 'Hip': 23, 'Elbow': 13, 'Body': 23, 'Torso': 23, 'Front Knee': 25, 'Back': 11 };
    const idx = jointMap[angle.label] || 23;
    const pt = lm[idx];
    if (!pt || pt.visibility < 0.4) return;

    const x = pt.x * W, y = pt.y * H;
    ctx.save();
    ctx.font = 'bold 13px JetBrains Mono, monospace';
    ctx.fillStyle = angle.color || color;
    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 4;
    ctx.fillText(`${angle.label}: ${Math.round(angle.val)}°`, x + 10, y - 6);
    ctx.restore();
  });
}

/* ─── SIMULATION (Demo Mode) ─────────────────── */
function toggleSimulation() {
  if (AppState.form.usingSim) {
    stopSimulation();
    return;
  }
  if (_camRunning) stopCamera();

  AppState.form.usingSim  = true;
  AppState.form.active    = true;
  AppState.form.simPhase  = 0;
  AppState.form.reps      = 0;
  AppState.form.stage     = null;

  // Show a fake camera bg
  const placeholder = document.getElementById('camPlaceholder');
  const liveTag     = document.getElementById('camLiveTag');
  const fpsDisplay  = document.getElementById('camFpsDisplay');
  const cam         = document.getElementById('poseCanvas');
  const statusText  = document.getElementById('camStatusText');
  const simBtn      = document.getElementById('simBtn');
  const canvas      = document.getElementById('poseCanvas');

  if (placeholder) placeholder.style.display = 'none';
  if (liveTag)     liveTag.classList.add('visible');
  if (fpsDisplay)  { fpsDisplay.classList.add('visible'); fpsDisplay.textContent = '30 FPS (sim)'; }
  if (statusText)  statusText.textContent = 'Demo simulation active';
  if (simBtn)      { simBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> Stop Demo`; }

  canvas.style.display = 'block';
  const viewport = document.getElementById('camViewport');
  if (viewport) viewport.style.background = '#0a0e18';

  // Draw animated sim skeleton
  AppState.form.simInterval = setInterval(() => {
    runSimulationFrame();
  }, 80);

  showToast('Demo mode active — simulating ' + AppState.form.selectedExercise, 'info');
}

function stopSimulation() {
  AppState.form.usingSim = false;
  AppState.form.active   = false;
  clearInterval(AppState.form.simInterval);

  const placeholder = document.getElementById('camPlaceholder');
  const liveTag     = document.getElementById('camLiveTag');
  const fpsDisplay  = document.getElementById('camFpsDisplay');
  const canvas      = document.getElementById('poseCanvas');
  const statusText  = document.getElementById('camStatusText');
  const simBtn      = document.getElementById('simBtn');
  const viewport    = document.getElementById('camViewport');

  if (placeholder) placeholder.style.display = 'flex';
  if (liveTag)     liveTag.classList.remove('visible');
  if (fpsDisplay)  { fpsDisplay.classList.remove('visible'); }
  if (canvas)      { canvas.style.display = 'none'; const ctx = canvas.getContext('2d'); ctx.clearRect(0,0,canvas.width,canvas.height); }
  if (statusText)  statusText.textContent = 'Demo stopped';
  if (simBtn)      { simBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg> Demo Mode`; }
  if (viewport)    viewport.style.background = '#040609';

  resetFormUI();
}

function runSimulationFrame() {
  const prof = ExerciseProfiles[AppState.form.selectedExercise];
  if (!prof) return;

  AppState.form.simPhase = (AppState.form.simPhase + 1) % 80;
  const t = (AppState.form.simPhase / 80) * Math.PI * 2;
  const cycle = Math.abs(Math.sin(t));

  // Build simulated metrics per exercise
  let metrics;
  switch(AppState.form.selectedExercise) {
    case 'Squat':
      metrics = { knee: 90 + 85 * cycle, hip: 75 + 60 * cycle, ankle: 65 + 20 * cycle,
        angles:[{label:'Knee',val:90+85*cycle,target:90,color:'#7c5cfc'},{label:'Hip',val:75+60*cycle,target:80,color:'#00d5be'},{label:'Ankle',val:65+20*cycle,target:70,color:'#ffaa00'}] };
      break;
    case 'Deadlift':
      metrics = { hip: 100 + 80 * cycle, knee: 140 + 30 * cycle, back: 145 + 25 * cycle,
        angles:[{label:'Hip',val:100+80*cycle,target:170,color:'#ff5570'},{label:'Knee',val:140+30*cycle,target:150,color:'#7c5cfc'},{label:'Back',val:145+25*cycle,target:160,color:'#00d5be'}] };
      break;
    case 'Push-up':
      metrics = { elbow: 85 + 85 * cycle, hip: 165 + 8 * Math.sin(t), wrist: 170 + 10 * cycle,
        angles:[{label:'Elbow',val:85+85*cycle,target:90,color:'#00d5be'},{label:'Body',val:165+8*Math.sin(t),target:170,color:'#7c5cfc'}] };
      break;
    case 'Lunge':
      metrics = { frontKnee: 88 + 82 * cycle, backKnee: 95 + 70 * cycle, torso: 165 + 10 * cycle,
        angles:[{label:'Front Knee',val:88+82*cycle,target:90,color:'#ffaa00'},{label:'Torso',val:165+10*cycle,target:170,color:'#7c5cfc'}] };
      break;
    case 'Bicep Curl':
      metrics = { elbow: 40 + 120 * cycle, shoulder: 20 + 15 * cycle,
        angles:[{label:'Elbow',val:40+120*cycle,target:40,color:'#00e096'},{label:'Shoulder',val:20+15*cycle,target:30,color:'#7c5cfc'}] };
      break;
    case 'Overhead Press':
      metrics = { elbow: 90 + 80 * cycle, shoulder: 150 + 20 * cycle, hip: 165 + 10 * cycle,
        angles:[{label:'Elbow',val:90+80*cycle,target:170,color:'#ff8800'},{label:'Shoulder',val:150+20*cycle,target:160,color:'#7c5cfc'}] };
      break;
    default:
      metrics = { knee: 90+80*cycle, hip: 80+70*cycle, angles:[{label:'Knee',val:90+80*cycle,target:90,color:'#7c5cfc'}] };
  }

  // Clamp values
  if (metrics.knee !== undefined)  metrics.knee      = clamp(metrics.knee,   50, 178);
  if (metrics.hip  !== undefined)  metrics.hip       = clamp(metrics.hip,    50, 178);
  if (metrics.elbow !== undefined) metrics.elbow     = clamp(metrics.elbow,  30, 178);
  if (metrics.back !== undefined)  metrics.back      = clamp(metrics.back,   50, 178);

  // Draw animated skeleton on canvas
  drawSimSkeleton(AppState.form.simPhase, metrics);

  // Detect reps
  const repResult = prof.countRep(metrics, AppState.form.stage);
  AppState.form.stage = repResult.next;
  if (repResult.counted) {
    AppState.form.reps++;
    flashRepCounter();
  }

  const score    = prof.calcScore(metrics);
  const feedback = prof.getFeedback(metrics);
  updateFormUI(metrics, score, feedback);
}

function drawSimSkeleton(phase, metrics) {
  const canvas = document.getElementById('poseCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = 640, H = 480;
  canvas.width = W; canvas.height = H;
  ctx.clearRect(0, 0, W, H);

  const prof = ExerciseProfiles[AppState.form.selectedExercise];
  const color = prof?.color || '#7c5cfc';
  const t = (phase / 80) * Math.PI * 2;
  const cycle = Math.abs(Math.sin(t));

  // Build approximate stick figure positions
  const cx = W / 2, cy = H / 2;
  const kAngle = metrics.knee !== undefined ? metrics.knee : 90 + 80 * cycle;
  const hAngle = metrics.hip  !== undefined ? metrics.hip  : 80 + 60 * cycle;

  // Normalized positions (simplified 2D figure)
  const head   = { x: cx,        y: cy - 140 };
  const neck   = { x: cx,        y: cy - 110 };
  const lSho   = { x: cx - 46,   y: cy - 100 };
  const rSho   = { x: cx + 46,   y: cy - 100 };
  const lElb   = { x: cx - 60,   y: cy - 55 };
  const rElb   = { x: cx + 60,   y: cy - 55 };
  const lWri   = { x: cx - 65,   y: cy };
  const rWri   = { x: cx + 65,   y: cy };
  const hip    = { x: cx,        y: cy - 10 };
  const lHip   = { x: cx - 28,   y: cy - 10 };
  const rHip   = { x: cx + 28,   y: cy - 10 };

  // Knee positions vary by angle
  const kRad = (kAngle - 90) / 180 * Math.PI;
  const hRad = (hAngle - 90) / 180 * Math.PI;
  const legLen = 110;
  const kDrop = legLen * 0.5 * (1 - cycle * 0.7);
  const lKne   = { x: cx - 30 + Math.sin(kRad)*10, y: cy + 45 + kDrop };
  const rKne   = { x: cx + 30 - Math.sin(kRad)*10, y: cy + 45 + kDrop };
  const lAnk   = { x: cx - 32, y: cy + 130 };
  const rAnk   = { x: cx + 32, y: cy + 130 };

  const joints = [
    [head, neck],[neck, lSho],[neck, rSho],
    [lSho, lElb],[lElb, lWri],[rSho, rElb],[rElb, rWri],
    [lSho, lHip],[rSho, rHip],[lHip, rHip],
    [lHip, lKne],[lKne, lAnk],[rHip, rKne],[rKne, rAnk],
  ];

  // Connections
  ctx.strokeStyle = color + 'cc';
  ctx.lineWidth = 3;
  joints.forEach(([a, b]) => {
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  });

  // Joints
  const keyPts = [lSho, rSho, lElb, rElb, lHip, rHip, lKne, rKne];
  keyPts.forEach(pt => {
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 10, 0, Math.PI * 2);
    ctx.strokeStyle = color + '50';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Head
  ctx.beginPath();
  ctx.arc(head.x, head.y, 18, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Angle labels
  if (metrics.angles) {
    metrics.angles.forEach((a, i) => {
      ctx.save();
      ctx.font = 'bold 13px monospace';
      ctx.fillStyle = a.color || color;
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 4;
      ctx.fillText(`${a.label}: ${Math.round(a.val)}°`, 12, 20 + i * 22);
      ctx.restore();
    });
  }

  // Rep stage watermark
  const stageText = AppState.form.stage === 'up' ? 'TOP' : AppState.form.stage === 'down' ? 'BOTTOM' : '...';
  ctx.save();
  ctx.font = 'bold 16px monospace';
  ctx.fillStyle = color + 'aa';
  ctx.textAlign = 'right';
  ctx.fillText(stageText, W - 12, 24);
  ctx.restore();
}

/* ─── UI UPDATE ──────────────────────────────── */
function updateFormUI(metrics, score, feedback) {
  // Reps
  const repEl = document.getElementById('repCount');
  if (repEl) repEl.textContent = AppState.form.reps;

  const stageEl = document.getElementById('repStage');
  if (stageEl) stageEl.textContent = `— ${AppState.form.stage === 'down' ? 'Bottom' : AppState.form.stage === 'up' ? 'Top' : 'Ready'}`;

  // Score
  const scoreEl = document.getElementById('formScore');
  if (scoreEl) {
    scoreEl.textContent = score;
    scoreEl.style.color = scoreColor(score);
  }
  const arcEl = document.getElementById('scoreArc');
  if (arcEl) {
    const maxDash = 176;
    arcEl.style.strokeDashoffset = maxDash - (score / 100) * maxDash;
    arcEl.style.stroke = scoreColor(score);
  }

  // Angle display
  const angleEl = document.getElementById('angleDisplay');
  if (angleEl && metrics.angles) {
    angleEl.innerHTML = metrics.angles.map(a => {
      const pct = clamp((a.val / 180) * 100, 0, 100);
      const tPct = clamp((a.target / 180) * 100, 0, 100);
      return `
        <div class="angle-row">
          <span class="angle-label">${a.label}</span>
          <span class="angle-val" style="color:${a.color}">${Math.round(a.val)}</span>
          <span class="angle-unit">°</span>
          <div class="angle-prog-wrap">
            <div class="prog-track">
              <div class="prog-fill" style="width:${pct}%;background:${a.color}"></div>
            </div>
            <div class="angle-target">Target: ${a.target}°</div>
          </div>
        </div>`;
    }).join('');
  }

  // Feedback
  const fbEl = document.getElementById('feedbackList');
  if (fbEl) {
    fbEl.innerHTML = feedback.map(f => `
      <div class="feedback-item feedback-${f.type}">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          ${f.type === 'good'
            ? '<polyline points="20 6 9 17 4 12"/>'
            : f.type === 'bad'
              ? '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>'
              : '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'}
        </svg>
        ${f.text}
      </div>`).join('');
  }

  // Instruction overlay
  const instr = document.getElementById('camInstruction');
  if (instr) {
    const prod = ExerciseProfiles[AppState.form.selectedExercise];
    if (prod && feedback.length > 0) {
      instr.textContent = feedback[0].text;
      instr.classList.add('visible');
    }
  }
}

function flashRepCounter() {
  const el = document.getElementById('repCount');
  if (!el) return;
  el.classList.add('bump');
  setTimeout(() => el.classList.remove('bump'), 250);
}

function updateFPS() {
  AppState.form.fpsCount++;
  const now = Date.now();
  if (now - AppState.form.fpsTime >= 1000) {
    AppState.form.fps = AppState.form.fpsCount;
    AppState.form.fpsCount = 0;
    AppState.form.fpsTime = now;
    const el = document.getElementById('camFpsDisplay');
    if (el) el.textContent = `${AppState.form.fps} FPS`;
  }
}

function resetFormUI() {
  AppState.form.reps  = 0;
  AppState.form.stage = null;
  const ids = ['repCount','repStage','formScore','angleDisplay','feedbackList'];
  if (document.getElementById('repCount'))    document.getElementById('repCount').textContent  = '0';
  if (document.getElementById('repStage'))    document.getElementById('repStage').textContent  = '— Ready';
  if (document.getElementById('formScore'))   document.getElementById('formScore').textContent = '—';
  if (document.getElementById('scoreArc'))    document.getElementById('scoreArc').style.strokeDashoffset = '176';
  if (document.getElementById('angleDisplay')) document.getElementById('angleDisplay').innerHTML = '<div style="font-size:12px;color:var(--text3)">Start camera to see joint angles.</div>';
  if (document.getElementById('feedbackList')) document.getElementById('feedbackList').innerHTML = `
    <div class="feedback-item feedback-warn">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      Start camera to get real-time feedback
    </div>`;
}

function resetForm() {
  resetFormUI();
  showToast('Stats reset', 'info');
}
