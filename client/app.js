/**
 * Lab of Physics - Interactive Client Application & Canvas Renderer
 */

(function () {
  'use strict';

  // --- State ---
  const state = {
    activeLab: 'projectile', // 'projectile' | 'harmonic'
    
    // Projectile Parameters
    v0: 25,
    angle: 45,
    y0: 0,
    gravity: 9.81,
    airResistance: false,
    mass: 0.5,
    dragCd: 0.47,
    airRho: 1.225,
    crossArea: 0.01,
    targetDistance: 50,

    // Harmonic Parameters
    oscillatorType: 'spring', // 'spring' | 'pendulum'
    springK: 25,
    oscMass: 1.0,
    damping: 0.30,
    initialDisp: 1.5,
    pendulumL: 1.5,
    pendulumAngle: 35,
    pendulumDamp: 0.05,

    // Playback state
    isRunning: false,
    isPaused: false,
    simTime: 0,
    timeScale: 1.0,
    showVectors: true,
    showTrails: true,
    showTarget: true,
    targetHit: false,

    // Simulation Data Cache
    projectileData: null,
    harmonicData: null,

    // Particle FX
    particles: []
  };

  // --- DOM Elements ---
  const canvas = document.getElementById('simulationCanvas');
  const ctx = canvas.getContext('2d');
  const chartAltCanvas = document.getElementById('chartAltitude');
  const ctxAlt = chartAltCanvas.getContext('2d');
  const chartEnergyCanvas = document.getElementById('chartEnergy');
  const ctxEnergy = chartEnergyCanvas.getContext('2d');

  // Controls
  const btnLaunch = document.getElementById('btnLaunch');
  const launchBtnText = document.getElementById('launchBtnText');
  const btnPause = document.getElementById('btnPause');
  const btnReset = document.getElementById('btnReset');
  const tabProjectile = document.getElementById('tabProjectile');
  const tabHarmonic = document.getElementById('tabHarmonic');
  const projectileControls = document.getElementById('projectileControls');
  const harmonicControls = document.getElementById('harmonicControls');

  // Sliders & Values
  const sliderVelocity = document.getElementById('sliderVelocity');
  const valVelocity = document.getElementById('valVelocity');
  const sliderAngle = document.getElementById('sliderAngle');
  const valAngle = document.getElementById('valAngle');
  const sliderElevation = document.getElementById('sliderElevation');
  const valElevation = document.getElementById('valElevation');
  const sliderGravity = document.getElementById('sliderGravity');
  const valGravity = document.getElementById('valGravity');
  const sliderTargetDist = document.getElementById('sliderTargetDist');
  const valTargetDist = document.getElementById('valTargetDist');

  // Drag Controls
  const toggleDrag = document.getElementById('toggleDrag');
  const chkDrag = document.getElementById('chkDrag');
  const dragStatusText = document.getElementById('dragStatusText');
  const dragParamsGroup = document.getElementById('dragParamsGroup');
  const sliderMass = document.getElementById('sliderMass');
  const valMass = document.getElementById('valMass');
  const sliderCd = document.getElementById('sliderCd');
  const valCd = document.getElementById('valCd');
  const sliderRho = document.getElementById('sliderRho');
  const valRho = document.getElementById('valRho');
  const legendDragItem = document.getElementById('legendDragItem');

  // Harmonic DOM
  const btnOscSpring = document.getElementById('btnOscSpring');
  const btnOscPendulum = document.getElementById('btnOscPendulum');
  const springParams = document.getElementById('springParams');
  const pendulumParams = document.getElementById('pendulumParams');
  const sliderSpringK = document.getElementById('sliderSpringK');
  const valSpringK = document.getElementById('valSpringK');
  const sliderOscMass = document.getElementById('sliderOscMass');
  const valOscMass = document.getElementById('valOscMass');
  const sliderDamping = document.getElementById('sliderDamping');
  const valDamping = document.getElementById('valDamping');
  const sliderDisp = document.getElementById('sliderDisp');
  const valDisp = document.getElementById('valDisp');
  const sliderPendL = document.getElementById('sliderPendL');
  const valPendL = document.getElementById('valPendL');
  const sliderPendAngle = document.getElementById('sliderPendAngle');
  const valPendAngle = document.getElementById('valPendAngle');
  const sliderPendDamp = document.getElementById('sliderPendDamp');
  const valPendDamp = document.getElementById('valPendDamp');

  // HUD & Telemetry
  const hudTime = document.getElementById('hudTime');
  const hudSpeed = document.getElementById('hudSpeed');
  const hudAltitude = document.getElementById('hudAltitude');
  const hudDistance = document.getElementById('hudDistance');
  const targetHitPill = document.getElementById('targetHitPill');
  const summaryRange = document.getElementById('summaryRange');
  const summaryHeight = document.getElementById('summaryHeight');
  const summaryTime = document.getElementById('summaryTime');
  const summarySpeed = document.getElementById('summarySpeed');

  // Toolbar Speed & Toggles
  const speed1x = document.getElementById('speed1x');
  const speedHalf = document.getElementById('speedHalf');
  const speedSlow = document.getElementById('speedSlow');
  const toggleVectors = document.getElementById('toggleVectors');
  const chkVectors = document.getElementById('chkVectors');
  const toggleTrails = document.getElementById('toggleTrails');
  const chkTrails = document.getElementById('chkTrails');
  const toggleTarget = document.getElementById('toggleTarget');
  const chkTarget = document.getElementById('chkTarget');

  // --- High-DPI Canvas Setup ---
  function resizeCanvases() {
    const dpr = window.devicePixelRatio || 1;
    [canvas, chartAltCanvas, chartEnergyCanvas].forEach((c) => {
      const rect = c.getBoundingClientRect();
      c.width = rect.width * dpr;
      c.height = rect.height * dpr;
      const ctx = c.getContext('2d');
      ctx.resetTransform?.();
      ctx.scale(dpr, dpr);
    });
  }
  window.addEventListener('resize', () => {
    resizeCanvases();
    render();
  });

  // --- Simulation Computation ---
  function computeProjectile() {
    try {
      state.projectileData = simulateProjectile(
        state.v0,
        state.angle,
        state.gravity,
        0.005,
        {
          initialHeight: state.y0,
          airResistance: state.airResistance,
          mass: state.mass,
          dragCoefficient: state.dragCd,
          airDensity: state.airRho,
          crossSectionalArea: state.crossArea
        }
      );

      // Update summary cards
      summaryRange.textContent = `${state.projectileData.range.toFixed(2)} m`;
      summaryHeight.textContent = `${state.projectileData.maxHeight.toFixed(2)} m`;
      summaryTime.textContent = `${state.projectileData.totalTime.toFixed(2)} s`;
      summarySpeed.textContent = `${state.projectileData.impact.speed.toFixed(2)} m/s`;
    } catch (err) {
      console.error('Error simulating projectile:', err);
    }
  }

  function computeHarmonic() {
    try {
      if (state.oscillatorType === 'spring') {
        state.harmonicData = simulateMassSpring({
          mass: state.oscMass,
          springConstant: state.springK,
          dampingCoeff: state.damping,
          initialDisplacement: state.initialDisp,
          timeStep: 0.008,
          totalTime: 20.0
        });
        summaryRange.textContent = `${(2 * state.initialDisp).toFixed(2)} m (2A)`;
        summaryHeight.textContent = `${state.harmonicData.omega0.toFixed(2)} rad/s`;
        summaryTime.textContent = `${state.harmonicData.period.toFixed(2)} s (T)`;
        summarySpeed.textContent = state.harmonicData.regime.toUpperCase();
      } else {
        state.harmonicData = simulatePendulum({
          length: state.pendulumL,
          mass: state.oscMass,
          gravity: state.gravity,
          dampingCoeff: state.pendulumDamp,
          initialAngleDeg: state.pendulumAngle,
          timeStep: 0.008,
          totalTime: 20.0
        });
        summaryRange.textContent = `${(state.pendulumL).toFixed(2)} m (L)`;
        summaryHeight.textContent = `${state.harmonicData.omega0.toFixed(2)} rad/s`;
        summaryTime.textContent = `${state.harmonicData.smallAnglePeriod.toFixed(2)} s (T)`;
        summarySpeed.textContent = `Pendulum`;
      }
    } catch (err) {
      console.error('Error simulating harmonic system:', err);
    }
  }

  // --- Particles ---
  function spawnMuzzleParticles(x, y, angleDeg) {
    const rad = (angleDeg * Math.PI) / 180;
    const count = 35;
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 0.7;
      const speed = Math.random() * 80 + 30;
      state.particles.push({
        x,
        y,
        vx: Math.cos(rad + spread) * speed,
        vy: Math.sin(rad + spread) * speed,
        life: 1.0,
        decay: Math.random() * 0.03 + 0.02,
        color: Math.random() > 0.4 ? '#00f0ff' : '#f59e0b',
        radius: Math.random() * 3 + 1.5
      });
    }
  }

  function updateParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= p.decay;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
      }
    }
  }

  function drawParticles(ctx, toScreenX, toScreenY, scale) {
    state.particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(toScreenX(p.x), toScreenY(p.y), p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  // --- Canvas Rendering: Projectile Lab ---
  function renderProjectileLab() {
    const width = canvas.getBoundingClientRect().width;
    const height = canvas.getBoundingClientRect().height;

    ctx.clearRect(0, 0, width, height);

    const data = state.projectileData;
    if (!data) return;

    // Viewport scaling
    const maxRange = Math.max(data.range, data.vacuum.range, state.targetDistance, 40);
    const maxHeight = Math.max(data.maxHeight, data.vacuum.maxHeight, state.y0, 15);

    const marginX = 80;
    const marginBottom = 60;
    const marginTop = 50;

    const availableW = width - marginX - 50;
    const availableH = height - marginBottom - marginTop;

    const scaleX = availableW / (maxRange * 1.15);
    const scaleY = availableH / (maxHeight * 1.25);
    const scale = Math.min(scaleX, scaleY);

    const originX = marginX;
    const originY = height - marginBottom;

    const toScreenX = (x) => originX + x * scale;
    const toScreenY = (y) => originY - y * scale;

    // 1. Grid lines & Measurements
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
    ctx.font = '10px "JetBrains Mono", monospace';

    // Horizontal grid (height)
    const yStep = maxHeight > 60 ? 20 : maxHeight > 20 ? 10 : 5;
    for (let y = 0; y <= maxHeight * 1.3; y += yStep) {
      const sy = toScreenY(y);
      if (sy < 10) break;
      ctx.beginPath();
      ctx.moveTo(originX - 10, sy);
      ctx.lineTo(width - 20, sy);
      ctx.stroke();
      ctx.fillText(`${y}m`, originX - 38, sy + 3);
    }

    // Vertical grid (distance)
    const xStep = maxRange > 100 ? 25 : maxRange > 40 ? 10 : 5;
    for (let x = 0; x <= maxRange * 1.2; x += xStep) {
      const sx = toScreenX(x);
      if (sx > width - 10) break;
      ctx.beginPath();
      ctx.moveTo(sx, originY + 8);
      ctx.lineTo(sx, 20);
      ctx.stroke();
      ctx.fillText(`${x}m`, sx - 10, originY + 22);
    }

    // 2. Ground & Elevation Cliff
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, originY);
    ctx.lineTo(width, originY);
    ctx.stroke();

    // Cliff block if y0 > 0
    if (state.y0 > 0) {
      const cliffH = state.y0 * scale;
      const cliffW = originX;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.7)';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.fillRect(0, originY - cliffH, cliffW, cliffH);
      ctx.strokeRect(0, originY - cliffH, cliffW, cliffH);

      // Height dimension line
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(originX - 15, originY);
      ctx.lineTo(originX - 15, originY - cliffH);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'var(--accent-cyan)';
      ctx.fillText(`y₀=${state.y0}m`, originX - 52, originY - cliffH / 2);
    }

    // 3. Target Bullseye
    if (state.showTarget) {
      const targetSX = toScreenX(state.targetDistance);
      const targetSY = originY;

      ctx.save();
      // Target pole
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(targetSX, targetSY);
      ctx.lineTo(targetSX, targetSY - 35);
      ctx.stroke();

      // Flag / Ring
      ctx.fillStyle = 'rgba(244, 63, 94, 0.85)';
      ctx.beginPath();
      ctx.moveTo(targetSX, targetSY - 35);
      ctx.lineTo(targetSX + 20, targetSY - 27);
      ctx.lineTo(targetSX, targetSY - 19);
      ctx.closePath();
      ctx.fill();

      // Ground target circle
      ctx.fillStyle = state.targetHit ? 'rgba(16, 185, 129, 0.35)' : 'rgba(244, 63, 94, 0.25)';
      ctx.strokeStyle = state.targetHit ? '#10b981' : '#f43f5e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(targetSX, targetSY, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 4. Trajectory Lines
    if (state.showTrails) {
      // Ideal Vacuum Trajectory (Cyan)
      const vacPoints = data.vacuum.trajectory;
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.75)';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 8;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      vacPoints.forEach((p, idx) => {
        const sx = toScreenX(p.x);
        const sy = toScreenY(p.y);
        if (idx === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.stroke();
      ctx.restore();

      // Air Drag Trajectory (Amber, if active)
      if (state.airResistance && data.numericalWithDrag) {
        const dragPoints = data.numericalWithDrag.trajectory;
        ctx.save();
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.9)';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 8;
        ctx.setLineDash([]);
        ctx.beginPath();
        dragPoints.forEach((p, idx) => {
          const sx = toScreenX(p.x);
          const sy = toScreenY(p.y);
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.stroke();
        ctx.restore();
      }

      // Apex Marker
      const apex = data.apex;
      const apexSX = toScreenX(apex.x);
      const apexSY = toScreenY(apex.y);
      ctx.save();
      ctx.setLineDash([2, 4]);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(apexSX, originY);
      ctx.lineTo(apexSX, apexSY);
      ctx.lineTo(originX, apexSY);
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(`Apex: ${apex.y.toFixed(1)}m`, apexSX + 6, apexSY - 6);
      ctx.restore();
    }

    // 5. Cannon Launcher
    const cannonX = originX;
    const cannonY = toScreenY(state.y0);
    const cannonRad = -(state.angle * Math.PI) / 180;
    const barrelLength = 28;

    ctx.save();
    ctx.translate(cannonX, cannonY);
    ctx.rotate(cannonRad);

    // Barrel
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(0, -6, barrelLength, 12, 4);
    ctx.fill();
    ctx.stroke();

    // Muzzle rim
    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(barrelLength - 3, -7, 4, 14);
    ctx.restore();

    // Cannon base / mount
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cannonX, cannonY, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 6. Projectile Ball & Vector Overlay
    const activeTraj = state.airResistance && data.numericalWithDrag
      ? data.numericalWithDrag.trajectory
      : data.trajectory;

    let curPoint = activeTraj[0];
    if (state.isRunning || state.isPaused) {
      // Find point corresponding to state.simTime
      for (let i = 0; i < activeTraj.length; i++) {
        if (activeTraj[i].time >= state.simTime) {
          curPoint = activeTraj[i];
          break;
        }
      }
      if (state.simTime >= data.totalTime) {
        curPoint = activeTraj[activeTraj.length - 1];
      }
    }

    const ballSX = toScreenX(curPoint.x);
    const ballSY = toScreenY(curPoint.y);

    // Projectile Ball Glow
    ctx.save();
    ctx.shadowColor = state.airResistance ? '#f59e0b' : '#00f0ff';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ballSX, ballSY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Velocity Vectors
    if (state.showVectors && (state.isRunning || state.isPaused || state.simTime > 0)) {
      const vecScale = 1.2;
      const vxLen = curPoint.vx * vecScale;
      const vyLen = -curPoint.vy * scale / 15; // screen inverted

      ctx.save();
      // Resultant velocity arrow
      ctx.strokeStyle = '#00f0ff';
      ctx.fillStyle = '#00f0ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ballSX, ballSY);
      ctx.lineTo(ballSX + vxLen, ballSY + vyLen);
      ctx.stroke();

      // Components
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.7)';
      ctx.beginPath();
      ctx.moveTo(ballSX, ballSY);
      ctx.lineTo(ballSX, ballSY + vyLen); // Vy
      ctx.stroke();

      ctx.strokeStyle = 'rgba(16, 185, 129, 0.7)';
      ctx.beginPath();
      ctx.moveTo(ballSX, ballSY);
      ctx.lineTo(ballSX + vxLen, ballSY); // Vx
      ctx.stroke();
      ctx.restore();
    }

    // Muzzle particles
    drawParticles(ctx, toScreenX, toScreenY, scale);

    // Update HUD labels
    hudTime.textContent = `${curPoint.time.toFixed(2)} s`;
    hudSpeed.textContent = `${curPoint.speed.toFixed(1)} m/s`;
    hudAltitude.textContent = `${curPoint.y.toFixed(1)} m`;
    hudDistance.textContent = `${curPoint.x.toFixed(1)} m`;

    // Target Hit check
    if (state.showTarget && Math.abs(curPoint.x - state.targetDistance) < 2.0 && curPoint.y < 2.0) {
      if (!state.targetHit) {
        state.targetHit = true;
        targetHitPill.style.display = 'flex';
      }
    }
  }

  // --- Canvas Rendering: Harmonic Lab ---
  function renderHarmonicLab() {
    const width = canvas.getBoundingClientRect().width;
    const height = canvas.getBoundingClientRect().height;

    ctx.clearRect(0, 0, width, height);

    const data = state.harmonicData;
    if (!data) return;

    const activeTraj = data.trajectory;
    let curPoint = activeTraj[0];
    if (state.isRunning || state.isPaused) {
      for (let i = 0; i < activeTraj.length; i++) {
        if (activeTraj[i].time >= state.simTime) {
          curPoint = activeTraj[i];
          break;
        }
      }
      if (state.simTime >= activeTraj[activeTraj.length - 1].time) {
        curPoint = activeTraj[activeTraj.length - 1];
      }
    }

    if (state.oscillatorType === 'spring') {
      // Draw Mass-Spring System
      const centerX = width * 0.45;
      const trackY = height * 0.5;
      const wallX = centerX - 180;
      const scaleDisp = 70; // pixels per meter
      const massX = centerX + curPoint.displacement * scaleDisp;
      const massSize = 44;

      // Track & Wall
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(wallX - 16, trackY - 60, 16, 120);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.strokeRect(wallX - 16, trackY - 60, 16, 120);

      // Floor
      ctx.beginPath();
      ctx.moveTo(wallX - 20, trackY + massSize / 2);
      ctx.lineTo(width - 40, trackY + massSize / 2);
      ctx.stroke();

      // Spring coil zigzag
      ctx.save();
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(wallX, trackY);
      const coils = 16;
      const springLength = massX - wallX;
      for (let i = 1; i <= coils; i++) {
        const x = wallX + (springLength / coils) * i;
        const yOffset = (i % 2 === 0 ? 1 : -1) * (i === coils ? 0 : 16);
        ctx.lineTo(x, trackY + yOffset);
      }
      ctx.stroke();
      ctx.restore();

      // Mass Block
      ctx.save();
      ctx.fillStyle = 'rgba(168, 85, 247, 0.85)';
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 10;
      ctx.fillRect(massX, trackY - massSize / 2, massSize, massSize);
      ctx.strokeRect(massX, trackY - massSize / 2, massSize, massSize);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.fillText(`${state.oscMass}kg`, massX + 8, trackY + 4);
      ctx.restore();

      // Equilibrium reference
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.beginPath();
      ctx.moveTo(centerX, trackY - 80);
      ctx.lineTo(centerX, trackY + 80);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillText('x = 0', centerX - 14, trackY - 86);

      // HUD
      hudTime.textContent = `${curPoint.time.toFixed(2)} s`;
      hudSpeed.textContent = `${curPoint.velocity.toFixed(2)} m/s`;
      hudAltitude.textContent = `x=${curPoint.displacement.toFixed(2)} m`;
      hudDistance.textContent = `a=${curPoint.acceleration.toFixed(2)} m/s²`;

    } else {
      // Draw Simple Pendulum
      const pivotX = width * 0.45;
      const pivotY = 70;
      const rodLengthPx = state.pendulumL * 110;
      const angleRad = curPoint.angleRad;
      const bobX = pivotX + Math.sin(angleRad) * rodLengthPx;
      const bobY = pivotY + Math.cos(angleRad) * rodLengthPx;

      // Pivot
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(pivotX, pivotY, 8, 0, Math.PI * 2);
      ctx.fill();

      // String / Rod
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(bobX, bobY);
      ctx.stroke();

      // Angle arc
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.arc(pivotX, pivotY, 40, Math.PI / 2, Math.PI / 2 + angleRad, angleRad < 0);
      ctx.stroke();
      ctx.setLineDash([]);

      // Pendulum Bob
      ctx.save();
      ctx.fillStyle = '#00f0ff';
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(bobX, bobY, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // HUD
      hudTime.textContent = `${curPoint.time.toFixed(2)} s`;
      hudSpeed.textContent = `${curPoint.speed.toFixed(2)} m/s`;
      hudAltitude.textContent = `θ=${curPoint.angleDeg.toFixed(1)}°`;
      hudDistance.textContent = `ω=${curPoint.angularVelocity.toFixed(2)} rad/s`;
    }
  }

  // --- Real-time Kinematics & Energy Chart Renderers ---
  function renderCharts() {
    const wAlt = chartAltCanvas.getBoundingClientRect().width;
    const hAlt = chartAltCanvas.getBoundingClientRect().height;
    const wE = chartEnergyCanvas.getBoundingClientRect().width;
    const hE = chartEnergyCanvas.getBoundingClientRect().height;

    ctxAlt.clearRect(0, 0, wAlt, hAlt);
    ctxEnergy.clearRect(0, 0, wE, hE);

    if (state.activeLab === 'projectile' && state.projectileData) {
      const traj = state.projectileData.trajectory;
      const totalT = state.projectileData.totalTime || 1;
      const maxH = state.projectileData.maxHeight || 1;

      // Plot Altitude vs Time (Cyan)
      ctxAlt.strokeStyle = '#00f0ff';
      ctxAlt.lineWidth = 2;
      ctxAlt.beginPath();
      traj.forEach((pt, i) => {
        const cx = (pt.time / totalT) * (wAlt - 30) + 15;
        const cy = hAlt - 15 - (pt.y / (maxH * 1.15)) * (hAlt - 30);
        if (i === 0) ctxAlt.moveTo(cx, cy);
        else ctxAlt.lineTo(cx, cy);
      });
      ctxAlt.stroke();

      // Plot Energy curves: Kinetic (Cyan), Potential (Amber)
      let maxEnergy = 1;
      traj.forEach((pt) => {
        if (pt.totalEnergy > maxEnergy) maxEnergy = pt.totalEnergy;
      });

      // KE
      ctxEnergy.strokeStyle = '#00f0ff';
      ctxEnergy.lineWidth = 1.5;
      ctxEnergy.beginPath();
      traj.forEach((pt, i) => {
        const cx = (pt.time / totalT) * (wE - 30) + 15;
        const cy = hE - 15 - (pt.kineticEnergy / (maxEnergy * 1.1)) * (hE - 30);
        if (i === 0) ctxEnergy.moveTo(cx, cy);
        else ctxEnergy.lineTo(cx, cy);
      });
      ctxEnergy.stroke();

      // PE
      ctxEnergy.strokeStyle = '#f59e0b';
      ctxEnergy.beginPath();
      traj.forEach((pt, i) => {
        const cx = (pt.time / totalT) * (wE - 30) + 15;
        const cy = hE - 15 - (pt.potentialEnergy / (maxEnergy * 1.1)) * (hE - 30);
        if (i === 0) ctxEnergy.moveTo(cx, cy);
        else ctxEnergy.lineTo(cx, cy);
      });
      ctxEnergy.stroke();

    } else if (state.activeLab === 'harmonic' && state.harmonicData) {
      const traj = state.harmonicData.trajectory;
      const totalT = traj[traj.length - 1].time || 10;

      // Displacement vs Time
      ctxAlt.strokeStyle = '#a855f7';
      ctxAlt.lineWidth = 2;
      ctxAlt.beginPath();
      const midY = hAlt / 2;
      traj.forEach((pt, i) => {
        const cx = (pt.time / totalT) * (wAlt - 30) + 15;
        const cy = midY - (pt.displacement || pt.angleRad || 0) * 20;
        if (i === 0) ctxAlt.moveTo(cx, cy);
        else ctxAlt.lineTo(cx, cy);
      });
      ctxAlt.stroke();
    }
  }

  // --- Main Animation Loop ---
  let lastTimestamp = 0;
  function animationLoop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
    lastTimestamp = timestamp;

    if (state.isRunning && !state.isPaused) {
      state.simTime += dt * state.timeScale;

      const maxDuration = state.activeLab === 'projectile'
        ? (state.projectileData ? state.projectileData.totalTime : 5)
        : (state.harmonicData ? state.harmonicData.trajectory[state.harmonicData.trajectory.length - 1].time : 20);

      if (state.simTime >= maxDuration) {
        state.simTime = maxDuration;
        state.isRunning = false;
        launchBtnText.textContent = 'Fire';
      }
    }

    updateParticles(dt);
    render();
    requestAnimationFrame(animationLoop);
  }

  function render() {
    if (state.activeLab === 'projectile') {
      renderProjectileLab();
    } else {
      renderHarmonicLab();
    }
    renderCharts();
  }

  // --- Event Listeners & Interactions ---
  function setupEvents() {
    // Tab switching
    tabProjectile.addEventListener('click', () => {
      state.activeLab = 'projectile';
      tabProjectile.classList.add('active');
      tabHarmonic.classList.remove('active');
      projectileControls.style.display = 'flex';
      harmonicControls.style.display = 'none';
      computeProjectile();
      resetSimulation();
    });

    tabHarmonic.addEventListener('click', () => {
      state.activeLab = 'harmonic';
      tabHarmonic.classList.add('active');
      tabProjectile.classList.remove('active');
      projectileControls.style.display = 'none';
      harmonicControls.style.display = 'flex';
      computeHarmonic();
      resetSimulation();
    });

    // Oscillator Sub-mode
    btnOscSpring.addEventListener('click', () => {
      state.oscillatorType = 'spring';
      btnOscSpring.classList.add('active');
      btnOscPendulum.classList.remove('active');
      springParams.style.display = 'flex';
      pendulumParams.style.display = 'none';
      computeHarmonic();
      resetSimulation();
    });

    btnOscPendulum.addEventListener('click', () => {
      state.oscillatorType = 'pendulum';
      btnOscPendulum.classList.add('active');
      btnOscSpring.classList.remove('active');
      pendulumParams.style.display = 'flex';
      springParams.style.display = 'none';
      computeHarmonic();
      resetSimulation();
    });

    // Launch button
    btnLaunch.addEventListener('click', () => {
      if (state.isRunning && !state.isPaused) {
        // restart
        resetSimulation();
      }
      state.isRunning = true;
      state.isPaused = false;
      state.simTime = 0;
      state.targetHit = false;
      targetHitPill.style.display = 'none';
      launchBtnText.textContent = 'Re-fire';

      if (state.activeLab === 'projectile') {
        spawnMuzzleParticles(0, state.y0, state.angle);
      }
    });

    // Pause button
    btnPause.addEventListener('click', () => {
      if (!state.isRunning) return;
      state.isPaused = !state.isPaused;
      btnPause.innerHTML = state.isPaused ? '<span>▶</span> Resume' : '<span>⏸</span> Pause';
    });

    // Reset button
    btnReset.addEventListener('click', resetSimulation);

    // Speed chips
    [speed1x, speedHalf, speedSlow].forEach((btn) => {
      btn.addEventListener('click', () => {
        [speed1x, speedHalf, speedSlow].forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        if (btn === speed1x) state.timeScale = 1.0;
        if (btn === speedHalf) state.timeScale = 0.5;
        if (btn === speedSlow) state.timeScale = 0.25;
      });
    });

    // Toggles
    toggleVectors.addEventListener('click', () => {
      chkVectors.checked = !chkVectors.checked;
      toggleVectors.classList.toggle('active', chkVectors.checked);
      state.showVectors = chkVectors.checked;
    });

    toggleTrails.addEventListener('click', () => {
      chkTrails.checked = !chkTrails.checked;
      toggleTrails.classList.toggle('active', chkTrails.checked);
      state.showTrails = chkTrails.checked;
    });

    toggleTarget.addEventListener('click', () => {
      chkTarget.checked = !chkTarget.checked;
      toggleTarget.classList.toggle('active', chkTarget.checked);
      state.showTarget = chkTarget.checked;
    });

    // Projectile Sliders
    sliderVelocity.addEventListener('input', (e) => {
      state.v0 = parseFloat(e.target.value);
      valVelocity.textContent = `${state.v0} m/s`;
      computeProjectile();
    });

    sliderAngle.addEventListener('input', (e) => {
      setAngle(parseFloat(e.target.value));
    });

    document.querySelectorAll('.quick-chips .chip-btn[data-angle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const deg = parseFloat(btn.dataset.angle);
        setAngle(deg);
      });
    });

    function setAngle(deg) {
      state.angle = deg;
      sliderAngle.value = deg;
      valAngle.textContent = `${deg}°`;
      document.querySelectorAll('.quick-chips .chip-btn[data-angle]').forEach((b) => {
        b.classList.toggle('active', parseFloat(b.dataset.angle) === deg);
      });
      computeProjectile();
    }

    sliderElevation.addEventListener('input', (e) => {
      state.y0 = parseFloat(e.target.value);
      valElevation.textContent = `${state.y0} m`;
      computeProjectile();
    });

    sliderGravity.addEventListener('input', (e) => {
      state.gravity = parseFloat(e.target.value);
      valGravity.textContent = `${state.gravity.toFixed(2)} m/s²`;
      document.querySelectorAll('.celestial-btn').forEach((b) => b.classList.remove('active'));
      computeProjectile();
    });

    // Celestial Presets
    document.querySelectorAll('.celestial-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.celestial-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const g = parseFloat(btn.dataset.gravity);
        state.gravity = g;
        sliderGravity.value = g;
        valGravity.textContent = `${g} m/s²`;
        computeProjectile();
      });
    });

    // Drag Toggle
    toggleDrag.addEventListener('click', () => {
      chkDrag.checked = !chkDrag.checked;
      state.airResistance = chkDrag.checked;
      toggleDrag.classList.toggle('active', state.airResistance);
      dragStatusText.textContent = state.airResistance ? 'Enabled' : 'Disabled';
      dragParamsGroup.style.display = state.airResistance ? 'flex' : 'none';
      legendDragItem.style.display = state.airResistance ? 'flex' : 'none';
      computeProjectile();
    });

    sliderMass.addEventListener('input', (e) => {
      state.mass = parseFloat(e.target.value);
      valMass.textContent = `${state.mass} kg`;
      computeProjectile();
    });

    sliderCd.addEventListener('input', (e) => {
      state.dragCd = parseFloat(e.target.value);
      valCd.textContent = `${state.dragCd}`;
      computeProjectile();
    });

    sliderRho.addEventListener('input', (e) => {
      state.airRho = parseFloat(e.target.value);
      valRho.textContent = `${state.airRho} kg/m³`;
      computeProjectile();
    });

    sliderTargetDist.addEventListener('input', (e) => {
      state.targetDistance = parseFloat(e.target.value);
      valTargetDist.textContent = `${state.targetDistance} m`;
      state.targetHit = false;
      targetHitPill.style.display = 'none';
    });

    // Harmonic Sliders
    sliderSpringK.addEventListener('input', (e) => {
      state.springK = parseFloat(e.target.value);
      valSpringK.textContent = `${state.springK} N/m`;
      computeHarmonic();
    });

    sliderOscMass.addEventListener('input', (e) => {
      state.oscMass = parseFloat(e.target.value);
      valOscMass.textContent = `${state.oscMass} kg`;
      computeHarmonic();
    });

    sliderDamping.addEventListener('input', (e) => {
      state.damping = parseFloat(e.target.value);
      valDamping.textContent = `${state.damping.toFixed(2)} N·s/m`;
      computeHarmonic();
    });

    sliderDisp.addEventListener('input', (e) => {
      state.initialDisp = parseFloat(e.target.value);
      valDisp.textContent = `${state.initialDisp} m`;
      computeHarmonic();
    });

    sliderPendL.addEventListener('input', (e) => {
      state.pendulumL = parseFloat(e.target.value);
      valPendL.textContent = `${state.pendulumL} m`;
      computeHarmonic();
    });

    sliderPendAngle.addEventListener('input', (e) => {
      state.pendulumAngle = parseFloat(e.target.value);
      valPendAngle.textContent = `${state.pendulumAngle}°`;
      computeHarmonic();
    });

    sliderPendDamp.addEventListener('input', (e) => {
      state.pendulumDamp = parseFloat(e.target.value);
      valPendDamp.textContent = `${state.pendulumDamp.toFixed(2)}`;
      computeHarmonic();
    });
  }

  function resetSimulation() {
    state.isRunning = false;
    state.isPaused = false;
    state.simTime = 0;
    state.targetHit = false;
    state.particles = [];
    launchBtnText.textContent = 'Fire';
    btnPause.innerHTML = '<span>⏸</span> Pause';
    targetHitPill.style.display = 'none';
    render();
  }

  // --- Initialization ---
  function init() {
    resizeCanvases();
    computeProjectile();
    computeHarmonic();
    setupEvents();
    requestAnimationFrame(animationLoop);
  }

  window.addEventListener('DOMContentLoaded', init);
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    init();
  }
})();
