/* 物理基礎・物理。説明・問題はすべてこのサイトで作ったもの。重力加速度は 9.8 m/s² */
(function () {
var R = String.raw;
STUDY_DATA("p1", [
{
 id: "p-motion", no: "Force & Motion 1", title: "Speed, acceleration, falling objects", tags: ["energy", "space"], keys: "velocity acceleration uniformly accelerated motion free fall v-t graph acceleration due to gravity",
 kids: "How fast something is going (speed), and how quickly it is getting faster (acceleration). Drop a ball and its speed grows by about 10 m/s every second.",
 points: [
  R`Velocity $v=\dfrac{\Delta x}{\Delta t}$, acceleration $a=\dfrac{\Delta v}{\Delta t}$ (unit $\mathrm{m/s^2}$)`,
  R`Motion in a straight line with constant acceleration: $v=v_0+at$, $x=v_0t+\dfrac12at^2$, $v^2-v_0^2=2ax$`,
  R`Free fall: $a=g=9.8\,\mathrm{m/s^2}$, $v=gt$, $y=\dfrac12gt^2$`,
  R`On a $v$-$t$ graph, the slope is the acceleration, and the area between the graph and the $t$-axis is the distance traveled`
 ],
 steps: ["Choose which direction is positive", "Write down the quantities you know ($v_0, v, a, t, x$)", "Choose the equation (one of the three) that leaves out the quantity you don't have", "Make the units match (km/h → m/s is ÷3.6)"],
 examples: [
  { q: R`A car at rest starts to move with a constant acceleration of $2.0\,\mathrm{m/s^2}$. Find its speed after 5.0 seconds and the distance it has traveled by then.`, a: R`$v=0+2.0\times5.0=10$, $x=\dfrac12\times2.0\times5.0^2=25$.`, ans: R`Speed $10\,\mathrm{m/s}$, distance $25\,\mathrm m$` },
  { q: R`A pebble is dropped gently from a height of $19.6\,\mathrm m$. Find the time it takes to reach the ground.`, a: R`From $19.6=\dfrac12\times9.8\times t^2$, $t^2=4$.`, ans: R`$2.0\,\mathrm s$` }
 ],
 practice: [
  { lv: 1, q: R`How many $\mathrm m$ per second is $72\,\mathrm{km}$ per hour?`, a: R`$72\times1000\div3600$`, ans: R`$20\,\mathrm{m/s}$` },
  { lv: 1, q: R`Find the speed of an object 3.0 seconds after it is dropped gently.`, a: R`$v=gt=9.8\times3.0$`, ans: R`$29.4\,\mathrm{m/s}$ (about $29\,\mathrm{m/s}$)` },
  { lv: 2, q: R`A car traveling at $20\,\mathrm{m/s}$ brakes with constant acceleration and stops after 4.0 seconds. Find its acceleration and the distance it travels before stopping.`, a: R`$a=\dfrac{0-20}{4.0}=-5.0$, $x=20\times4.0+\dfrac12(-5.0)(4.0)^2=80-40$.`, ans: R`Acceleration $-5.0\,\mathrm{m/s^2}$ (opposite to the direction of travel), distance $40\,\mathrm m$` },
  { lv: 3, q: R`A ball is thrown straight up with an initial velocity of $14.7\,\mathrm{m/s}$. Find the height of its highest point and the time it takes to get there.`, a: R`At the highest point, $v=0$. From $0=14.7-9.8t$, $t=1.5$. From $0^2-14.7^2=2(-9.8)h$, $h=\dfrac{216.09}{19.6}$.`, ans: R`Time $1.5\,\mathrm s$, height about $11\,\mathrm m$ ($11.025\,\mathrm m$)` }
 ],
 mistakes: ["Calculating without choosing a positive direction, so the signs (+ and −) get mixed up", "Mixing km/h and m/s in one calculation", "Thinking that heavier things fall faster (without air resistance they fall the same way)"]
},
{
 id: "p-force", no: "Force & Motion 2", title: "Forces and the laws of motion (Newton's 3 laws)", tags: ["energy", "space"], keys: "inertia equation of motion ma=F action and reaction friction gravity normal force",
 kids: "If no force acts on an object, it stays still or keeps moving in a straight line at the same speed. Apply a force and its speed changes.",
 points: [
  "First law (law of inertia): if the forces are balanced, an object stays at rest or keeps moving in a straight line at constant speed",
  R`Second law (equation of motion): $ma=F$ ($m$: mass in kg, $a$: acceleration, $F$: force in N)`,
  "Third law (action and reaction): if A pushes B, B pushes A back just as hard in the opposite direction",
  R`Gravity $mg$, kinetic friction $\mu' N$, maximum static friction $\mu N$ ($N$: normal force)`
 ],
 steps: ["For each object, draw all the forces acting on it as arrows (gravity, normal force, tension, friction)", "Take the direction of motion as positive and write an equation of motion for each object", "Solve the equations together"],
 examples: [
  { q: R`A cart of mass $2.0\,\mathrm{kg}$ on a smooth floor is pulled with a force of $6.0\,\mathrm N$. Find its acceleration.`, a: R`$2.0a=6.0$`, ans: R`$3.0\,\mathrm{m/s^2}$` },
  { q: R`Objects A and B, with masses $3.0\,\mathrm{kg}$ and $1.0\,\mathrm{kg}$, are joined by a light string. On a smooth floor, A is pulled with $8.0\,\mathrm N$. Find the acceleration and the tension in the string.`, a: R`Both together: $(3.0+1.0)a=8.0$, so $a=2.0$.<br>B only: $1.0\times2.0=T$.`, ans: R`Acceleration $2.0\,\mathrm{m/s^2}$, tension $2.0\,\mathrm N$` }
 ],
 practice: [
  { lv: 1, q: R`Find the size of the force of gravity on a person of mass $50\,\mathrm{kg}$ ($g=9.8$).`, a: R`$mg=50\times9.8$`, ans: R`$490\,\mathrm N$` },
  { lv: 1, q: "When a train stops suddenly, why do the people on it almost fall forward?", a: "Because a person's body tries to keep moving at the speed it had (inertia).", ans: "Because of inertia, the body tries to keep moving forward" },
  { lv: 2, q: R`An object of mass $4.0\,\mathrm{kg}$ on a level floor is pulled with a force of $20\,\mathrm N$. The coefficient of kinetic friction is $0.25$. Find the acceleration ($g=9.8$).`, a: R`Kinetic friction $0.25\times4.0\times9.8=9.8\,\mathrm N$. From $4.0a=20-9.8$, $a=2.55$.`, ans: R`About $2.6\,\mathrm{m/s^2}$` },
  { lv: 3, q: "Why can a rocket move forward even in space, where there is no air? Explain using action and reaction.", a: "Because the rocket pushes gas out backward (action), and the gas pushes the rocket forward (reaction). It does not move by pushing against air.", ans: "It moves forward by the reaction to pushing gas out backward" }
 ],
 mistakes: ["Confusing action and reaction with two balanced forces (action and reaction act on different objects)", "Thinking that mass and weight (gravity) are the same"]
},
{
 id: "p-energy", no: "Energy", title: "Work and energy (conservation)", tags: ["energy"], keys: "work power kinetic energy potential energy conservation of mechanical energy heat joule",
 kids: "Energy only changes its form. It never disappears. A roller coaster runs by turning the \"potential energy\" it has high up into \"energy of speed\".",
 points: [
  R`Work $W=Fx\cos\theta$ (J), power $P=\dfrac{W}{t}$ (W)`,
  R`Kinetic energy $K=\dfrac12mv^2$, gravitational potential energy $U=mgh$, elastic energy of a spring $\dfrac12kx^2$`,
  R`Conservation of mechanical energy: without friction and the like, $\dfrac12mv^2+mgh=$ constant`,
  "With friction, some of the mechanical energy turns into heat. The total energy is still conserved"
 ],
 steps: ["Decide on the starting state and the final state", "Write down the kinetic energy and potential energy of each", "Without friction, \"total at the start = total at the end\""],
 examples: [
  { q: R`An object slides down a smooth slope from a height of $5.0\,\mathrm m$. Find its speed at the bottom ($g=9.8$).`, a: R`From $mgh=\dfrac12mv^2$, $v=\sqrt{2gh}=\sqrt{98}$.`, ans: R`About $9.9\,\mathrm{m/s}$` }
 ],
 practice: [
  { lv: 1, q: R`A force of $10\,\mathrm N$ moves an object $3.0\,\mathrm m$ in the direction of the force. Find the work done.`, a: R`$W=10\times3.0$`, ans: R`$30\,\mathrm J$` },
  { lv: 1, q: R`An object of mass $2.0\,\mathrm{kg}$ is moving at $3.0\,\mathrm{m/s}$. Find its kinetic energy.`, a: R`$\dfrac12\times2.0\times3.0^2$`, ans: R`$9.0\,\mathrm J$` },
  { lv: 2, q: R`A person of mass $60\,\mathrm{kg}$ climbs stairs $3.0\,\mathrm m$ high in $6.0$ seconds. Find the power ($g=9.8$).`, a: R`$W=60\times9.8\times3.0=1764$, $P=1764\div6.0$.`, ans: R`$294\,\mathrm W$ (about $2.9\times10^2\,\mathrm W$)` },
  { lv: 3, q: R`A ball is thrown straight up at $14\,\mathrm{m/s}$. How many meters high does it go? Use conservation of mechanical energy ($g=9.8$).`, a: R`From $\dfrac12mv^2=mgh$, $h=\dfrac{v^2}{2g}=\dfrac{196}{19.6}$.`, ans: R`$10\,\mathrm m$` }
 ],
 mistakes: ["Calculating work when the force is perpendicular to the movement (the work is 0)", "Changing the reference level for potential energy (height 0) partway through"],
 more: "The rules of energy also connect to chemistry (heat of reactions), biology (photosynthesis and respiration), and geography and civics (power generation and energy issues)."
},
{
 id: "p-wave", no: "Waves", title: "Waves, sound and light", tags: ["energy", "number"], keys: "wavelength frequency wave speed v=fλ speed of sound Doppler effect refraction of light reflection",
 kids: "In a wave, water, a string or air shakes, and only the \"shaking\" travels along. Sound and light are both kinds of waves.",
 points: [
  R`Basic wave equation $v=f\lambda$ ($v$: speed, $f$: frequency in Hz, $\lambda$: wavelength in m), period $T=\dfrac1f$`,
  "Transverse waves (shaking at right angles to the direction of travel: light, waves on a string) and longitudinal waves (shaking along it: sound)",
  R`Speed of sound in air $V\fallingdotseq331.5+0.6t$ ($t$: air temperature in ℃)`,
  "Reflection, refraction, diffraction, interference. Beats, and the Doppler effect (higher pitch as it comes closer, lower as it moves away)"
 ],
 steps: ["Read the wavelength and amplitude from the figure", R`Use $v=f\lambda$ and $T=\dfrac1f$`, "For sound problems, find the speed of sound from the air temperature"],
 examples: [
  { q: R`A sound with a frequency of $440\,\mathrm{Hz}$ travels through air where the speed of sound is $340\,\mathrm{m/s}$. Find the wavelength.`, a: R`$\lambda=\dfrac{v}{f}=\dfrac{340}{440}$`, ans: R`About $0.77\,\mathrm m$` }
 ],
 practice: [
  { lv: 1, q: R`You hear thunder 3.0 seconds after you see the lightning. Taking the speed of sound as $340\,\mathrm{m/s}$, find the distance to the lightning.`, a: R`Light arrives almost instantly, so it is the distance the sound traveled, $340\times3.0$.`, ans: R`$1020\,\mathrm m$ (about $1.0\,\mathrm{km}$)` },
  { lv: 1, q: R`Find the speed of sound when the air temperature is $15^\circ\mathrm C$.`, a: R`$331.5+0.6\times15$`, ans: R`$340.5\,\mathrm{m/s}$ (about $340\,\mathrm{m/s}$)` },
  { lv: 2, q: R`Find the frequency of a wave with a period of $0.02\,\mathrm s$.`, a: R`$f=\dfrac1T=\dfrac{1}{0.02}$`, ans: R`$50\,\mathrm{Hz}$` },
  { lv: 2, q: "Why does an ambulance siren have a different pitch when it is coming closer and when it is moving away?", a: "As the source of the sound comes closer, the waves in front of it bunch up. The wavelength gets shorter and the frequency gets higher, so you hear a higher pitch. As it moves away, the wavelength stretches and you hear a lower pitch (the Doppler effect).", ans: "Doppler effect: coming closer, the wavelength shrinks and the pitch is higher. Moving away, it stretches and the pitch is lower" }
 ],
 mistakes: ["Thinking that the water itself is carried far away with the wave", "Mixing up frequency and period"],
 more: R`Waves can be written with the trigonometric function $y=A\sin\omega t$ from Math II (→ the unit circle in Math I).`
},
{
 id: "p-elec", no: "Electricity", title: "Electric circuits (Ohm's law and power)", tags: ["energy", "tech"], keys: "current voltage resistance Ohm's law series parallel electric power electrical energy Joule heating",
 kids: "The flow of electricity (current) is easier to understand if you compare it to flowing water. Voltage is \"the push on the water\", and resistance is \"how hard it is to flow\".",
 points: [
  R`Ohm's law $V=RI$ ($V$: voltage in V, $R$: resistance in Ω, $I$: current in A)`,
  R`Series $R=R_1+R_2$, parallel $\dfrac1R=\dfrac1{R_1}+\dfrac1{R_2}$`,
  R`Electric power $P=VI=RI^2=\dfrac{V^2}{R}$ (W), electrical energy $W=Pt$ (J, or Wh and kWh)`,
  "The outlets in your home are connected in parallel (every appliance gets the same voltage)"
 ],
 steps: ["Draw the circuit diagram and tell the series parts from the parallel parts", "Find the combined resistance", "Find the total current first → then the voltage and current in each part"],
 examples: [
  { q: R`Resistors of $6.0\,\Omega$ and $3.0\,\Omega$ are connected in parallel to a $12\,\mathrm V$ battery. Find the total current.`, a: R`For the combined resistance, $\dfrac1R=\dfrac16+\dfrac13=\dfrac12$, so $R=2.0\,\Omega$. $I=\dfrac{12}{2.0}$.`, ans: R`$6.0\,\mathrm A$` }
 ],
 practice: [
  { lv: 1, q: R`Find the current when $5.0\,\mathrm V$ is applied to a $20\,\Omega$ resistor.`, a: R`$I=\dfrac{V}{R}=\dfrac{5.0}{20}$`, ans: R`$0.25\,\mathrm A$` },
  { lv: 1, q: R`What is the combined resistance of $10\,\Omega$ and $20\,\Omega$ connected in series?`, a: R`$10+20$`, ans: R`$30\,\Omega$` },
  { lv: 2, q: R`You use a $1000\,\mathrm W$ hair dryer at $100\,\mathrm V$. Find the current, and the electrical energy (kWh) used in 30 minutes.`, a: R`$I=\dfrac{P}{V}=10$. Electrical energy $1.0\,\mathrm{kW}\times0.5\,\mathrm h$.`, ans: R`Current $10\,\mathrm A$, electrical energy $0.5\,\mathrm{kWh}$` },
  { lv: 3, q: "Two identical light bulbs are connected in series, and then in parallel. Which is brighter? The battery is the same.", a: R`In parallel, each bulb gets the full voltage of the battery. In series, each gets half the voltage, so the power $\dfrac{V^2}{R}$ becomes $\dfrac14$ and the bulbs are dimmer.`, ans: "Parallel is brighter" }
 ],
 mistakes: ["Finding the combined resistance of a parallel circuit by adding (in parallel it gets smaller)", "Confusing power (W) with energy (Wh)"]
}
]);
})();
