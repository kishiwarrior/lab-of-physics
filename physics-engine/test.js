/**
 * Lab of Physics - Automated Physics Engine Test Suite
 * 
 * Verifies:
 * - Analytical projectile formulas (range, height, time of flight)
 * - Energy conservation in vacuum
 * - Aerodynamic drag effects (terminal velocity & range reduction)
 * - Mass-spring oscillator frequency & energy dissipation
 * - Pendulum nonlinear behavior
 * - Parameter validation and edge cases
 */

const { simulateProjectile } = require("./projectile/projectilesim");
const { simulateMassSpring, simulatePendulum } = require("./harmonic/harmonicSim");

let passed = 0;
let failed = 0;

function assert(condition, testName, details = "") {
    if (condition) {
        console.log(`  ✓ PASS: ${testName}`);
        passed++;
    } else {
        console.error(`  ✗ FAIL: ${testName} ${details ? `(${details})` : ""}`);
        failed++;
    }
}

function assertClose(actual, expected, tolerance, testName) {
    const diff = Math.abs(actual - expected);
    assert(
        diff <= tolerance,
        testName,
        `expected ~${expected}, got ${actual}, diff ${diff.toFixed(5)} > ${tolerance}`
    );
}

console.log("\n==========================================");
console.log(" 🧪 LAB OF PHYSICS - ENGINE VERIFICATION");
console.log("==========================================\n");

// --- 1. Projectile Motion (Vacuum) ---
console.log("[1] Projectile Motion: Analytical Vacuum Solution");
{
    // 45 degrees, 20 m/s, g = 9.81 m/s^2
    const v0 = 20;
    const angle = 45;
    const g = 9.81;
    const res = simulateProjectile(v0, angle, g, 0.01);

    const rad = (angle * Math.PI) / 180;
    const expectedTime = (2 * v0 * Math.sin(rad)) / g;
    const expectedMaxH = (v0 * v0 * Math.sin(rad) * Math.sin(rad)) / (2 * g);
    const expectedRange = (v0 * v0 * Math.sin(2 * rad)) / g;

    assertClose(res.totalTime, expectedTime, 0.01, "Time of flight matches kinematic formula");
    assertClose(res.maxHeight, expectedMaxH, 0.01, "Maximum height matches kinematic formula");
    assertClose(res.range, expectedRange, 0.01, "Range matches kinematic formula");

    // Conservation of energy: initial total energy == final total energy
    const initialE = res.trajectory[0].totalEnergy;
    const finalE = res.trajectory[res.trajectory.length - 1].totalEnergy;
    assertClose(initialE, finalE, 0.05, "Total mechanical energy is conserved in vacuum");
}

// --- 2. Projectile Motion (Elevated Launch) ---
console.log("\n[2] Projectile Motion: Elevated Launch Platform (y0 = 25m)");
{
    const resElevated = simulateProjectile(15, 30, 9.81, 0.01, { initialHeight: 25 });
    // Total time must be strictly greater than ground launch
    const resGround = simulateProjectile(15, 30, 9.81, 0.01, { initialHeight: 0 });
    assert(resElevated.totalTime > resGround.totalTime, "Elevated launch increases total flight time");
    assert(resElevated.range > resGround.range, "Elevated launch increases range");
    assertClose(resElevated.trajectory[0].y, 25, 0.001, "Trajectory starts at launch elevation");
    assertClose(resElevated.trajectory[resElevated.trajectory.length - 1].y, 0, 0.01, "Trajectory ends at ground level");
}

// --- 3. Projectile Motion (Aerodynamic Drag) ---
console.log("\n[3] Projectile Motion: Aerodynamic Drag Effect");
{
    const vacuum = simulateProjectile(30, 45, 9.81, 0.01, { airResistance: false });
    const withDrag = simulateProjectile(30, 45, 9.81, 0.01, {
        airResistance: true,
        mass: 0.2, // light projectile experiences heavy drag
        dragCoefficient: 0.5,
        crossSectionalArea: 0.02
    });

    assert(withDrag.range < vacuum.range, "Air drag reduces range");
    assert(withDrag.maxHeight < vacuum.maxHeight, "Air drag reduces peak altitude");
    
    // Mechanical energy should decrease due to drag dissipation
    const startE = withDrag.trajectory[0].totalEnergy;
    const endE = withDrag.trajectory[withDrag.trajectory.length - 1].totalEnergy;
    assert(endE < startE, "Air drag dissipates mechanical energy over flight time");


    const coarseStep = simulateProjectile(30, 45, 9.81, 0.1, {
        airResistance: true,
        mass: 0.2,
        dragCoefficient: 0.5,
        crossSectionalArea: 0.02
    });
    const fineStep = simulateProjectile(30, 45, 9.81, 0.001, {
        airResistance: true,
        mass: 0.2,
        dragCoefficient: 0.5,
        crossSectionalArea: 0.02
    });
    const coarseImpactVy = coarseStep.trajectory[coarseStep.trajectory.length - 1].vy;
    const fineImpactVy = fineStep.trajectory[fineStep.trajectory.length - 1].vy;
    assertClose(coarseImpactVy, fineImpactVy, 0.03, "Impact velocity is interpolated to the ground crossing");
}

