# Harmonic Oscillators & Nonlinear Pendulums

This document details the analytical models and numerical integration algorithms implemented in `physics-engine/harmonic/harmonicSim.js`.

---

## 1. Damped Mass-Spring System

A mass $m$ attached to a spring with spring constant $k$ and viscous damping coefficient $c$ obeys Newton's second law:

$$m \frac{d^2x}{dt^2} + c \frac{dx}{dt} + k x = F_{\text{ext}}(t)$$

Dividing by mass:

$$\ddot{x} + 2\zeta\omega_0 \dot{x} + \omega_0^2 x = \frac{F_{\text{ext}}(t)}{m}$$

Where:
- Natural angular frequency: $\omega_0 = \sqrt{\frac{k}{m}}$
- Natural frequency in Hertz: $f_0 = \frac{\omega_0}{2\pi}$
- Critical damping coefficient: $c_c = 2\sqrt{mk}$
- Damping ratio: $\zeta = \frac{c}{c_c} = \frac{c}{2\sqrt{mk}}$
- Quality factor: $Q = \frac{1}{2\zeta}$

### Damping Regimes

1. **Undamped ($\zeta = 0$):**
   Pure sinusoidal oscillation with constant mechanical energy:
   $$x(t) = A \cos(\omega_0 t + \phi)$$

2. **Underdamped ($0 < \zeta < 1$):**
   Oscillatory motion with exponentially decaying amplitude:
   $$x(t) = A e^{-\zeta\omega_0 t} \cos(\omega_d t + \phi)$$
   where $\omega_d = \omega_0 \sqrt{1 - \zeta^2}$ is the damped angular frequency.

3. **Critically Damped ($\zeta = 1$):**
   Fastest return to equilibrium without oscillating:
   $$x(t) = (C_1 + C_2 t) e^{-\omega_0 t}$$

4. **Overdamped ($\zeta > 1$):**
   Sluggish exponential decay back to equilibrium without oscillating.

---

## 2. Nonlinear Simple Pendulum

For a point mass $m$ suspended by a massless rigid rod of length $L$ in a gravitational field $g$:

$$\tau = -m g L \sin\theta$$

Applying rotational dynamics $I \ddot{\theta} = \tau$ with moment of inertia $I = m L^2$:

$$\ddot{\theta} + \frac{c_{\theta}}{m}\dot{\theta} + \frac{g}{L} \sin\theta = 0$$

### Small-Angle Approximation

When $\theta \ll 1$ radian ($\sin\theta \approx \theta$):
$$\ddot{\theta} + \frac{g}{L}\theta = 0 \implies \omega_0 \approx \sqrt{\frac{g}{L}}, \quad T_0 \approx 2\pi\sqrt{\frac{L}{g}}$$

For large amplitudes ($\theta_0 > 20^\circ$), the linear approximation breaks down, and the period increases according to the elliptic integral of the first kind:
$$T = 4\sqrt{\frac{L}{g}} K\left(\sin^2\frac{\theta_0}{2}\right) \approx T_0 \left(1 + \frac{1}{16}\theta_0^2 + \frac{11}{3072}\theta_0^4 + \cdots\right)$$

The engine integrates the exact nonlinear equation using RK4 to capture the true large-angle period shift.
