# Projectile Motion Kinematics & Aerodynamic Drag

This document covers the mathematical and physical foundations of the projectile motion simulation engine in `physics-engine/projectile/projectilesim.js`.

---

## 1. Classical Vacuum Kinematics

In an idealized vacuum, the only force acting on the projectile is uniform gravitational acceleration:

$$\vec{a} = \begin{bmatrix} a_x \\ a_y \end{bmatrix} = \begin{bmatrix} 0 \\ -g \end{bmatrix}$$

Given an initial velocity $v_0$, launch angle $\theta$, and launch platform height $y_0$:

$$v_{0x} = v_0 \cos\theta$$
$$v_{0y} = v_0 \sin\theta$$

### Position and Velocity over Time

$$x(t) = v_{0x} t$$
$$y(t) = y_0 + v_{0y} t - \frac{1}{2} g t^2$$

$$v_x(t) = v_{0x}$$
$$v_y(t) = v_{0y} - g t$$

### Total Time of Flight ($t_{\text{total}}$)

Setting $y(t) = 0$ yields the quadratic equation $\frac{1}{2}gt^2 - v_{0y}t - y_0 = 0$. Solving for $t > 0$:

$$t_{\text{total}} = \frac{v_{0y} + \sqrt{v_{0y}^2 + 2 g y_0}}{g}$$

When launch height $y_0 = 0$:

$$t_{\text{total}} = \frac{2 v_0 \sin\theta}{g}$$

### Horizontal Range ($R$)

$$R = x(t_{\text{total}}) = v_{0x} t_{\text{total}} = \frac{v_0 \cos\theta \left(v_0 \sin\theta + \sqrt{v_0^2 \sin^2\theta + 2 g y_0}\right)}{g}$$

For $y_0 = 0$, this simplifies to the well-known formula:

$$R = \frac{v_0^2 \sin(2\theta)}{g}$$

### Maximum Height ($y_{\max}$)

Setting $v_y(t) = 0 \implies t_{\text{apex}} = \frac{v_{0y}}{g}$:

$$y_{\max} = y_0 + \frac{v_{0y}^2}{2g} = y_0 + \frac{v_0^2 \sin^2\theta}{2g}$$

---

## 2. Aerodynamic Drag (Quadratic Resistance)

In a real fluid medium (e.g. Earth's atmosphere), the projectile experiences aerodynamic drag opposing its instantaneous velocity vector:

$$\vec{F}_d = -\frac{1}{2} \rho C_d A \|\vec{v}\| \vec{v}$$

Where:
- $\rho$: Fluid density ($\text{kg/m}^3$), $\sim 1.225 \text{ kg/m}^3$ at standard sea level.
- $C_d$: Drag coefficient (dimensionless), $\sim 0.47$ for a smooth sphere.
- $A$: Cross-sectional area ($\text{m}^2$).
- $m$: Projectile mass ($\text{kg}$).

### Equations of Motion with Drag

$$\frac{dv_x}{dt} = -\frac{F_d}{m} \frac{v_x}{v} = -\frac{\rho C_d A}{2m} v v_x$$

$$\frac{dv_y}{dt} = -g - \frac{F_d}{m} \frac{v_y}{v} = -g -\frac{\rho C_d A}{2m} v v_y$$

where $v = \sqrt{v_x^2 + v_y^2}$.

---

## 3. Numerical Integration: Runge-Kutta 4th Order (RK4)

Because the system of differential equations with quadratic drag is nonlinear and lacks a closed-form elementary solution, the engine utilizes the 4th-Order Runge-Kutta method:

Given $\frac{d\vec{u}}{dt} = \vec{f}(t, \vec{u})$ with state vector $\vec{u} = [x, y, v_x, v_y]^T$:

$$\vec{k}_1 = \vec{f}(t_n, \vec{u}_n)$$
$$\vec{k}_2 = \vec{f}\left(t_n + \frac{\Delta t}{2}, \vec{u}_n + \frac{\Delta t}{2} \vec{k}_1\right)$$
$$\vec{k}_3 = \vec{f}\left(t_n + \frac{\Delta t}{2}, \vec{u}_n + \frac{\Delta t}{2} \vec{k}_2\right)$$
$$\vec{k}_4 = \vec{f}(t_n + \Delta t, \vec{u}_n + \Delta t \vec{k}_3)$$

$$\vec{u}_{n+1} = \vec{u}_n + \frac{\Delta t}{6} (\vec{k}_1 + 2\vec{k}_2 + 2\vec{k}_3 + \vec{k}_4)$$

This achieves local truncation error of order $O(\Delta t^5)$ and global error of $O(\Delta t^4)$, guaranteeing high fidelity and physical stability.
