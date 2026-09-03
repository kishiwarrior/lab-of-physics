function simulateProjectile(
    initialVelocity,
    launchAngle,
    gravity,
    timeStep
) {
    // Validate inputs
    if (initialVelocity <= 0) {
        throw new Error("Initial velocity must be greater than 0.");
    }

    if (launchAngle < 0 || launchAngle > 90) {
        throw new Error("Launch angle must be between 0 and 90 degrees.");
    }

    if (gravity <= 0) {
        throw new Error("Gravity must be greater than 0.");
    }

    if (timeStep <= 0) {
        throw new Error("Time step must be greater than 0.");
    }

    // Convert degrees to radians
    const radians = launchAngle * Math.PI / 180;

    // Calculate total flight time
    const totalTime =
        2 * initialVelocity * Math.sin(radians) / gravity;

    // Calculate theoretical maximum height
    const maxHeight =
        (initialVelocity * initialVelocity *
        Math.sin(radians) * Math.sin(radians)) /
        (2 * gravity);

    // Calculate theoretical range
    const range =
        (initialVelocity * initialVelocity *
        Math.sin(2 * radians)) /
        gravity;

    // Generate trajectory
    const trajectory = [];
    let time = 0;

    while (time < totalTime) {
        const x =
            initialVelocity * Math.cos(radians) * time;

        const y =
            initialVelocity * Math.sin(radians) * time
            - 0.5 * gravity * time * time;

        trajectory.push({
            time,
            x,
            y
        });

        time = time + timeStep;
    }

    // Return all simulation results
    return {
        totalTime,
        maxHeight,
        range,
        trajectory
    };
}


// Test the simulation
const result = simulateProjectile(20, 45, 9.81, 0.1);

console.log("Flight time:", result.totalTime);
console.log("Maximum height:", result.maxHeight);
console.log("Range:", result.range);
console.log("Trajectory:", result.trajectory);