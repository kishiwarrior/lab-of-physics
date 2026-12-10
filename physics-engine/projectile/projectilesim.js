/**
 * Lab of Physics - Projectile Motion Simulation Engine
 * 
 * Computes both analytical (vacuum) and numerical (with aerodynamic drag)
 * trajectories, kinematic properties, and mechanical energy states.
 */

function simulateProjectile(
    initialVelocity,
    launchAngle,
    gravity = 9.81,
    timeStep = 0.01,
    options = {}
) {
    // Validate inputs
    if (!Number.isFinite(initialVelocity) || initialVelocity <= 0) {
        throw new Error("Initial velocity must be greater than 0.");
    }
    if (!Number.isFinite(launchAngle) || launchAngle < 0 || launchAngle > 90) {
        throw new Error("Launch angle must be between 0 and 90 degrees.");
    }
    if (!Number.isFinite(gravity) || gravity <= 0) {
        throw new Error("Gravity must be greater than 0.");
    }
    if (!Number.isFinite(timeStep) || timeStep <= 0) {
        throw new Error("Time step must be greater than 0.");
    }

    const initialHeight = Math.max(0, options.initialHeight || 0);
    const mass = Math.max(0.001, options.mass || 1.0); // kg
    const airResistance = Boolean(options.airResistance);
    const dragCoefficient = options.dragCoefficient !== undefined ? options.dragCoefficient : 0.47; // Sphere Cd ~0.47
    const crossSectionalArea = options.crossSectionalArea !== undefined ? options.crossSectionalArea : 0.01; // m^2
    const airDensity = options.airDensity !== undefined ? options.airDensity : 1.225; // kg/m^3 (Earth sea level)

    // Convert degrees to radians
    const radians = (launchAngle * Math.PI) / 180;
    const v0x = initialVelocity * Math.cos(radians);
    const v0y = initialVelocity * Math.sin(radians);

    // ==========================================
    // 1. Analytical Solution (Ideal Vacuum)
    // ==========================================
    // Quadratic equation for ground impact: y(t) = y0 + v0y*t - 0.5*g*t^2 = 0
    // 0.5*g*t^2 - v0y*t - y0 = 0
    const discriminant = v0y * v0y + 2 * gravity * initialHeight;
    const analyticalTotalTime = (v0y + Math.sqrt(discriminant)) / gravity;
    const analyticalRange = v0x * analyticalTotalTime;
    const timeToApex = v0y / gravity;
    const analyticalMaxHeight = initialHeight + (v0y * v0y) / (2 * gravity);
    const analyticalApexX = v0x * timeToApex;
    const analyticalImpactVy = -Math.sqrt(discriminant);
    const analyticalImpactSpeed = Math.sqrt(v0x * v0x + analyticalImpactVy * analyticalImpactVy);
    const analyticalImpactAngleDeg = (Math.atan2(Math.abs(analyticalImpactVy), v0x) * 180) / Math.PI;

    // Helper: calculate energies
    const calcEnergy = (vx, vy, y) => {
        const speedSq = vx * vx + vy * vy;
        const ke = 0.5 * mass * speedSq;
        const pe = mass * gravity * Math.max(0, y);
        return { kineticEnergy: ke, potentialEnergy: pe, totalEnergy: ke + pe };
    };

    // Build analytical trajectory
    const vacuumTrajectory = [];
    let t = 0;
    while (t <= analyticalTotalTime + 1e-9) {
        const curT = Math.min(t, analyticalTotalTime);
        const x = v0x * curT;
        const y = Math.max(0, initialHeight + v0y * curT - 0.5 * gravity * curT * curT);
        const vx = v0x;
        const vy = v0y - gravity * curT;
        const energies = calcEnergy(vx, vy, y);

        vacuumTrajectory.push({
            time: Number(curT.toFixed(4)),
            x: Number(x.toFixed(4)),
            y: Number(y.toFixed(4)),
            vx: Number(vx.toFixed(4)),
            vy: Number(vy.toFixed(4)),
            speed: Number(Math.sqrt(vx * vx + vy * vy).toFixed(4)),
            ...energies
        });

        if (curT >= analyticalTotalTime) break;
        t += timeStep;
    }

    // Ensure exact final landing point is present
    const lastVac = vacuumTrajectory[vacuumTrajectory.length - 1];
    if (lastVac.time < analyticalTotalTime) {
        const vfVy = analyticalImpactVy;
        const energies = calcEnergy(v0x, vfVy, 0);
        vacuumTrajectory.push({
            time: Number(analyticalTotalTime.toFixed(4)),
            x: Number(analyticalRange.toFixed(4)),
            y: 0,
            vx: Number(v0x.toFixed(4)),
            vy: Number(vfVy.toFixed(4)),
            speed: Number(analyticalImpactSpeed.toFixed(4)),
            ...energies
        });
    }

    // ==========================================
    // 2. Numerical Solution (With or without Drag)
    // Uses 4th-Order Runge-Kutta (RK4) integration
    // ==========================================
    const dragConstant = 0.5 * airDensity * dragCoefficient * crossSectionalArea; // F_d = dragConstant * v^2

    // Equations of motion:
    // a_x = - (dragConstant / mass) * v * vx
    // a_y = - g - (dragConstant / mass) * v * vy
    const derivatives = (x, y, vx, vy) => {
        if (!airResistance) {
            return { dx: vx, dy: vy, dvx: 0, dvy: -gravity };
        }
        const v = Math.hypot(vx, vy);
        const dragFactor = (dragConstant * v) / mass;
        return {
            dx: vx,
            dy: vy,
            dvx: -dragFactor * vx,
            dvy: -gravity - dragFactor * vy
        };
    };

    const numericalTrajectory = [];
    let numT = 0;
    let numX = 0;
    let numY = initialHeight;
    let numVx = v0x;
    let numVy = v0y;

    let numMaxHeight = initialHeight;
    let numApexTime = 0;
    let numApexX = 0;
    let reachedApex = false;

    // Initial point
    let initEnergies = calcEnergy(numVx, numVy, numY);
    numericalTrajectory.push({
        time: 0,
        x: 0,
        y: numY,
        vx: numVx,
        vy: numVy,
        speed: Math.hypot(numVx, numVy),
        ...initEnergies
    });

    const maxSteps = 200000;
    let step = 0;

    while (numY >= 0 && step < maxSteps) {
        step++;

        // RK4 Step
        const k1 = derivatives(numX, numY, numVx, numVy);

        const k2 = derivatives(
            numX + 0.5 * timeStep * k1.dx,
            numY + 0.5 * timeStep * k1.dy,
            numVx + 0.5 * timeStep * k1.dvx,
            numVy + 0.5 * timeStep * k1.dvy
        );

        const k3 = derivatives(
            numX + 0.5 * timeStep * k2.dx,
            numY + 0.5 * timeStep * k2.dy,
            numVx + 0.5 * timeStep * k2.dvx,
            numVy + 0.5 * timeStep * k2.dvy
        );

        const k4 = derivatives(
            numX + timeStep * k3.dx,
            numY + timeStep * k3.dy,
            numVx + timeStep * k3.dvx,
            numVy + timeStep * k3.dvy
        );

        const prevX = numX;
        const prevY = numY;
        const prevVx = numVx;
        const prevVy = numVy;

        numX += (timeStep / 6) * (k1.dx + 2 * k2.dx + 2 * k3.dx + k4.dx);
        numY += (timeStep / 6) * (k1.dy + 2 * k2.dy + 2 * k3.dy + k4.dy);
        numVx += (timeStep / 6) * (k1.dvx + 2 * k2.dvx + 2 * k3.dvx + k4.dvx);
        numVy += (timeStep / 6) * (k1.dvy + 2 * k2.dvy + 2 * k3.dvy + k4.dvy);
        numT += timeStep;

        // Apex detection
        if (!reachedApex && prevVy >= 0 && numVy < 0) {
            reachedApex = true;
            numMaxHeight = Math.max(numMaxHeight, prevY);
            numApexTime = numT - timeStep;
            numApexX = numX;
        } else if (!reachedApex && numY > numMaxHeight) {
            numMaxHeight = numY;
            numApexTime = numT;
            numApexX = numX;
        }

        // Ground collision check
        if (numY <= 0) {
            // Linear interpolation back to exact ground landing y = 0
            const fraction = (0 - prevY) / (numY - prevY);
            const finalT = (numT - timeStep) + fraction * timeStep;
            const finalX = prevX + (numX - prevX) * fraction;
            const finalVx = prevVx + (numVx - prevVx) * fraction;
            const finalVy = prevVy + (numVy - prevVy) * fraction;
            const energies = calcEnergy(finalVx, finalVy, 0);

            numericalTrajectory.push({
                time: Number(finalT.toFixed(4)),
                x: Number(finalX.toFixed(4)),
                y: 0,
                vx: Number(finalVx.toFixed(4)),
                vy: Number(finalVy.toFixed(4)),
                speed: Number(Math.hypot(finalVx, finalVy).toFixed(4)),
                ...energies
            });
            break;
        }

        const energies = calcEnergy(numVx, numVy, numY);
        numericalTrajectory.push({
            time: Number(numT.toFixed(4)),
            x: Number(numX.toFixed(4)),
            y: Number(numY.toFixed(4)),
            vx: Number(numVx.toFixed(4)),
            vy: Number(numVy.toFixed(4)),
            speed: Number(Math.hypot(numVx, numVy).toFixed(4)),
            ...energies
        });
    }

    const lastNum = numericalTrajectory[numericalTrajectory.length - 1];
    const numericalTotalTime = lastNum ? lastNum.time : 0;
    const numericalRange = lastNum ? lastNum.x : 0;
    const numericalImpactSpeed = lastNum ? lastNum.speed : 0;
    const numericalImpactAngleDeg = lastNum
        ? (Math.atan2(Math.abs(lastNum.vy), Math.abs(lastNum.vx)) * 180) / Math.PI
        : 0;

    // Select active output based on whether airResistance was requested
    const activeTrajectory = airResistance ? numericalTrajectory : vacuumTrajectory;
    const activeTotalTime = airResistance ? numericalTotalTime : analyticalTotalTime;
    const activeMaxHeight = airResistance ? numMaxHeight : analyticalMaxHeight;
    const activeRange = airResistance ? numericalRange : analyticalRange;

    return {
        // Standard summary properties
        totalTime: Number(activeTotalTime.toFixed(4)),
        maxHeight: Number(activeMaxHeight.toFixed(4)),
        range: Number(activeRange.toFixed(4)),
        apex: {
            x: Number((airResistance ? numApexX : analyticalApexX).toFixed(4)),
            y: Number(activeMaxHeight.toFixed(4)),
            time: Number((airResistance ? numApexTime : timeToApex).toFixed(4))
        },
        impact: {
            speed: Number((airResistance ? numericalImpactSpeed : analyticalImpactSpeed).toFixed(4)),
            angleDeg: Number((airResistance ? numericalImpactAngleDeg : analyticalImpactAngleDeg).toFixed(2))
        },
        trajectory: activeTrajectory,

        // Comparative data
        vacuum: {
            totalTime: Number(analyticalTotalTime.toFixed(4)),
            maxHeight: Number(analyticalMaxHeight.toFixed(4)),
            range: Number(analyticalRange.toFixed(4)),
            trajectory: vacuumTrajectory
        },
        numericalWithDrag: airResistance ? {
            totalTime: Number(numericalTotalTime.toFixed(4)),
            maxHeight: Number(numMaxHeight.toFixed(4)),
            range: Number(numericalRange.toFixed(4)),
            trajectory: numericalTrajectory
        } : null
    };
}

// Module export for Node.js and Browser
if (typeof module !== "undefined" && module.exports) {
    module.exports = { simulateProjectile };
}
if (typeof window !== "undefined") {
    window.simulateProjectile = simulateProjectile;
}

// Quick console check when run directly
if (typeof require !== "undefined" && require.main === module) {
    const resVacuum = simulateProjectile(20, 45, 9.81, 0.05);
    console.log("Vacuum simulation:", {
        flightTime: resVacuum.totalTime,
        maxHeight: resVacuum.maxHeight,
        range: resVacuum.range
    });

    const resDrag = simulateProjectile(20, 45, 9.81, 0.05, { airResistance: true, mass: 0.5 });
    console.log("With Air Drag simulation:", {
        flightTime: resDrag.totalTime,
        maxHeight: resDrag.maxHeight,
        range: resDrag.range
    });
}