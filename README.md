# Lab of Physics ⚛️

> An interactive physics simulation laboratory and numerical computational engine built to explore classical mechanics, kinematics, and dynamics through mathematics, code, and high-fidelity visualization.

[![Tests](https://img.shields.io/badge/tests-22%20passed-10b981.svg)](#automated-testing)
[![Engine](https://img.shields.io/badge/engine-RK4%20%2B%20Velocity%20Verlet-00f0ff.svg)](#physics-engine)
[![UI](https://img.shields.io/badge/ui-Glassmorphic%20Canvas-a855f7.svg)](#interactive-laboratory-studio)

---

## 🌟 Key Features

### 1. High-Precision Physics Engines
- **Projectile Motion with Aerodynamic Drag:**
  - Analytical vacuum kinematics (exact closed-form solutions for range, apex, flight time, and impact angle).
  - Elevated launch platforms ($y_0 > 0$) with quadratic equation roots.
  - Aerodynamic drag ($F_d = \frac{1}{2} \rho C_d A v^2$) solved via **4th-Order Runge-Kutta (RK4)** numerical integration.
  - Continuous mechanical energy tracking ($E_k$, $E_p$, $E_{\text{total}}$).
- **Harmonic Oscillators & Pendulums:**
  - Simple, damped, and driven mass-spring systems integrated via **Velocity Verlet**.
  - Damping regime classification: *Undamped*, *Underdamped*, *Critically Damped*, and *Overdamped*.
  - Large-angle nonlinear simple pendulum ($\tau = -mgL\sin\theta$) integrated via RK4.

### 2. Interactive Laboratory Studio (`client/`)
- **Real-Time Canvas Simulation:**
  - Dynamic cannon launcher with angle protractor and platform elevation cliff.
  - Particle muzzle spark bursts and glowing projectile trails.
  - Live side-by-side comparison: **Ideal Vacuum (Cyan)** vs **Air Drag (Amber)**.
  - Real-time velocity vector arrows ($v_x$, $v_y$, $\vec{v}$).
  - Target ring with hit detection distance calculation.
- **Environment & Celestial Presets:**
  - Gravity presets: 🌍 Earth ($9.81\text{ m/s}^2$), 🌑 Moon ($1.62\text{ m/s}^2$), 🔴 Mars ($3.72\text{ m/s}^2$), ⚡ Jupiter ($24.79\text{ m/s}^2$), or custom values.
- **Live Telemetry & Graphing:**
  - Real-time altitude curve $y(t)$ and mechanical energy distribution ($E_k$ vs $E_p$).
  - Monospace HUD readout for speed, altitude, distance, flight time, and apex altitude.

---

## 📁 Repository Structure

```
lab-of-physics/
├── client/                     # Interactive web visualization studio
│   ├── index.html              # Simulation studio UI layout
│   ├── styles.css              # Glassmorphic dark theme design system
│   └── app.js                  # Canvas renderer, state engine & graph plots
├── docs/                       # Theoretical and mathematical foundations
│   ├── projectile_motion.md    # Kinematics, elevated launch, drag & RK4 derivations
│   └── harmonic_oscillator.md  # Oscillator equations, damping regimes & pendulum theory
├── physics-engine/             # Computational physics modules
│   ├── projectile/
│   │   └── projectilesim.js    # Vacuum analytical & RK4 drag simulation engine
│   ├── harmonic/
│   │   └── harmonicSim.js      # Mass-spring & pendulum simulation engine
│   └── test.js                 # Automated engine test suite (22 tests)
├── index.html                  # Root redirect entry point
├── README.md                   # Documentation & overview
└── .gitignore                  # Repository hygiene rules
```

---

## 🚀 Getting Started

### 1. Launch Interactive Studio in Browser
Simply open [`client/index.html`](file:///c:/Users/ankit/Downloads/MY%20PROJECTS/lab-of-physics/client/index.html) or [`index.html`](file:///c:/Users/ankit/Downloads/MY%20PROJECTS/lab-of-physics/index.html) directly in any modern web browser, or serve locally:

```bash
# Using python
python -m http.server 8000

# Or using npx
npx serve .
```
Navigate to `http://localhost:8000/`.

---

## 🧪 Automated Testing

The physics engine includes a built-in automated test suite verifying kinematic formulas, elevated launches, RK4 air drag convergence, harmonic frequencies, and energy conservation.

Run the test suite with Node.js:

```bash
node physics-engine/test.js
```

**Verification Results:**
```
==========================================
 🧪 LAB OF PHYSICS - ENGINE VERIFICATION
==========================================
[1] Projectile Motion: Analytical Vacuum Solution ... ✓ PASS (4/4)
[2] Projectile Motion: Elevated Launch Platform   ... ✓ PASS (4/4)
[3] Projectile Motion: Aerodynamic Drag Effect    ... ✓ PASS (3/3)
[4] Input Validation & Edge Cases                ... ✓ PASS (4/4)
[5] Harmonic Oscillator: Mass-Spring System      ... ✓ PASS (5/5)
[6] Classical Mechanics: Simple Pendulum          ... ✓ PASS (2/2)
==========================================
 SUMMARY: 22 Passed, 0 Failed
==========================================
```

---

## 📖 Theoretical Documentation

For detailed mathematical derivations and physics formulations:
- [Kinematics & Aerodynamic Drag Equations](docs/projectile_motion.md)
- [Harmonic Oscillators & Large-Angle Pendulum Dynamics](docs/harmonic_oscillator.md)