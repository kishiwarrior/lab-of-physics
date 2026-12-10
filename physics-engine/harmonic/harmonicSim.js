/**
 * Lab of Physics - Harmonic Oscillator Simulation Engine
 * 
 * Supports:
 * - Simple & Damped Mass-Spring Oscillators (including external sinusoidal driving force)
 * - Simple & Large-Angle Pendulum (nonlinear restoring force tau = -m*g*L*sin(theta))
 * - Phase Space Analysis (position vs velocity)
 * - Energy Tracking (Kinetic, Potential, and Damping Dissipation)
 */

function simulateMassSpring({
    mass = 1.0,          // kg
    springConstant = 20, // N/m (k)
    dampingCoeff = 0.5,  // N*s/m (c)
    initialDisplacement = 1.0, // m (x0)
    initialVelocity = 0.0,     // m/s (v0)
    drivingForce = 0.0,  // N (F0)
    drivingFreq = 0.0,   // rad/s (omega_d)
    timeStep = 0.01,     // s
    totalTime = 10.0     // s
} = {}) {
    if (mass <= 0) throw new Error("Mass must be greater than 0.");
    if (springConstant <= 0) throw new Error("Spring constant k must be greater than 0.");
    if (dampingCoeff < 0) throw new Error("Damping coefficient cannot be negative.");
    if (timeStep <= 0) throw new Error("Time step must be greater than 0.");
    if (totalTime <= 0) throw new Error("Total time must be greater than 0.");

    // Derived physical parameters
    const omega0 = Math.sqrt(springConstant / mass); // Natural angular frequency (rad/s)
    const naturalFreqHz = omega0 / (2 * Math.PI);    // Hz
    const period = (2 * Math.PI) / omega0;           // Seconds
    const criticalDamping = 2 * Math.sqrt(mass * springConstant);
    const dampingRatio = dampingCoeff / criticalDamping; // zeta

    let regime = "undamped";
    if (dampingCoeff > 0) {
        if (Math.abs(dampingRatio - 1.0) < 1e-4) regime = "critically_damped";
        else if (dampingRatio < 1.0) regime = "underdamped";
        else regime = "overdamped";
    }

    const qFactor = dampingCoeff > 0 ? (Math.sqrt(mass * springConstant) / dampingCoeff) : Infinity;

    // Equations of motion:
    // a = (F_ext - c*v - k*x) / m
    const trajectory = [];
    let t = 0;
    let x = initialDisplacement;
    let v = initialVelocity;

    // Numerical integration via Velocity Verlet (Symplectic, accurate energy preservation)
    let a = (drivingForce * Math.cos(drivingFreq * t) - dampingCoeff * v - springConstant * x) / mass;

    while (t <= totalTime + 1e-9) {
        const ke = 0.5 * mass * v * v;
        const pe = 0.5 * springConstant * x * x;
        const te = ke + pe;

        trajectory.push({
            time: Number(t.toFixed(4)),
            displacement: Number(x.toFixed(4)),
            velocity: Number(v.toFixed(4)),
            acceleration: Number(a.toFixed(4)),
            kineticEnergy: Number(ke.toFixed(4)),
            potentialEnergy: Number(pe.toFixed(4)),
            totalEnergy: Number(te.toFixed(4))
        });

        // Verlet integration step
        const halfV = v + 0.5 * a * timeStep;
        x = x + halfV * timeStep;
        t += timeStep;

        const nextFext = drivingForce * Math.cos(drivingFreq * t);
        // implicit velocity solver for damping: halfV_next = halfV + 0.5*dt*(F - c*v_next - k*x_next)/m
        // => v_next * (1 + 0.5*dt*c/m) = halfV + 0.5*dt*(F - k*x)/m
        const nextA_nodamp = (nextFext - springConstant * x) / mass;
        const vNext = (halfV + 0.5 * timeStep * nextA_nodamp) / (1 + (0.5 * timeStep * dampingCoeff) / mass);
        a = (nextFext - dampingCoeff * vNext - springConstant * x) / mass;
        v = vNext;
    }

    return {
        systemType: "mass_spring",
        omega0: Number(omega0.toFixed(4)),
        naturalFreqHz: Number(naturalFreqHz.toFixed(4)),
        period: Number(period.toFixed(4)),
        dampingRatio: Number(dampingRatio.toFixed(4)),
        regime,
        qFactor: isFinite(qFactor) ? Number(qFactor.toFixed(3)) : "Infinity",
        trajectory
    };
}