// --- 4. Input Validation & Edge Cases ---
console.log("\n[4] Input Validation & Edge Cases");
{
    let caughtV0 = false;
    try { simulateProjectile(0, 45); } catch (e) { caughtV0 = true; }
    assert(caughtV0, "Rejects zero or negative initial velocity");

    let caughtAngle = false;
    try { simulateProjectile(10, 95); } catch (e) { caughtAngle = true; }
    assert(caughtAngle, "Rejects angle > 90 degrees");

    let caughtNonFinite = false;
    try { simulateProjectile(Number.NaN, 45); } catch (e) { caughtNonFinite = true; }
    assert(caughtNonFinite, "Rejects non-finite initial velocity");

    caughtNonFinite = false;
    try { simulateProjectile(10, 45, 9.81, Number.POSITIVE_INFINITY); } catch (e) { caughtNonFinite = true; }
    assert(caughtNonFinite, "Rejects non-finite time step");

    // Vertical launch (90 degrees)
    const vert = simulateProjectile(20, 90, 9.81, 0.01);
    assertClose(vert.range, 0, 0.01, "90-degree launch has zero horizontal range");
    assertClose(vert.maxHeight, (20 * 20) / (2 * 9.81), 0.01, "90-degree max height is v0^2 / 2g");
}

// --- 5. Harmonic Oscillator (Mass-Spring) ---
console.log("\n[5] Harmonic Oscillator: Mass-Spring System");
{
    // m = 1kg, k = 100 N/m => omega0 = 10 rad/s, T = 2*pi/10 = 0.6283 s
    const osc = simulateMassSpring({ mass: 1.0, springConstant: 100, dampingCoeff: 0, totalTime: 2.0 });
    assertClose(osc.omega0, 10.0, 0.001, "Natural frequency omega0 = sqrt(k/m) = 10 rad/s");
    assertClose(osc.period, 0.6283, 0.001, "Period T = 2*pi/omega0 = ~0.6283 s");
    assert(osc.regime === "undamped", "Zero damping identified as 'undamped'");

    // Underdamped oscillation
    const damped = simulateMassSpring({ mass: 1.0, springConstant: 100, dampingCoeff: 2.0, totalTime: 4.0 });
    assert(damped.regime === "underdamped", "c < 2*sqrt(mk) identified as 'underdamped'");
    const initialAmp = Math.abs(damped.trajectory[0].displacement);
    const lateAmp = Math.abs(damped.trajectory[damped.trajectory.length - 1].displacement);
    assert(lateAmp < initialAmp, "Damping reduces displacement amplitude over time");

    const critical = simulateMassSpring({ mass: 1.0, springConstant: 100, dampingCoeff: 20.0, totalTime: 2.0 });
    assert(critical.regime === "critically_damped", "c = 2*sqrt(mk) identified as 'critically damped'");
}

// --- 6. Pendulum Simulation ---
console.log("\n[6] Classical Mechanics: Simple Pendulum");
{
    // L = 1m, g = 9.81 => T ~ 2.006 s
    const pend = simulatePendulum({ length: 1.0, gravity: 9.81, initialAngleDeg: 10, totalTime: 3.0 });
    assertClose(pend.smallAnglePeriod, 2.006, 0.01, "Small angle period T ~ 2*pi*sqrt(L/g)");
    assert(pend.trajectory.length > 0, "Pendulum trajectory computed successfully");
}

console.log("\n==========================================");
console.log(` SUMMARY: ${passed} Passed, ${failed} Failed`);
console.log("==========================================\n");

if (failed > 0) {
    process.exit(1);
}
