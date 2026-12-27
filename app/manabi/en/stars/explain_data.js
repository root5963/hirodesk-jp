window.EXPLAIN_DATA = {
  title: "Terms used in the planetarium",
  example: "Orbit (revolution)",
  groups: [
    { name: "How the solar system moves", items: [
      { k: "Solar system", a: ["Solar system (3D)"], one: "The Sun and its family: the planets, moons, asteroids and other objects that go around it.",
        body: "There are 8 planets. In order from the Sun, they are <b>Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune</b>. Mercury to Mars are small planets made of rock, and Jupiter to Neptune are large planets made of gas and ice." },
      { k: "Orbit (revolution)", a: ["Orbital period"], one: "When a planet goes once around the Sun. The time it takes is called the orbital period.",
        body: "The Earth's orbital period is <b>about 365.25 days (1 year)</b>. Planets farther from the Sun go around more slowly: Jupiter takes about 12 years, and Neptune about 165 years.<br><b>Kepler's laws</b> explain why farther means slower (the square of the orbital period is proportional to the cube of the distance from the Sun).",
        tip: "Use \"+1 year,\" \"+100 years\" or fast-forward to see that the farther planets move more slowly." },
      { k: "Rotation (spin)", one: "When an object in space spins around its own axis.",
        body: "The Earth <b>spins once in about 24 hours</b>, which gives us day and night. Its axis is tilted by about 23.4°, and that is why we have seasons." },
      { k: "Eccentricity", one: "A number that shows how \"squashed\" an orbit is (how far it is from a perfect circle).",
        body: "0 is a perfect circle, and the closer to 1, the longer and thinner the ellipse. The Earth's is <b>about 0.017</b>, almost a circle. Mercury's is about 0.21, slightly squashed. Comets travel on very long, thin orbits close to 1." },
      { k: "Astronomical unit", a: ["au"], one: "A unit of length in which the average distance between the Sun and the Earth is 1.",
        body: "1 astronomical unit is <b>about 150 million km</b>. Even light takes about 8 minutes 20 seconds to cover it. Jupiter orbits at about 5.2 astronomical units, and Neptune at about 30." },
      { k: "Easy distances", a: ["True distances"], one: "Switches between shrinking the distances between planets so they are easy to see, and showing them in true proportion.",
        body: "In the solar system, the gaps between planets get very wide toward the outside. At <b>true scale</b>, the inner planets look as if they are stuck to the Sun. <b>Easy view</b> closes the gaps so you can see everything." },
      { k: "Center on the Sun", one: "A view with the Sun fixed in the center.",
        body: "People once believed that everything went around the Earth (the geocentric model). In the 16th century, Copernicus proposed that the Sun is at the center (the heliocentric model). With the Sun in the center, the planets' paths become neat and close to circles." }
    ]},
    { name: "Moon", items: [
      { k: "Moon's motion", a: ["Moon"], one: "How the Moon goes around the Earth, and its phases.",
        body: "The Moon goes around the Earth in <b>about 27.3 days</b>, but the Earth is also moving around the Sun, so a full cycle of phases takes <b>about 29.5 days</b>. The Moon always shows the same side to the Earth (because it spins once in the same time as it goes around once)." },
      { k: "Phases of the Moon", a: ["New moon", "Full moon", "Moon age"], one: "The daily change in how we see the sunlit part of the Moon.",
        body: "The cycle repeats: new moon (not visible) → crescent → first quarter (half moon) → full moon → last quarter → new moon. The number of days since the new moon is called the <b>Moon's age</b>, and a full moon is around age 15." }
    ]},
    { name: "Asteroids", items: [
      { k: "Asteroids", one: "Small objects made of rock and metal that go around the Sun.",
        body: "Many are in the <b>asteroid belt</b> between Mars and Jupiter. Japan's space probes brought pieces back to Earth: Hayabusa from Itokawa, and Hayabusa2 from Ryugu." },
      { k: "Potentially hazardous object", a: ["PHA", "Near-Earth object"], one: "A fairly large asteroid that passes very close to the Earth's orbit.",
        body: "The rough standard is an asteroid that <b>comes within about 7.5 million km (0.05 astronomical units) of the Earth's orbit and is about 140 m or larger</b>. None is known to be about to hit us, but people around the world keep watch. In 2022, NASA succeeded in a test that crashed a probe into an asteroid to change its orbit (DART)." },
      { k: "Kind", a: ["Apollo group", "Aten group", "Amor group", "Atira group"], one: "Near-Earth asteroids, sorted into groups by the shape of their orbits.",
        body: "• <b>Apollo group</b>: cross the Earth's orbit (usually farther out than the Earth)<br>• <b>Aten group</b>: cross the Earth's orbit (usually closer in than the Earth)<br>• <b>Amor group</b>: come near the Earth's orbit from outside but do not cross it<br>• <b>Atira group</b>: the whole orbit is inside the Earth's" }
    ]},
    { name: "Starry sky", items: [
      { k: "Sky in your area", a: ["Sky over this area"], one: "The sky right now, looking up from this area.",
        body: "The Sun, Moon, planets and constellations appear in the direction and at the height where you would really see them. The stars are in the sky even in the daytime; the Sun is just too bright for us to see them." },
      { k: "twilight", a: ["Twilight (dark)"], one: "The time after sunset or before sunrise when the sky is still faintly bright.",
        body: "Twilight is when the Sun is between 0° and 18° below the horizon. <b>When the Sun sinks lower than 18°, it is truly night</b>, and you can clearly see faint stars and the Milky Way." },
      { k: "Altitude", a: ["Below the horizon"], one: "How high something is in the sky, given as an angle from the horizon.",
        body: "The horizon is 0° and straight up is 90°. Negative means below the horizon, so it cannot be seen." },
      { k: "Constellation guide", a: ["Spring", "Summer", "Autumn", "Winter"], one: "The main constellations that are easy to see around 9 p.m. in each season.",
        body: "Because the Earth goes around the Sun, the constellations we see at night change with the seasons. For example, <b>Orion is best in winter</b>, and <b>Scorpius and Cygnus are best in summer</b>. The gold dotted lines show landmarks such as the Winter Triangle." },
      { k: "Constellation lines", a: ["Constellation"], one: "Lines drawn from star to star to make the shape of a constellation easier to see.",
        body: "The stars in a constellation only lie in the same direction as seen from Earth. Their real distances are all different. Today there are 88 official constellations worldwide." },
      { k: "Milky Way", one: "The galaxy we live in, seen from the inside.",
        body: "Our galaxy is a thin disk made of <b>hundreds of billions</b> of stars like the Sun. When we look along the disk, so many stars overlap that they look like a white river. It is easiest to see on summer and winter nights, and you need a dark place away from city lights." },
      { k: "Light-year", one: "The distance light travels in 1 year (a unit of length, not time).",
        body: "Light travels about 300,000 km in 1 second. 1 light-year is <b>about 9.5 trillion km</b>. Even the closest star after the Sun (Proxima Centauri) is about 4.2 light-years away." },
      { k: "Magnitude (star)", one: "A number for how bright a star is. The smaller the number, the brighter the star.",
        body: "A difference of 1 magnitude is about 2.5 times the brightness, and 5 magnitudes is 100 times. Sirius, the brightest star in the night sky, is about magnitude −1.5, and Venus is even brighter, at about −4." }
    ]},
    { name: "Sun", items: [
      { k: "Sunspot", a: ["Today's sunspots"], one: "Areas on the Sun's surface that look like dark stains.",
        body: "They look dark because they are cooler (about 4,000°C) than the area around them (about 6,000°C). They are places where strong magnetic fields gather, and their number rises and falls in <b>a cycle of about 11 years</b>. When there are many sunspots, explosions on the Sun (flares) are more likely, and so are auroras.",
        tip: "Never look directly at the Sun, with a telescope or with your own eyes." }
    ]}
  ]
};