function simulatePendulum({
    length = 1.0,        // meters (L)
    mass = 1.0,          // kg
    gravity = 9.81,      // m/s^2
    dampingCoeff = 0.1,  // N*s/m (rotational damping)
    initialAngleDeg = 30,// degrees (theta_0)
    initialOmega = 0.0,  // rad/s (omega_0)
    timeStep = 0.01,     // s
    totalTime = 10.0     // s
} = {}) {
    if (length <= 0) throw new Error("Pendulum length must be greater than 0.");
    if (mass <= 0) throw new Error("Mass must be greater than 0.");
    if (gravity <= 0) throw new Error("Gravity must be greater than 0.");

    const initialAngleRad = (initialAngleDeg * Math.PI) / 180;
    const omega0 = Math.sqrt(gravity / length); // Small angle natural frequency
    const smallAnglePeriod = (2 * Math.PI) / omega0;

    // Non-linear equation of motion:
    // d^2(theta)/dt^2 = - (g/L)*sin(theta) - (dampingCoeff/m)*omega
    const trajectory = [];
    let t = 0;
    let theta = initialAngleRad;
    let omega = initialOmega;

    // RK4 integration for nonlinear pendulum
    const derivatives = (th, om) => {
        return {
            dTheta: om,
            dOmega: -(gravity / length) * Math.sin(th) - (dampingCoeff / mass) * om
        };
    };

    while (t <= totalTime + 1e-9) {
        // Cartesian coordinates (pivot at 0, 0)
        const bobX = length * Math.sin(theta);
        const bobY = -length * Math.cos(theta); // hanging down

        // Energy:
        // Height above lowest point: h = L * (1 - cos(theta))
        const speed = length * Math.abs(omega);
        const ke = 0.5 * mass * speed * speed;
        const pe = mass * gravity * length * (1 - Math.cos(theta));
        const te = ke + pe;

        trajectory.push({
            time: Number(t.toFixed(4)),
            angleRad: Number(theta.toFixed(4)),
            angleDeg: Number(((theta * 180) / Math.PI).toFixed(2)),
            angularVelocity: Number(omega.toFixed(4)),
            x: Number(bobX.toFixed(4)),
            y: Number(bobY.toFixed(4)),
            speed: Number(speed.toFixed(4)),
            kineticEnergy: Number(ke.toFixed(4)),
            potentialEnergy: Number(pe.toFixed(4)),
            totalEnergy: Number(te.toFixed(4))
        });

        // RK4 step
        const k1 = derivatives(theta, omega);
        const k2 = derivatives(
            theta + 0.5 * timeStep * k1.dTheta,
            omega + 0.5 * timeStep * k1.dOmega
        );
        const k3 = derivatives(
            theta + 0.5 * timeStep * k2.dTheta,
            omega + 0.5 * timeStep * k2.dOmega
        );
        const k4 = derivatives(
            theta + timeStep * k3.dTheta,
            omega + timeStep * k3.dOmega
        );

        theta += (timeStep / 6) * (k1.dTheta + 2 * k2.dTheta + 2 * k3.dTheta + k4.dTheta);
        omega += (timeStep / 6) * (k1.dOmega + 2 * k2.dOmega + 2 * k3.dOmega + k4.dOmega);
        t += timeStep;
    }

    return {
        systemType: "simple_pendulum",
        length,
        mass,
        omega0: Number(omega0.toFixed(4)),
        smallAnglePeriod: Number(smallAnglePeriod.toFixed(4)),
        trajectory
    };
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { simulateMassSpring, simulatePendulum };
}
if (typeof window !== "undefined") {
    window.simulateMassSpring = simulateMassSpring;
    window.simulatePendulum = simulatePendulum;
}
