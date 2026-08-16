function simulateProjectile(
    initialVelocity,
    launchAngle,
    gravity
)  { 
const radians = launchAngle * Math.PI / 180;
const totalTime = 2*initialVelocity*Math.sin(radians)/gravity;
const trajectory=[];
let time = 0;
while (time < totalTime)
{
const x = initialVelocity * Math.cos(radians) * time;
const y = initialVelocity * Math.sin(radians) * time - 0.5 * gravity * time * time;
trajectory.push({
    time,
    x,
    y
});
time = time + 0.1
}
return trajectory;
}