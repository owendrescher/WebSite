/* "In science" pages for the undergraduate classes. Format: AUTHORING.md. */
(function () {
  const MQ = window.MQ, { fig, num } = MQ, P = fig.P, R = String.raw;

  MQ.sci("complexvars", [
    {
      id: "amplitudes", title: "Quantum interference", field: "quantum", uses: ["plane", "elementary"],
      tags: "quantum mechanics double slit experiment electron photon wavefunction probability amplitude phase born rule interferometer qubit",
      sum: "Quantum probabilities come from adding complex numbers and then squaring the size.",
      what: [
        R`Send electrons one at a time at two slits and they still build up bright and dark stripes. Adding the chances for each slit can't explain the dark stripes, because chances are never negative.`,
        R`Quantum mechanics gives each path a complex **amplitude** $A = re^{i\theta}$. Amplitudes for paths you can't tell apart are added first, and the probability is the squared modulus: $P = |A_1 + A_2|^2$.`,
        R`Expanding gives $P = r_1^2 + r_2^2 + 2r_1r_2\cos(\theta_1 - \theta_2)$. The last term is the interference, and it depends only on the angle between the two amplitudes.`,
      ],
      fig: () => fig.plot({ x: [-0.3, 1.5], y: [-0.2, 1.1], equal: true, nonum: true, segs: [[0, 0, 0.8, 0, { c: 1, arrow: true, label: "A_1" }], [0.8, 0, 1.2, 0.69, { c: 2, arrow: true, label: "A_2" }], [0, 0, 1.2, 0.69, { c: 3, arrow: true, label: "A_1 + A_2" }]], alt: "Two complex amplitudes added tip to tail" }),
      cap: "Amplitudes add like arrows. The probability is the squared length of the total.",
      ex: {
        q: R`A photon in an interferometer reaches a detector by two paths with amplitudes $\tfrac12$ and $\tfrac12 e^{i\pi/3}$. What is the chance it is detected there?`,
        s: [R`Add the amplitudes: $\tfrac12\left(1 + e^{i\pi/3}\right) = \tfrac12\, e^{i\pi/6}\left(e^{-i\pi/6} + e^{i\pi/6}\right) = e^{i\pi/6}\cos\tfrac{\pi}{6}$.`, R`Square the modulus. The factor $e^{i\pi/6}$ has modulus 1, so $P = \cos^2\tfrac{\pi}{6} = \tfrac34$.`, R`Adding the two probabilities instead would give $\tfrac14 + \tfrac14 = \tfrac12$, which is not what is measured.`],
        a: R`$P = \tfrac34$`,
        v: () => [[(0.5 + 0.5 * Math.cos(Math.PI / 3)) ** 2 + (0.5 * Math.sin(Math.PI / 3)) ** 2, 0.75]],
      },
      src: [["Feynman Lectures III, ch. 1: Quantum Behavior", "https://www.feynmanlectures.caltech.edu/III_01.html"], ["Feynman Lectures III, ch. 3: Probability Amplitudes", "https://www.feynmanlectures.caltech.edu/III_03.html"]],
    },
    {
      id: "resonance", title: "Unstable particles as poles", field: "particle", uses: ["residues", "contour"],
      tags: "quantum decay lifetime resonance breit wigner z boson width scattering peak collider",
      sum: "A short-lived particle is a pole below the real energy axis, and its depth sets the lifetime.",
      what: [
        R`Many particles exist only for an instant. They show up as a peak of width $\Gamma$ when collision rates are plotted against energy.`,
        R`Near the peak the amplitude behaves like $\dfrac{1}{E - E_0 + i\Gamma/2}$. As a function of complex $E$ it has a simple pole at $E_0 - i\Gamma/2$, just below the real axis.`,
        R`To follow the state in time, integrate against $e^{-iEt/\hbar}$. For $t > 0$ the contour closes in the lower half-plane, and the residue gives $e^{-iE_0t/\hbar}\,e^{-\Gamma t/2\hbar}$. The survival probability is its squared modulus, $e^{-\Gamma t/\hbar}$, so the lifetime is $\tau = \hbar/\Gamma$.`,
      ],
      fig: () => fig.plot({ x: [-4, 4], y: [0, 1.15], nonum: true, fns: [{ f: (x) => 1 / (1 + x * x), c: 1 }], segs: [[-1, 0.5, 1, 0.5, { c: 2, label: "Γ" }]], alt: "A resonance peak with its width at half height marked" }),
      cap: R`Collision rate against energy. The width at half height is $\Gamma$.`,
      ex: {
        q: R`The Z boson has width $\Gamma = 2.495$ GeV. Find its lifetime, using $\hbar = 6.582\times10^{-25}$ GeV s.`,
        s: [R`The pole sits $\Gamma/2$ below the real axis, so the probability falls like $e^{-\Gamma t/\hbar}$.`, R`The lifetime is $\tau = \dfrac{\hbar}{\Gamma} = \dfrac{6.582\times10^{-25}}{2.495}\approx 2.64\times10^{-25}$ s.`, R`No detector can time that directly. The lifetime is read from the width of the peak.`],
        a: R`$\tau \approx 2.64\times10^{-25}$ s`,
        v: () => [[6.582e-25 / 2.495, 2.64e-25]],
      },
      src: [["Particle Data Group: Resonances (review)", "https://pdg.lbl.gov/2024/reviews/rpp2024-rev-resonances.pdf"]],
    },
    {
      id: "cylinder", title: "Wind around a cylinder", field: "fluids", uses: ["conformal", "analytic"],
      tags: "airflow aerodynamics wing lift joukowski airfoil potential flow streamlines bernoulli chimney pressure",
      sum: "One analytic function holds the whole pattern of smooth flow around a pipe or a wing.",
      what: [
        R`Away from surfaces, air moving far below the speed of sound flows almost without friction or compression. Its velocity then comes from an analytic **complex potential** $w(z) = \phi + i\psi$.`,
        R`The curves $\psi = $ constant are the streamlines, and the velocity $(u, v)$ is read from $w'(z) = u - iv$. The Cauchy-Riemann equations say exactly that the flow has no sources and no spin.`,
        R`For wind of speed $U$ past a cylinder of radius $a$, $$w = U\left(z + \frac{a^2}{z}\right).$$ A conformal map turns the circle into a wing shape and carries the solution along. Lift needs one more term, $-\dfrac{i\Gamma}{2\pi}\log z$ for air circling the wing at strength $\Gamma$ (anticlockwise). Drag and the wake need friction, so the model misses them.`,
      ],
      fig: () => {
        const lines = [], S = 46;
        for (const c of [-1.6, -1.1, -0.6, -0.2, 0.2, 0.6, 1.1, 1.6]) {
          const pts = [];
          for (let x = -3.4; x <= 3.4; x += 0.1) { let y = Math.sign(c) * Math.max(1.02, Math.abs(c)); for (let k = 0; k < 60; k++) { const r2 = x * x + y * y, g = y - y / r2 - c, d = 1 - (x * x - y * y) / (r2 * r2); y -= g / d; } pts.push([170 + S * x, 120 - S * y]); }
          lines.push(P.poly(pts, { open: true, c: 1 }));
        }
        return fig.draw(340, 240, [...lines, P.circle(170, 120, S, { c: 2, fill: true })], "Streamlines parting around a circle and closing behind it");
      },
      cap: "Streamlines crowd together above and below, where the air moves fastest.",
      ex: {
        q: R`Wind of $10$ m/s meets a round chimney. How fast does the model say the air moves at the side of the chimney, and how far does the pressure drop? Take air density $1.2$ kg/m³.`,
        s: [R`Differentiate: $w'(z) = U\left(1 - \dfrac{a^2}{z^2}\right)$.`, R`The side is $z = ia$, where $z^2 = -a^2$. So $w' = 2U = 20$ m/s.`, R`Bernoulli's law gives the pressure change $\tfrac12\rho\left(U^2 - (2U)^2\right) = \tfrac12(1.2)(100 - 400) = -180$ Pa.`],
        a: R`$20$ m/s, with pressure $180$ Pa below the open wind`,
        v: () => { const U = 10, h = 1e-5, psi = (y) => U * (y - 1 / y), u = (psi(1 + h) - psi(1 - h)) / (2 * h); return [[u, 20], [0.5 * 1.2 * (U * U - u * u), -180]]; },
      },
      src: [["MIT OCW 18.04: Two-Dimensional Hydrodynamics", "https://ocw.mit.edu/courses/18-04-complex-variables-with-applications-spring-2018/resources/mit18_04s18_topic6/"], ["Fitzpatrick, Fluid Mechanics: Flow Past a Cylindrical Obstacle", "https://farside.ph.utexas.edu/teaching/336L/Fluidhtml/node74.html"]],
    },
    {
      id: "ac", title: "Alternating-current circuits", field: "em", uses: ["plane", "elementary"],
      tags: "impedance phasor capacitor inductor resistor voltage mains power electricity electronics reactance",
      sum: "Writing voltages as rotating complex numbers turns circuit equations into simple algebra.",
      what: [
        R`Mains voltage swings as a cosine. A coil responds to how fast the current changes and a capacitor to how fast the voltage changes. So current and voltage fall out of step, and the circuit obeys a differential equation.`,
        R`Write the voltage as the real part of $Ve^{i\omega t}$. Differentiating only multiplies by $i\omega$, so every part gets a complex **impedance**: $R$ for a resistor, $i\omega L$ for a coil, $\dfrac{1}{i\omega C}$ for a capacitor.`,
        R`Ohm's law $I = V/Z$ then works as usual. The modulus $|Z|$ gives the size of the current and the argument gives how far it is out of step.`,
      ],
      ex: {
        q: R`A $100\ \Omega$ resistor, a $0.5$ H coil and a $10\ \mu$F capacitor are in series on a $120$ V, $60$ Hz supply. Find the current.`,
        s: [R`$\omega = 2\pi\cdot60 \approx 377$ per second, so $\omega L \approx 188.5\ \Omega$ and $\dfrac{1}{\omega C}\approx 265.3\ \Omega$.`, R`$Z = 100 + i(188.5 - 265.3) = 100 - 76.8i$, and $|Z| = \sqrt{100^2 + 76.8^2}\approx 126.1\ \Omega$.`, R`The current is $120/126.1\approx 0.952$ A. Since $\arg Z \approx -37.5^\circ$, it runs $37.5^\circ$ ahead of the voltage.`],
        a: R`About $0.952$ A, leading the voltage by $37.5^\circ$`,
        v: () => { const w = 2 * Math.PI * 60, X = w * 0.5 - 1 / (w * 1e-5); return [[w, 377], [w * 0.5, 188.5], [1 / (w * 1e-5), 265.3], [X, -76.8], [Math.hypot(100, X), 126.1], [120 / Math.hypot(100, X), 0.952], [(Math.atan2(X, 100) * 180) / Math.PI, -37.5]]; },
      },
      src: [["Feynman Lectures II, ch. 22: AC Circuits", "https://www.feynmanlectures.caltech.edu/II_22.html"]],
    },
  ]);

  /* number helpers for the checks and figures */
  const bestX = (f, a, b) => { for (let i = 0; i < 200; i++) { const p = a + (b - a) / 3, q = b - (b - a) / 3; if (f(p) < f(q)) b = q; else a = p; } return (a + b) / 2; };
  const rootOf = (f, a, b) => { let fa = f(a); for (let i = 0; i < 200; i++) { const m = (a + b) / 2, g = f(m); if (g < 0 === fa < 0) { a = m; fa = g; } else b = m; } return (a + b) / 2; };
  const rk4 = (f, y, h, n) => { const out = [y]; for (let i = 0; i < n; i++) { const go = (k, s) => y.map((v, j) => v + s * k[j]), a = f(y), b = f(go(a, h / 2)), c = f(go(b, h / 2)), d = f(go(c, h)); y = y.map((v, j) => v + (h / 6) * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); out.push(y); } return out; };
  const along = (pts, h) => (x) => { const i = Math.min(pts.length - 2, Math.max(0, Math.floor(x / h))), u = x / h - i; return pts[i] * (1 - u) + pts[i + 1] * u; };
  const deg = Math.PI / 180;

  MQ.sci("calc1", [
    {
      id: "refraction", title: "Why light bends in water", field: "waves", uses: ["optimize", "chain"],
      tags: "refraction snell law fermat least time refractive index lens glass ray swimming pool straw angle",
      sum: "Setting the derivative of travel time to zero gives the angle at which light bends.",
      what: [
        R`A straw in a glass of water looks broken because light changes direction at the surface. Light travels at $v_1 = 3.00\times10^8$ m/s in air but only $v_2 = v_1/1.33$ in water.`,
        R`Fermat's principle says a ray takes a path whose travel time is stationary, here a minimum. If the ray crosses the surface at position $x$, the time is $$T(x) = \frac{\sqrt{a^2 + x^2}}{v_1} + \frac{\sqrt{b^2 + (d-x)^2}}{v_2}.$$`,
        R`By the chain rule, each square root differentiates to the sine of the angle between the ray and the vertical. So $T'(x) = 0$ says $$\frac{\sin\theta_1}{v_1} = \frac{\sin\theta_2}{v_2},$$ which is **Snell's law**. Opticians use it to shape lenses.`,
      ],
      fig: () => {
        const s = Math.sin(50 * deg) / 1.33, t2 = Math.asin(s), X = 165, Y = 115, x1 = X - 95 * Math.tan(50 * deg), x2 = X + 95 * Math.tan(t2);
        return fig.draw(340, 230, [P.rect(10, Y, 320, 105, { c: 1, fill: true, w: 1 }), P.line(X, 12, X, 218, { c: 0, dash: true, w: 1.2 }), P.arrow(x1, Y - 95, X, Y, { c: 2, w: 2.6 }), P.arrow(X, Y, x2, Y + 95, { c: 2, w: 2.6 }), P.arc(X, Y, 44, 90, 140, { c: 3, label: "θ_1" }), P.arc(X, Y, 48, 270, 270 + t2 / deg, { c: 3, label: "θ_2" }), P.text(285, 98, "air"), P.text(285, 134, "water")], "A light ray bending towards the vertical as it enters water");
      },
      cap: "By bending, the ray shortens its path in the water, where it is slower.",
      ex: {
        q: R`Light hits a still pool at $40^\circ$ to the vertical. At what angle does it travel under water?`,
        s: [R`From $T'(x) = 0$: $\sin\theta_2 = \dfrac{v_2}{v_1}\sin\theta_1 = \dfrac{\sin 40^\circ}{1.33}$.`, R`This is $\dfrac{0.643}{1.33}\approx 0.483$.`, R`So $\theta_2 = \arcsin 0.483\approx 28.9^\circ$. The second derivative of $T$ is positive for every $x$, so this path really is the quickest one.`],
        a: R`About $28.9^\circ$ to the vertical`,
        v: () => { const d = Math.tan(40 * deg) + Math.tan(28.9 * deg), T = (x) => Math.hypot(1, x) + 1.33 * Math.hypot(1, d - x), x = bestX(T, 0, d); return [[Math.atan(x) / deg, 40], [Math.atan(d - x) / deg, 28.9], [Math.sin(40 * deg), 0.643], [Math.sin(40 * deg) / 1.33, 0.483]]; },
      },
      src: [["OpenStax University Physics 3, 1.3: Refraction", "https://openstax.org/books/university-physics-volume-3/pages/1-3-refraction"]],
    },
    {
      id: "electron-radius", title: "The size of a hydrogen atom", field: "quantum", uses: ["optimize", "rules"],
      tags: "quantum mechanics electron orbital bohr radius probability density ground state 1s wavefunction helium ion",
      sum: "An electron has no fixed orbit, but a derivative finds the distance where it is most likely to be.",
      what: [
        R`A hydrogen atom is one electron held by one proton. Quantum mechanics does not give the electron an orbit. It gives a probability for each distance $r$ from the proton.`,
        R`In the lowest energy state the chance of being near distance $r$, per unit distance, is $$P(r) = \frac{4r^2}{a^3}\,e^{-2r/a},\qquad a = 52.9\text{ pm},$$ where 1 pm is $10^{-12}$ m. The $r^2$ counts the growing room on a larger sphere, and the exponential is the pull of the proton.`,
        R`The product rule gives $P'(r) = \dfrac{8r}{a^3}\left(1 - \dfrac{r}{a}\right)e^{-2r/a}$. It changes from positive to negative at $r = a$, so $a$, the **Bohr radius**, is the most likely distance.`,
      ],
      fig: () => fig.plot({ x: [0, 5], y: [0, 0.65], nonum: true, fns: [{ f: (r) => 4 * r * r * Math.exp(-2 * r), c: 1 }], segs: [[1, 0, 1, 0.541, { c: 2, dash: true }]], pts: [[1, 0.541, "r = a", { dx: 24, dy: -6 }]], labels: [[4.5, 0.05, "r"], [0.45, 0.61, "P(r)"]], alt: "Probability against distance, with its peak at the Bohr radius" }),
      cap: "The chance of finding the electron at each distance from the proton.",
      ex: {
        q: R`A helium ion He$^+$ also has one electron, but its nucleus has twice the charge, so $P(r) = Cr^2e^{-4r/a}$ for a constant $C$. What is the most likely distance now?`,
        s: [R`Product rule: $P'(r) = C\left(2r - \dfrac{4r^2}{a}\right)e^{-4r/a} = 2Cr\left(1 - \dfrac{2r}{a}\right)e^{-4r/a}$.`, R`For $r > 0$ this is zero only at $r = \dfrac a2$, and it changes from positive to negative there, so it is the maximum.`, R`With $a = 52.9$ pm, $r\approx 26.5$ pm. Twice the charge pulls the electron in to half the distance.`],
        a: R`$r = \dfrac a2\approx 26.5$ pm`,
        v: () => [[bestX((r) => -r * r * Math.exp((-4 * r) / 52.9), 1, 200), 26.5], [bestX((r) => -r * r * Math.exp((-2 * r) / 52.9), 1, 300), 52.9]],
      },
      src: [["OpenStax University Physics 3, 8.1: The Hydrogen Atom", "https://openstax.org/books/university-physics-volume-3/pages/8-1-the-hydrogen-atom"]],
    },
    {
      id: "artery", title: "Blood flow in a narrowing artery", field: "fluids", uses: ["related", "chain"],
      tags: "poiseuille viscosity heart disease atherosclerosis vessel radius pressure pipe medicine circulation stenosis",
      sum: "Flow depends on the fourth power of the radius, so a 1% narrowing costs about 4% of the flow.",
      what: [
        R`Blood moves slowly and smoothly in small arteries, with layers sliding past each other. For steady smooth flow through a round tube, Poiseuille's law gives the volume per second: $$Q = \frac{\pi\,\Delta p\,r^4}{8\mu L}.$$`,
        R`Here $r$ is the radius, $L$ the length, $\Delta p$ the pressure difference between the ends and $\mu$ the viscosity, a measure of how thick the liquid is. Real arteries stretch and the flow pulses, so this is an approximation.`,
        R`Keep everything but $r$ fixed. Then $dQ = 4\,\dfrac{Q}{r}\,dr$, so $$\frac{dQ}{Q} = 4\,\frac{dr}{r}.$$ A small percentage change in radius becomes four times that percentage change in flow. If $r$ changes over time, the chain rule turns this into related rates.`,
      ],
      fig: () => fig.plot({ x: [0, 1.1], y: [0, 1.2], step: [0.2, 0.2], fns: [{ f: (r) => r ** 4, c: 1, from: 0 }, { f: (r) => 1 + 4 * (r - 1), c: 2, dash: true, from: 0.75 }], pts: [[1, 1, "", { c: 3 }]], labels: [[0.5, 0.2, "r⁴", { c: 1 }], [0.96, 0.4, "tangent", { c: 2 }], [0.32, 1.1, "flow / healthy flow"]], alt: "The fourth power curve and its tangent line at 1" }),
      cap: "Flow against radius, both as fractions of the healthy value. The slope at the right is 4.",
      ex: {
        q: R`An artery of radius $2.0$ mm carries $4.0$ mL/s. Deposits shrink its radius by $0.05$ mm per year. How fast is the flow falling at first? Then estimate the loss when the radius is down by 5%.`,
        s: [R`Related rates: $\dfrac{dQ}{dt} = \dfrac{4Q}{r}\cdot\dfrac{dr}{dt} = \dfrac{4(4.0)}{2.0}(-0.05) = -0.4$ mL/s per year.`, R`Linear approximation: $\dfrac{dQ}{Q} \approx 4(-5\%) = -20\%$.`, R`Exactly, $0.95^4\approx 0.815$, a loss of $18.5\%$. The tangent line overstates it slightly because $r^4$ is concave up.`],
        a: R`Falling by $0.4$ mL/s each year. A 5% narrowing costs about 20% of the flow.`,
        v: () => { const Q = (r) => 4 * (r / 2) ** 4; return [[num.d((t) => Q(2 - 0.05 * t), 0), -0.4], [num.d((u) => (1 + u) ** 4, 0) * -5, -20], [0.95 ** 4, 0.815], [(1 - 0.95 ** 4) * 100, 18.5]]; },
      },
      src: [["OpenStax University Physics 1, 14.7: Viscosity and Turbulence", "https://openstax.org/books/university-physics-volume-1/pages/14-7-viscosity-and-turbulence"]],
    },
    {
      id: "drug-peak", title: "When a pill reaches full strength", field: "medicine", uses: ["extrema", "chain"],
      tags: "pharmacokinetics drug dose concentration blood plasma absorption elimination half-life tmax cmax tablet pharmacology",
      sum: "A drug level rises then falls, and its peak is where absorption and removal balance.",
      what: [
        R`A swallowed drug enters the blood from the gut while the liver and kidneys remove it. If both happen at rates proportional to the amount waiting, the concentration after $t$ hours is $$C(t) = A\left(e^{-kt} - e^{-at}\right).$$`,
        R`Here $a$ is the absorption rate, $k$ the removal rate (both per hour, with $a > k$), and $A$ depends on the dose and the body. This treats the body as one well-mixed tank, which is a rough but widely used model.`,
        R`$C'(t) = A\left(ae^{-at} - ke^{-kt}\right)$ is the rate in minus the rate out. It is zero once, at $$t_{\max} = \frac{\ln(a/k)}{a-k}.$$ The dose only appears in $A$, so doubling the dose doubles the peak but does not move it.`,
      ],
      fig: () => { const C = (t) => 10 * (Math.exp(-0.2 * t) - Math.exp(-1.2 * t)); return fig.plot({ x: [0, 12], y: [0, 7.4], step: [2, 2], fns: [{ f: C, c: 1 }], segs: [[1.792, 0, 1.792, C(1.792), { c: 2, dash: true }]], pts: [[1.792, C(1.792), "peak", { dx: 4 }]], labels: [[9.4, 3.2, "mg/L against hours"]], alt: "Drug concentration rising to a peak and then decaying" }); },
      cap: R`Concentration with $A = 10$ mg/L, $a = 1.2$ and $k = 0.2$ per hour.`,
      ex: {
        q: R`A drug has $A = 10$ mg/L, $a = 1.2$ per hour and $k = 0.2$ per hour. When is the level highest, and how high is it?`,
        s: [R`$C'(t) = 0$ gives $1.2e^{-1.2t} = 0.2e^{-0.2t}$, so $e^{t} = 6$ and $t = \ln 6\approx 1.79$ hours.`, R`$C'$ is positive before this time and negative after it, so it is the maximum.`, R`$C(\ln 6) = 10\left(6^{-0.2} - 6^{-1.2}\right)\approx 10(0.699 - 0.116) \approx 5.82$ mg/L.`],
        a: R`$5.82$ mg/L, about $1.79$ hours after the pill`,
        v: () => { const C = (t) => 10 * (Math.exp(-0.2 * t) - Math.exp(-1.2 * t)), t = bestX((x) => -C(x), 0, 12); return [[t, 1.79], [C(t), 5.82], [6 ** -0.2, 0.699], [6 ** -1.2, 0.116]]; },
      },
      src: [["Weiss: Is the One-Compartment Model with First Order Absorption a Useful Approximation?", "https://link.springer.com/article/10.1007/s11095-023-03582-1"]],
    },
    {
      id: "inertial", title: "Finding position without GPS", field: "mechanics", uses: ["integrals", "defderiv"],
      tags: "accelerometer inertial navigation velocity acceleration displacement newton motion submarine phone rocket dead reckoning drift sensor",
      sum: "Integrating measured acceleration twice tells a submarine or rocket how far it has moved.",
      what: [
        R`Submarines, rockets and phones carry accelerometers, small sensors that measure acceleration. They need no outside signal, so they work under water or in a tunnel. The pull of gravity is subtracted from the reading.`,
        R`Acceleration is the derivative of velocity, and velocity is the derivative of position. The Fundamental Theorem of Calculus runs both backwards: $$v(t) = v_0 + \int_0^t a(s)\,ds,\qquad x(t) = x_0 + \int_0^t v(s)\,ds.$$`,
        R`The starting values $v_0$ and $x_0$ are the constants of integration and must be known separately. Errors are integrated too. A steady sensor error $b$ becomes a position error $\tfrac12bt^2$, which is why these systems need a fresh fix now and then.`,
      ],
      fig: () => fig.plot({ x: [0, 4.3], y: [0, 13.5], step: [1, 2], area: [{ f: (t) => 6 * t - 0.75 * t * t, a: 0, b: 4, c: 1 }], fns: [{ f: (t) => 6 * t - 0.75 * t * t, c: 1, to: 4 }], labels: [[2.6, 3.4, "area = 32 m"], [1.1, 9.6, "v(t)", { c: 1 }]], alt: "Speed against time with the area under the curve shaded" }),
      cap: "Speed in m/s against seconds. The area under the speed curve is the distance moved.",
      ex: {
        q: R`In a tunnel, a car starting from rest records $a(t) = 6 - 1.5t$ m/s² for 4 seconds. How fast is it going and how far has it moved? If the sensor always reads $0.02$ m/s² too high, how wrong is the position after one minute?`,
        s: [R`$v(t) = \displaystyle\int_0^t (6 - 1.5s)\,ds = 6t - 0.75t^2$, so $v(4) = 24 - 12 = 12$ m/s.`, R`$x(4) = \displaystyle\int_0^4 \left(6t - 0.75t^2\right)dt = \left[3t^2 - 0.25t^3\right]_0^4 = 48 - 16 = 32$ m.`, R`The error integrates to $\tfrac12(0.02)(60)^2 = 36$ m.`],
        a: R`$12$ m/s after $32$ m. The sensor error grows to $36$ m in a minute.`,
        v: () => { const v = (t) => num.int((s) => 6 - 1.5 * s, 0, t); return [[v(4), 12], [num.int(v, 0, 4), 32], [num.int((t) => 0.02 * t, 0, 60), 36]]; },
      },
      src: [["Woodman (Cambridge): An Introduction to Inertial Navigation", "https://www.cl.cam.ac.uk/techreports/UCAM-CL-TR-696.html"], ["OpenStax University Physics 1, 3.6: Finding Velocity and Displacement from Acceleration", "https://openstax.org/books/university-physics-volume-1/pages/3-6-finding-velocity-and-displacement-from-acceleration"]],
    },
  ]);

  MQ.sci("calc2", [
    {
      id: "blackbody", title: "The total glow of a hot star", field: "quantum", uses: ["seqser", "improper", "subparts"],
      tags: "blackbody radiation planck law stefan boltzmann photon quantum theory origin sun temperature heat infrared ultraviolet catastrophe",
      sum: "Planck's quantum law gives a finite glow, found with a geometric series and integration by parts.",
      what: [
        R`Everything hot gives off light. Classical physics says the glow at high frequencies should grow without limit. In 1900 Planck found a formula that works, by letting hot matter trade energy with light only in packets of size $h\nu$, where $\nu$ is the frequency. This began quantum physics.`,
        R`Adding his formula over all frequencies, with $x = h\nu/k_BT$, gives the power leaving each square metre of a perfectly black surface at temperature $T$: $$S = \frac{2\pi k_B^4T^4}{h^3c^2}\int_0^\infty\frac{x^3}{e^x - 1}\,dx.$$`,
        R`The improper integral yields to a series. Since $\dfrac{1}{e^x-1} = \displaystyle\sum_{n\ge1}e^{-nx}$ and parts give $\displaystyle\int_0^\infty x^3e^{-nx}dx = \frac{6}{n^4}$, its value is $6\displaystyle\sum\frac1{n^4} = \frac{\pi^4}{15}$.`,
        R`So $S = \sigma T^4$ with $\sigma = 5.67\times10^{-8}$ W/m²K⁴. Twice as hot means sixteen times as bright.`,
      ],
      fig: () => fig.plot({ x: [0, 10], y: [0, 1.7], step: [2, 0.5], area: [{ f: (x) => (x < 1e-6 ? 0 : x ** 3 / (Math.exp(x) - 1)), a: 0, b: 10, c: 1 }], fns: [{ f: (x) => (x < 1e-6 ? 0 : x ** 3 / (Math.exp(x) - 1)), c: 1 }], labels: [[3.1, 0.6, "area = π⁴/15"], [7.6, 1.2, "x = hν / kT"]], alt: "Planck's curve with the finite area under it shaded" }),
      cap: "Planck's curve falls fast at high frequency, so the total area is finite.",
      ex: {
        q: R`Estimate the integral from the first five terms of its series. Then use $\sigma T^4$ to find the power leaving each square metre of the Sun, at $T = 5772$ K.`,
        s: [R`$6\left(1 + \tfrac1{16} + \tfrac1{81} + \tfrac1{256} + \tfrac1{625}\right)\approx 6.482$.`, R`The tail is below $6\displaystyle\int_5^\infty\frac{dx}{x^4} = \frac{2}{125} = 0.016$. The exact value $\pi^4/15\approx 6.494$ fits.`, R`$S = 5.67\times10^{-8}\times5772^4\approx 6.29\times10^7$ W/m². Each square metre gives 63 megawatts.`],
        a: R`The integral is about $6.48$, and $S\approx 6.29\times10^7$ W/m²`,
        v: () => { const I = num.int((x) => (x < 1e-6 ? 0 : x ** 3 / Math.expm1(x)), 0, 60), k = 1.380649e-23, h = 6.62607e-34, c = 2.99792e8, sg = (2 * Math.PI * k ** 4 * I) / (h ** 3 * c * c); return [[6 * num.sum((n) => n ** -4, 1, 5), 6.482, 1e-3], [I, 6.494, 1e-3], [2 / 125, 0.016], [sg, 5.67e-8], [sg * 5772 ** 4, 6.29e7], [(sg * 5772 ** 4) / 1e6, 63]]; },
      },
      src: [["OpenStax University Physics 3, 6.1: Blackbody Radiation", "https://openstax.org/books/university-physics-volume-3/pages/6-1-blackbody-radiation"]],
    },
    {
      id: "pendulum", title: "Why a wide pendulum swing is slow", field: "mechanics", uses: ["taylor", "trigint"],
      tags: "pendulum clock period oscillation elliptic integral binomial series gravity timekeeping amplitude angle",
      sum: "A binomial series turns an impossible integral into the error of a pendulum clock.",
      what: [
        R`Schoolbooks say a pendulum of length $L$ has period $T_0 = 2\pi\sqrt{L/g}$ whatever its swing. That is only true for tiny swings. Energy conservation gives the exact period, ignoring friction: $$T = 4\sqrt{\frac Lg}\int_0^{\pi/2}\frac{du}{\sqrt{1 - k^2\sin^2u}}.$$`,
        R`Here $k = \sin(\theta_0/2)$ and $\theta_0$ is the largest angle from the vertical. This **elliptic integral** has no antiderivative in terms of ordinary functions.`,
        R`So expand it: $(1-w)^{-1/2} = 1 + \tfrac12w + \tfrac38w^2 + \cdots$ with $w = k^2\sin^2u$. Integrating powers of sine term by term gives $$T = T_0\left(1 + \frac{k^2}{4} + \frac{9k^4}{64} + \cdots\right).$$ Two or three terms are enough for a clock.`,
      ],
      fig: () => fig.draw(320, 210, [P.line(60, 22, 260, 22, { w: 3 }), P.line(160, 22, 160, 182, { dash: true, w: 1.2 }), P.line(160, 22, 160 + 160 * Math.sin(35 * deg), 22 + 160 * Math.cos(35 * deg), { c: 1, w: 2.2 }), P.arc(160, 22, 160, 235, 305, { c: 0, dash: true }), P.arc(160, 22, 54, 270, 305, { c: 2, label: "θ_0" }), P.dot(160 + 160 * Math.sin(35 * deg), 22 + 160 * Math.cos(35 * deg), "", { c: 1, r: 10 }), P.text(222, 76, "L", { c: 1 })], "A pendulum at its largest angle from the vertical"),
      cap: R`The period depends slightly on the largest angle $\theta_0$.`,
      ex: {
        q: R`A clock keeps time with tiny swings of a $1.00$ m pendulum. Someone sets it swinging $20^\circ$ each side. How much longer is each swing, and how much time does the clock lose in a day? Take $g = 9.81$ m/s².`,
        s: [R`$T_0 = 2\pi\sqrt{1.00/9.81}\approx 2.006$ s.`, R`$k = \sin 10^\circ\approx 0.1736$, so $\dfrac{k^2}{4}\approx 0.00754$ and $\dfrac{9k^4}{64}\approx 0.00013$. The factor is about $1.00767$.`, R`So $T\approx 2.022$ s. The clock ticks slow by a fraction $1 - \dfrac1{1.00767}\approx 0.0076$, which over $86\,400$ s is about $658$ s.`],
        a: R`$T\approx 2.022$ s, and the clock loses about 11 minutes a day`,
        v: () => { const k = Math.sin(10 * deg), T0 = 2 * Math.PI * Math.sqrt(1 / 9.81), F = (2 / Math.PI) * num.int((u) => 1 / Math.sqrt(1 - (k * Math.sin(u)) ** 2), 0, Math.PI / 2), lost = 86400 * (1 - 1 / F); return [[T0, 2.006, 1e-3], [k, 0.1736], [(k * k) / 4, 0.00754], [(9 * k ** 4) / 64, 0.00013, 0.03], [F, 1.00767, 1e-5], [T0 * F, 2.022, 1e-3], [lost, 658], [lost / 60, 11]]; },
      },
      src: [["Lima and Arun: The period of a pendulum beyond the small-angle regime", "https://arxiv.org/abs/physics/0510206"], ["OpenStax University Physics 1, 15.4: Pendulums", "https://openstax.org/books/university-physics-volume-1/pages/15-4-pendulums"]],
    },
    {
      id: "escape", title: "Escaping a planet's gravity", field: "space", uses: ["improper", "areavol"],
      tags: "escape velocity rocket launch moon gravity newton inverse square kinetic energy work",
      sum: "The work to climb infinitely far is a convergent improper integral, so a finite speed is enough.",
      what: [
        R`A planet's pull never quite stops, however far you go. Yet a fast enough throw never falls back. The reason is the convergence of an improper integral.`,
        R`Newton's law says a planet of mass $M$ pulls a mass $m$ at distance $r$ from its centre with force $GMm/r^2$. Lifting it from the surface $r = R$ to infinity takes work $$W = \int_R^\infty\frac{GMm}{r^2}\,dr = \lim_{b\to\infty}\left[-\frac{GMm}{r}\right]_R^b = \frac{GMm}{R}.$$`,
        R`Setting the starting kinetic energy $\tfrac12mv^2$ equal to $W$ gives the **escape speed** $v = \sqrt{2GM/R}$, the same for a pebble and a rocket. If gravity fell off like $1/r$, the integral would diverge and nothing could ever escape. Air resistance is ignored.`,
      ],
      fig: () => fig.plot({ x: [0, 8], y: [0, 1.15], nonum: true, area: [{ f: (x) => 1 / (x * x), a: 1, b: 8, c: 1 }], fns: [{ f: (x) => 1 / (x * x), c: 1, from: 1 }], segs: [[1, 0, 1, 1, { c: 2, dash: true }]], labels: [[1, 1.08, "r = R", { c: 2 }], [3.9, 0.27, "total work is finite"], [7.5, 0.1, "r"]], alt: "An inverse square force with the finite area beneath it shaded" }),
      cap: "Pull against distance. The shaded area runs on for ever but is finite.",
      ex: {
        q: R`Find the escape speed from the Moon, where $GM = 4.90\times10^{12}$ m³/s² and $R = 1.737\times10^6$ m. How much of that energy is used in the first $1737$ km of climb?`,
        s: [R`$v = \sqrt{\dfrac{2(4.90\times10^{12})}{1.737\times10^6}}\approx 2375$ m/s, about $2.4$ km/s.`, R`The first $1737$ km runs from $R$ to $2R$. Per kilogram this takes $\displaystyle\int_R^{2R}\frac{GM}{r^2}\,dr = \frac{GM}{R} - \frac{GM}{2R} = \frac{GM}{2R}$.`, R`That is exactly half of the total $\dfrac{GM}{R}\approx 2.82\times10^6$ J/kg.`],
        a: R`About $2.4$ km/s, and half the energy goes in the first $1737$ km`,
        v: () => { const G = 4.9e12, R0 = 1.737e6, W = num.int((s) => G, 0, 1 / R0) /* s = 1/r */, half = num.int((r) => G / (r * r), R0, 2 * R0); return [[Math.sqrt(2 * W), 2375], [Math.sqrt(2 * W) / 1000, 2.4, 0.02], [W, 2.82e6], [half / W, 0.5]]; },
      },
      src: [["OpenStax University Physics 1, 13.3: Gravitational Potential Energy and Total Energy", "https://openstax.org/books/university-physics-volume-1/pages/13-3-gravitational-potential-energy-and-total-energy"]],
    },
    {
      id: "reaction-time", title: "How long a reaction takes", field: "chem", uses: ["partial", "subparts"],
      tags: "chemical kinetics second order rate law concentration rate constant soap saponification ester hydroxide logarithm",
      sum: "When two chemicals must meet to react, partial fractions give the time needed.",
      what: [
        R`In many reactions one molecule of A must collide with one molecule of B. The rate is then proportional to both concentrations. This is called a second-order reaction.`,
        R`Start with concentrations $a$ and $b$, and let $x$ be the amount of each used up per litre. Then $$\frac{dx}{dt} = k(a-x)(b-x),\qquad\text{so}\qquad kt = \int_0^x\frac{du}{(a-u)(b-u)},$$ where $k$ is the measured rate constant at that temperature.`,
        R`If $a\ne b$, partial fractions split the integrand as $\dfrac{1}{a-b}\left(\dfrac{1}{b-u} - \dfrac{1}{a-u}\right)$. Integrating gives $$kt = \frac{1}{a-b}\ln\frac{b(a-x)}{a(b-x)}.$$ Chemists plot this logarithm against time. A straight line supports the second-order law, and its slope is $(a-b)k$.`,
      ],
      ex: {
        q: R`Ethyl acetate reacts with sodium hydroxide, a soap-making type of reaction, with $k\approx 0.11$ L/(mol s) at 25 °C. Start with $0.10$ mol/L of hydroxide and $0.05$ mol/L of ethyl acetate. How long until 90% of the ethyl acetate is gone?`,
        s: [R`Here $a = 0.10$, $b = 0.05$ and $x = 0.9(0.05) = 0.045$.`, R`$\ln\dfrac{b(a-x)}{a(b-x)} = \ln\dfrac{0.05(0.055)}{0.10(0.005)} = \ln 5.5\approx 1.705$.`, R`So $t = \dfrac{1.705}{0.11\times0.05}\approx 310$ s.`],
        a: R`About $310$ s, or 5 minutes`,
        v: () => { const t = num.int((u) => 1 / (0.11 * (0.1 - u) * (0.05 - u)), 0, 0.045); return [[t, 310], [t * 0.11 * 0.05, 1.705], [(0.05 * 0.055) / (0.1 * 0.005), 5.5], [t / 60, 5, 0.05]]; },
      },
      src: [["Chemistry LibreTexts, 2.8: Second-Order Reactions", "https://chem.libretexts.org/Bookshelves/Physical_and_Theoretical_Chemistry_Textbook_Maps/Supplemental_Modules_(Physical_and_Theoretical_Chemistry)/Kinetics/02%3A_Reaction_Rates/2.08%3A_Second-Order_Reactions"], ["OpenStax Chemistry 2e, 12.4: Integrated Rate Laws", "https://openstax.org/books/chemistry-2e/pages/12-4-integrated-rate-laws"]],
    },
    {
      id: "gps-clocks", title: "Relativity in GPS clocks", field: "relativity", uses: ["taylor"],
      tags: "time dilation einstein special general relativity satellite navigation lorentz factor binomial series atomic clock microseconds",
      sum: "A Taylor series gives the tiny clock errors that GPS has to correct for.",
      what: [
        R`A GPS receiver finds its place by timing radio signals from satellites. Light covers 300 m in a microsecond, so the satellite clocks must be right to billionths of a second.`,
        R`Einstein's theory says a clock moving at speed $v$ runs slow by the factor $\sqrt{1 - v^2/c^2}$. For a satellite $v^2/c^2$ is about $10^{-10}$, and an ordinary calculator loses most of the digits. The binomial series fixes this: $$\sqrt{1 - \frac{v^2}{c^2}} = 1 - \frac{v^2}{2c^2} - \frac{v^4}{8c^4} - \cdots$$`,
        R`The first correction is all that matters here, and the next term shows how little is lost by stopping. A second effect works the other way: clocks higher up in gravity run fast by about $\dfrac{GM}{c^2}\left(\dfrac1R - \dfrac1r\right)$, which is also a first-order Taylor term.`,
      ],
      ex: {
        q: R`GPS satellites move at $3874$ m/s. How many microseconds a day do their clocks lose from speed? Gravity makes them gain $45.7$ microseconds a day. If nobody corrected this, how far off would a distance read from a satellite's clock be after a day?`,
        s: [R`$\dfrac{v^2}{2c^2} = \dfrac{3874^2}{2(2.998\times10^8)^2}\approx 8.35\times10^{-11}$. Over $86\,400$ s this is $7.2$ microseconds.`, R`The next term, $v^4/8c^4\approx 3.5\times10^{-21}$, is far too small to matter.`, R`Net gain: $45.7 - 7.2 = 38.5$ microseconds a day. Times the speed of light, that is about $11.5$ km.`],
        a: R`They lose $7.2$ microseconds from speed. The net error in distance would grow by about $11.5$ km a day.`,
        v: () => { const c = 2.99792458e8, b = (3874 / c) ** 2, slow = b / (1 + Math.sqrt(1 - b)), g = (3.986e14 / (c * c)) * (1 / 6.371e6 - 1 / 2.6561e7) * 86400e6; return [[slow, 8.35e-11], [slow * 86400e6, 7.2], [(b * b) / 8, 3.5e-21], [g, 45.7], [g - slow * 86400e6, 38.5], [((g - slow * 86400e6) * 1e-6 * c) / 1000, 11.5]]; },
      },
      src: [["Ohio State: Real-World Relativity, the GPS Navigation System", "https://www.astronomy.ohio-state.edu/pogge.1/Ast162/Unit5/gps.html"]],
    },
  ]);

  MQ.sci("calc3", [
    {
      id: "maxwell", title: "Light from Maxwell's equations", field: "em", uses: ["surface", "lineint", "partials"],
      tags: "electromagnetic waves faraday ampere gauss curl divergence electric field magnetic field radio speed of light",
      sum: "Four statements about divergence and curl predict waves that move at the speed of light.",
      what: [
        R`Electric and magnetic fields are vector fields $\mathbf E$ and $\mathbf B$. Maxwell's equations say what their divergence and curl are. In empty space: $$\nabla\cdot\mathbf E = 0,\quad \nabla\times\mathbf E = -\frac{\partial\mathbf B}{\partial t},\quad \nabla\cdot\mathbf B = 0,\quad \nabla\times\mathbf B = \mu_0\varepsilon_0\frac{\partial\mathbf E}{\partial t}.$$`,
        R`Stokes' theorem turns the second one into Faraday's law: the line integral of $\mathbf E$ around a loop, which is a voltage, is minus the rate of change of magnetic flux through it. Electric generators rely on it. The divergence theorem turns $\nabla\cdot\mathbf B = 0$ into "no magnetic charge".`,
        R`A changing $\mathbf E$ makes a curl in $\mathbf B$, and the reverse, so a ripple can keep itself going. Its speed depends only on $\mu_0$ and $\varepsilon_0$, two constants measured with coils and charged plates.`,
      ],
      fig: () => {
        const it = [P.arrow(14, 120, 326, 120, { w: 1.4 })], e = [], b = [];
        for (let i = 0; i <= 120; i++) { const z = i / 120, s = Math.cos(4 * Math.PI * z); e.push([28 + 270 * z, 120 - 80 * s]); b.push([28 + 270 * z - 15 * s, 120 + 42 * s]); }
        for (let i = 0; i <= 120; i += 8) { it.push(P.line(28 + (270 * i) / 120, 120, ...e[i], { c: 1, w: 1 }), P.line(28 + (270 * i) / 120, 120, ...b[i], { c: 2, w: 1 })); }
        return fig.draw(340, 215, [...it, P.poly(e, { open: true, c: 1, w: 2.4 }), P.poly(b, { open: true, c: 2, w: 2.4 }), P.text(60, 40, "E", { c: 1 }), P.text(32, 178, "B", { c: 2 }), P.text(322, 106, "z")], "Electric and magnetic fields at right angles in a travelling wave");
      },
      cap: "In a light wave the two fields are at right angles to each other and to the motion.",
      ex: {
        q: R`Try $\mathbf E = E_0\cos(kz - \omega t)\,\mathbf i$ and $\mathbf B = B_0\cos(kz - \omega t)\,\mathbf j$. What speed $\omega/k$ do Maxwell's equations require? Use $\mu_0 = 1.2566\times10^{-6}$ and $\varepsilon_0 = 8.854\times10^{-12}$ in SI units.`,
        s: [R`$\nabla\times\mathbf E = \dfrac{\partial E_x}{\partial z}\mathbf j = -kE_0\sin(kz-\omega t)\,\mathbf j$, and $-\dfrac{\partial\mathbf B}{\partial t} = -\omega B_0\sin(kz-\omega t)\,\mathbf j$. So $kE_0 = \omega B_0$.`, R`$\nabla\times\mathbf B = -\dfrac{\partial B_y}{\partial z}\mathbf i = kB_0\sin(kz - \omega t)\,\mathbf i$, which must equal $\mu_0\varepsilon_0\,\omega E_0\sin(kz-\omega t)\,\mathbf i$. So $kB_0 = \mu_0\varepsilon_0\,\omega E_0$.`, R`Multiply the two: $k^2 = \mu_0\varepsilon_0\,\omega^2$, so $\dfrac\omega k = \dfrac{1}{\sqrt{\mu_0\varepsilon_0}}\approx 2.998\times10^8$ m/s. Both divergences are zero.`],
        a: R`$\dfrac{1}{\sqrt{\mu_0\varepsilon_0}}\approx 2.998\times10^8$ m/s, the speed of light`,
        v: () => [[1 / Math.sqrt(1.2566e-6 * 8.854e-12), 2.998e8, 1e-3], [299792458, 2.998e8, 1e-3]],
      },
      src: [["OpenStax University Physics 2, 16.1: Maxwell's Equations and Electromagnetic Waves", "https://openstax.org/books/university-physics-volume-2/pages/16-1-maxwells-equations-and-electromagnetic-waves"], ["OpenStax University Physics 2, 16.2: Plane Electromagnetic Waves", "https://openstax.org/books/university-physics-volume-2/pages/16-2-plane-electromagnetic-waves"]],
    },
    {
      id: "orbital", title: "The electron cloud in three dimensions", field: "quantum", uses: ["multint"],
      tags: "quantum mechanics hydrogen atom wavefunction orbital born rule probability density spherical coordinates schrodinger bohr radius",
      sum: "A triple integral of the squared wavefunction is the chance of finding an electron in a region.",
      what: [
        R`In quantum mechanics an electron is described by a **wavefunction** $\psi(x,y,z)$. Its squared size $|\psi|^2$ is a probability per unit volume, so the chance of finding the electron in a region $D$ is $$P(D) = \iiint_D|\psi|^2\,dV.$$`,
        R`For the lowest state of hydrogen, $|\psi|^2 = \dfrac{1}{\pi a^3}e^{-2\rho/a}$, where $\rho$ is the distance from the proton and $a = 52.9$ pm (1 pm is $10^{-12}$ m).`,
        R`The density depends only on $\rho$, so spherical coordinates fit. The volume element $\rho^2\sin\phi\,d\rho\,d\phi\,d\theta$ contributes $4\pi\rho^2$ after the angles. The density is greatest at the centre, yet there is little volume there, so the electron is rarely found very close to the proton.`,
      ],
      fig: () => {
        const it = []; let s = 7;
        const u = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
        for (let i = 0; i < 420; i++) { const d = -0.5 * Math.log(u() * u() * u()), z = 2 * u() - 1, t = 2 * Math.PI * u(), q = d * Math.sqrt(1 - z * z); const x = 160 + 34 * q * Math.cos(t), y = 112 - 34 * q * Math.sin(t); if (x > 8 && x < 312 && y > 8 && y < 216) it.push(P.dot(x, y, "", { c: 1, r: 1.5 })); }
        return fig.draw(320, 224, [...it, P.circle(160, 112, 34, { c: 2, w: 2.2 }), P.line(188, 92, 246, 52, { c: 2, w: 1.2 }), P.text(266, 44, "ρ = a", { c: 2 }), P.dot(160, 112, "", { c: 3, r: 4 })], "A cloud of dots thickest around the proton, with a circle at the Bohr radius");
      },
      cap: "Simulated positions, seen from one side. A third are inside the sphere of radius a. Other dots in the circle are in front of it or behind.",
      ex: {
        q: R`What is the chance that the electron in a hydrogen atom is within one Bohr radius $a$ of the proton?`,
        s: [R`$P = \displaystyle\int_0^{2\pi}\!\!\int_0^\pi\!\!\int_0^a\frac{e^{-2\rho/a}}{\pi a^3}\,\rho^2\sin\phi\,d\rho\,d\phi\,d\theta = \frac{4}{a^3}\int_0^a\rho^2e^{-2\rho/a}\,d\rho$.`, R`Put $s = 2\rho/a$: this is $\dfrac12\displaystyle\int_0^2 s^2e^{-s}\,ds = \frac12\Big[-(s^2 + 2s + 2)e^{-s}\Big]_0^2$.`, R`So $P = \tfrac12\left(2 - 10e^{-2}\right) = 1 - 5e^{-2}\approx 0.323$.`],
        a: R`$1 - 5e^{-2}\approx 32\%$`,
        v: () => [[4 * num.int((r) => r * r * Math.exp(-2 * r), 0, 1), 0.323], [1 - 5 * Math.exp(-2), 0.323]],
      },
      src: [["OpenStax University Physics 3, 8.1: The Hydrogen Atom", "https://openstax.org/books/university-physics-volume-3/pages/8-1-the-hydrogen-atom"]],
    },
    {
      id: "wind-map", title: "Reading wind from a pressure map", field: "earth", uses: ["gradient", "space"],
      tags: "weather isobars geostrophic coriolis force meteorology storm low pressure level curves forecast atmosphere",
      sum: "Wind blows along the level curves of pressure, at a speed set by the gradient.",
      what: [
        R`Weather maps draw isobars, which are level curves of the pressure $p(x,y)$. Air is pushed from high to low pressure, so the force on a cubic metre of air is $-\nabla p$, at right angles to the isobars.`,
        R`But the Earth turns, and moving air is deflected, to the right in the northern hemisphere. Over hundreds of kilometres and away from the ground, the two effects nearly cancel. With $\mathbf k$ pointing up, the balance is $$\mathbf v = \frac{1}{\rho f}\,\mathbf k\times\nabla p,\qquad f = 2\Omega\sin(\text{latitude}).$$`,
        R`Here $\rho$ is air density and $\Omega = 7.29\times10^{-5}$ per second is the Earth's spin. The cross product turns the gradient by a right angle, so wind runs **along** isobars with low pressure on its left. Isobars close together mean a large $|\nabla p|$ and strong wind.`,
      ],
      fig: () => {
        const it = [];
        [[92, 66], [70, 50], [49, 34], [28, 19]].forEach(([a, b]) => it.push(P.ellipse(165, 112, a, b, { c: 1, w: 1.8 })));
        return fig.draw(330, 224, [...it, P.text(165, 112, "low", { c: 1 }), P.arrow(257, 112, 257, 46, { c: 2, w: 3 }), P.arrow(257, 112, 314, 112, { c: 3, w: 2.4 }), P.text(286, 60, "wind", { c: 2 }), P.text(292, 128, "∇p", { c: 3 }), P.arrow(73, 112, 73, 172, { c: 2, w: 3 }), P.arrow(73, 112, 22, 112, { c: 3, w: 2.4 }), P.text(44, 160, "wind", { c: 2 }), P.text(40, 98, "∇p", { c: 3 })], "Isobars around a low with wind circling anticlockwise along them");
      },
      cap: "Isobars round a low in the northern hemisphere. The wind is at right angles to the gradient.",
      ex: {
        q: R`At $45^\circ$ north, isobars $4$ hPa ($400$ Pa) apart are $300$ km apart on the map. Air density is $1.2$ kg/m³. Estimate the wind speed.`,
        s: [R`Across the isobars, $|\nabla p|\approx\dfrac{400}{300\,000}\approx 1.33\times10^{-3}$ Pa/m.`, R`$f = 2(7.29\times10^{-5})\sin 45^\circ\approx 1.03\times10^{-4}$ per second.`, R`$|\mathbf v| = \dfrac{|\nabla p|}{\rho f} = \dfrac{1.33\times10^{-3}}{1.2(1.03\times10^{-4})}\approx 10.8$ m/s. Near the ground, friction slows the wind and turns it a little towards the low.`],
        a: R`About $10.8$ m/s, or $39$ km/h, along the isobars`,
        v: () => { const f = 2 * 7.29e-5 * Math.SQRT1_2, g = 400 / 3e5; return [[g, 1.33e-3], [f, 1.03e-4], [g / 1.2 / f, 10.8], [(g / 1.2 / f) * 3.6, 39]]; },
      },
      src: [["Penn State METEO 300, 10.8: A Closer Look at the Four Force Balances", "https://courses.ems.psu.edu/meteo300/node/735"]],
    },
    {
      id: "energy-sharing", title: "How molecules share out energy", field: "thermo", uses: ["optim", "partials"],
      tags: "boltzmann distribution entropy maximum lagrange multiplier temperature statistical mechanics partition function gibbs equilibrium",
      sum: "Temperature is the Lagrange multiplier that appears when entropy is made as large as possible.",
      what: [
        R`Molecules in a gas keep trading energy in collisions. Suppose each can have energy $E_1, E_2, \dots$ with probabilities $p_1, p_2, \dots$. Which probabilities does the gas settle into?`,
        R`The ones that can arise in the most ways. This means maximizing the entropy $S = -k_B\sum p_i\ln p_i$ subject to two constraints: $\sum p_i = 1$ and a fixed average energy $\sum p_iE_i = U$.`,
        R`Two constraints need two Lagrange multipliers, $\alpha$ and $\beta$. Setting each $\partial/\partial p_i$ of $\dfrac{S}{k_B} - \alpha\sum p_i - \beta\sum p_iE_i$ to zero gives $-\ln p_i - 1 - \alpha - \beta E_i = 0$, so $$p_i = \frac{e^{-\beta E_i}}{Z},\qquad Z = \sum_je^{-\beta E_j}.$$`,
        R`This is the **Boltzmann distribution**. The multiplier $\beta$ for the energy constraint is $1/k_BT$, where $T$ is the temperature. High energies are rare, and less rare when it is hot.`,
      ],
      fig: () => fig.bars(["0", "0.025", "0.050"], [0.665, 0.245, 0.09], { alt: "Probabilities 0.665, 0.245 and 0.090 for three energy levels" }),
      cap: "Share of molecules at each energy (in eV) when the temperature is 290 K.",
      ex: {
        q: R`A molecule has three states with energies $0$, $0.025$ and $0.050$ eV. At $290$ K, $k_BT = 0.025$ eV. What fraction of molecules is in each state?`,
        s: [R`With $\beta = 1/0.025 = 40$ per eV, the weights $e^{-\beta E}$ are $1$, $e^{-1}\approx 0.368$ and $e^{-2}\approx 0.135$.`, R`$Z = 1 + 0.368 + 0.135 = 1.503$.`, R`Divide by $Z$: $0.665$, $0.245$ and $0.090$. Any other split with the same average energy has lower entropy.`],
        a: R`$66.5\%$, $24.5\%$ and $9.0\%$`,
        v: () => { const w = [0, 0.025, 0.05].map((E) => Math.exp(-E / (8.617e-5 * 290))), Z = w[0] + w[1] + w[2], U = (w[1] * 0.025 + w[2] * 0.05) / Z, c = bestX((p) => { const b = U / 0.025 - 2 * p; return [1 - p - b, b, p].reduce((s, q) => s + q * Math.log(q), 0); }, 0.02, 0.2); return [[8.617e-5 * 290, 0.025], [Z, 1.503], [w[0] / Z, 0.665], [w[1] / Z, 0.245], [w[2] / Z, 0.09], [c, 0.09]]; },
      },
      src: [["Boltzmann's Work in Statistical Physics (Stanford Encyclopedia of Philosophy)", "https://plato.stanford.edu/entries/statphys-Boltzmann/"], ["Tong (Cambridge), Statistical Physics lecture notes, section 1.3", "https://www.damtp.cam.ac.uk/user/tong/statphys/statphys.pdf"]],
    },
    {
      id: "equal-areas", title: "Halley's comet and equal areas", field: "space", uses: ["curves", "space"],
      tags: "kepler second law planet orbit angular momentum cross product perihelion aphelion solar system gravity central force",
      sum: "Differentiating a cross product shows why a comet races past the Sun and crawls far away.",
      what: [
        R`Kepler found that the line from the Sun to a planet sweeps out equal areas in equal times. Vector calculus explains why in one line.`,
        R`Let $\mathbf r(t)$ be the position measured from the Sun. In a short time $dt$ the line sweeps a thin triangle of area $\tfrac12|\mathbf r\times\mathbf r'|\,dt$. By the product rule, $$\frac{d}{dt}\left(\mathbf r\times\mathbf r'\right) = \mathbf r'\times\mathbf r' + \mathbf r\times\mathbf r'' = \mathbf 0.$$`,
        R`The first term is zero for any vector. The second is zero because gravity pulls along $\mathbf r$, so $\mathbf r''$ is parallel to $\mathbf r$. So $\mathbf r\times\mathbf r'$ is constant. Its size gives equal areas, and its fixed direction means the orbit stays in one plane. The strength of the force doesn't matter, only its direction.`,
      ],
      fig: () => {
        const a = 140, e = 0.75, b = a * Math.sqrt(1 - e * e), cx = 170, cy = 112, sun = [cx + a * e, cy], at = (M) => { let E = M; for (let i = 0; i < 80; i++) E = M + e * Math.sin(E); return [cx + a * Math.cos(E), cy - b * Math.sin(E)]; };
        const wedge = (m0, m1, c) => P.poly([sun, ...Array.from({ length: 31 }, (_, i) => at(m0 + ((m1 - m0) * i) / 30))], { c, fill: true, w: 1.4 });
        return fig.draw(340, 224, [P.ellipse(cx, cy, a, b, { c: 1, w: 2.2 }), wedge(-0.3, 0.3, 2), wedge(Math.PI - 0.3, Math.PI + 0.3, 3), P.dot(...sun, "", { c: 2, r: 7 }), P.text(sun[0] - 4, cy - 24, "Sun"), P.text(84, 58, "slow", { c: 3 }), P.text(322, 50, "fast", { c: 2 })], "An ellipse with two sectors of equal area from the Sun");
      },
      cap: "Both shaded sectors take the same time and have the same area. Halley's real orbit is far narrower.",
      ex: {
        q: R`Halley's comet passes the Sun at $0.586$ au (1 au is the Earth's distance from the Sun) moving at $54.6$ km/s. Its farthest point is $35.1$ au away. How fast does it move there?`,
        s: [R`At the nearest and farthest points, $\mathbf r$ and $\mathbf r'$ are at right angles, so $|\mathbf r\times\mathbf r'| = rv$.`, R`This is constant, so $0.586(54.6) = 35.1\,v$.`, R`$v = \dfrac{32.0}{35.1}\approx 0.91$ km/s, sixty times slower.`],
        a: R`About $0.91$ km/s`,
        v: () => { const q = 0.586, Q = 35.1, a = (q + Q) / 2, vv = (r) => 29.785 * Math.sqrt(2 / r - 1 / a); return [[vv(q), 54.6], [vv(Q), 0.91], [q * 54.6, 32], [vv(q) / vv(Q), 60]]; },
      },
      src: [["OpenStax University Physics 1, 13.5: Kepler's Laws of Planetary Motion", "https://openstax.org/books/university-physics-volume-1/pages/13-5-keplers-laws-of-planetary-motion"]],
    },
  ]);

  MQ.sci("linear", [
    {
      id: "spin", title: "Measuring an electron's spin", field: "quantum", uses: ["eigen", "inner", "canonical"],
      tags: "quantum mechanics two level system qubit hermitian matrix eigenvalue eigenvector state vector superposition stern gerlach pauli observable",
      sum: "Quantum states are vectors, measurements are matrices, and results are eigenvalues.",
      what: [
        R`An electron acts like a tiny magnet. Stern and Gerlach sent silver atoms, each with one unpaired electron, through an uneven magnetic field. Every atom was pushed fully up or fully down along the field, never in between.`,
        R`Its state is a unit vector in $\C^2$. Each measurement is a matrix equal to its own conjugate transpose. The only possible results are its **eigenvalues**. For spin along $z$ and along $x$: $$S_z = \frac\hbar2\begin{pmatrix}1&0\\0&-1\end{pmatrix},\qquad S_x = \frac\hbar2\begin{pmatrix}0&1\\1&0\end{pmatrix}.$$ Both have eigenvalues $\pm\hbar/2$.`,
        R`The spectral theorem says the unit eigenvectors form an orthonormal basis. Expand the state in that basis, and the chance of each result is the squared size of its coefficient. Those squares add to 1 because the state is a unit vector.`,
        R`$S_x$ and $S_z$ have no eigenvector in common. An electron with a definite $z$ spin has no definite $x$ spin.`,
      ],
      fig: () => fig.plot({ x: [-0.9, 1.25], y: [-0.85, 1.15], equal: true, nonum: true, w: 320, par: [{ x: (t) => Math.cos(t), y: (t) => Math.sin(t), t: [0, 2 * Math.PI], c: 0, dash: true }], segs: [[0, 0, Math.SQRT1_2, Math.SQRT1_2, { c: 1, arrow: true }], [0, 0, Math.SQRT1_2, -Math.SQRT1_2, { c: 1, arrow: true }], [0, 0, Math.cos(Math.PI / 6), 0.5, { c: 2, arrow: true, w: 3 }], [Math.cos(Math.PI / 6), 0.5, 0.683, 0.683, { c: 3, dash: true }]], labels: [[0.78, 0.9, "x₊", { c: 1 }], [0.84, -0.78, "x₋", { c: 1 }], [1.04, 0.55, "state", { c: 2 }]], alt: "A state vector projected onto the eigenvectors of the x spin matrix" }),
      cap: R`The chance of each result is the squared length of the projection onto its eigenvector.`,
      ex: {
        q: R`An electron is in the state $\mathbf v = \left(\tfrac{\sqrt3}{2}, \tfrac12\right)$, written in the $S_z$ basis. What is the chance of "up" along $z$? Along $x$?`,
        s: [R`For $z$, "up" has eigenvector $(1,0)$, so the chance is $\left(\tfrac{\sqrt3}2\right)^2 = 0.75$.`, R`For $x$, solve $\begin{pmatrix}0&1\\1&0\end{pmatrix}\mathbf u = \mathbf u$. The unit eigenvector is $\mathbf u = \tfrac{1}{\sqrt2}(1,1)$.`, R`The coefficient is $\langle\mathbf u,\mathbf v\rangle = \dfrac{\sqrt3+1}{2\sqrt2}\approx 0.966$, and its square is $\tfrac12 + \tfrac{\sqrt3}{4}\approx 0.933$.`],
        a: R`$75\%$ along $z$ and about $93.3\%$ along $x$`,
        v: () => [[Math.cos(30 * deg) ** 2, 0.75], [Math.cos(15 * deg), 0.966], [(1 + Math.sin(60 * deg)) / 2, 0.933]],
      },
      src: [["OpenStax University Physics 3, 8.3: Electron Spin", "https://openstax.org/books/university-physics-volume-3/pages/8-3-electron-spin"], ["Fitzpatrick, Quantum Mechanics: Measurement", "https://farside.ph.utexas.edu/teaching/qmech/Quantum/node41.html"]],
    },
    {
      id: "co2-modes", title: "How carbon dioxide vibrates", field: "chem", uses: ["eigen", "canonical"],
      tags: "normal modes molecule vibration symmetric antisymmetric stretch infrared greenhouse gas climate spectroscopy springs coupled oscillators carbon oxygen bond frequency",
      sum: "The eigenvectors of a 3 by 3 matrix are the ways a molecule can ring.",
      what: [
        R`Carbon dioxide is a row of three atoms, O-C-O, joined by stiff bonds. Model the bonds as equal springs of stiffness $k$. Let $x_1, x_2, x_3$ be small movements along the row. Newton's law gives $\mathbf x'' = -K\mathbf x$ with $$K = \begin{pmatrix}k/m&-k/m&0\\-k/M&2k/M&-k/M\\0&-k/m&k/m\end{pmatrix},$$ where $m$ and $M$ are the masses of oxygen and carbon.`,
        R`If $K\mathbf v = \lambda\mathbf v$, then $\mathbf x = \mathbf v\cos(\sqrt\lambda\,t)$ solves it: all atoms move in step at one frequency. These are **normal modes**. They form a basis, so every motion along the row is a mix of them.`,
        R`$(1,1,1)$ has $\lambda = 0$: the whole molecule drifts. $(1,0,-1)$ is the even stretch. $(1,-2m/M,1)$ is the lopsided stretch. Only lopsided motions, and the bending ones left out here, throw the electric charge off balance, so only they absorb infrared radiation.`,
      ],
      fig: () => {
        const row = (y, d, t) => [P.line(90, y, 250, y, { w: 3 }), P.circle(90, y, 17, { c: 2, fill: true }), P.circle(170, y, 14, { c: 1, fill: true }), P.circle(250, y, 17, { c: 2, fill: true }), P.text(90, y, "O"), P.text(170, y, "C"), P.text(250, y, "O"), ...d.map((v, i) => (v ? P.arrow([90, 170, 250][i], y + 27, [90, 170, 250][i] + v, y + 27, { c: 3, w: 2.4 }) : "")), P.text(170, y - 32, t)];
        return fig.draw(340, 220, [...row(58, [-32, 0, 32], "even stretch"), ...row(158, [20, -53, 20], "lopsided stretch")], "Two stretching modes of carbon dioxide with arrows on the atoms");
      },
      cap: "Two eigenvectors, drawn as arrows on the atoms.",
      ex: {
        q: R`Take masses $m = 16$ for oxygen and $M = 12$ for carbon. Find the nonzero eigenvalues of $K$ and the ratio of the two stretching frequencies.`,
        s: [R`$K(1,0,-1)^T = \dfrac km(1,0,-1)^T$, so $\lambda_1 = \dfrac km$.`, R`The trace is $\dfrac{2k}{m} + \dfrac{2k}{M}$ and one eigenvalue is 0, so $\lambda_2 = \dfrac km + \dfrac{2k}{M} = \dfrac km\left(1 + \dfrac{2m}{M}\right) = \dfrac{11}{3}\cdot\dfrac km$.`, R`Frequencies go as $\sqrt\lambda$, so the ratio is $\sqrt{11/3}\approx 1.91$. Measured values are near $2349$ and $1340$ cm$^{-1}$, a ratio of $1.75$. Real bonds also affect each other.`],
        a: R`$\lambda = \dfrac km$ and $\dfrac{11k}{3m}$, a frequency ratio of about $1.91$`,
        v: () => { const K = [[1 / 16, -1 / 16, 0], [-1 / 12, 1 / 6, -1 / 12], [0, -1 / 16, 1 / 16]]; let v = [1, -1, 0.3], l = 0; for (let i = 0; i < 300; i++) { const w = K.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]); l = Math.hypot(...w) / Math.hypot(...v); v = w.map((t) => t / Math.hypot(...w)); } return [[l * 16, 11 / 3], [Math.sqrt(l * 16), 1.91], [2349 / 1340, 1.75]]; },
      },
      src: [["Illinois PHYS 326: Normal modes of a CO2-like molecule (worksheet)", "https://courses.physics.illinois.edu/phys326/fa2017/discussion/Disc03.pdf"], ["NPTEL: Molecular Spectroscopy, vibrations of CO2", "https://archive.nptel.ac.in/content/storage2/courses/122101001/Slide/lect13/13_12.htm"]],
    },
    {
      id: "ct-scan", title: "Seeing inside the body with a CT scan", field: "medicine", uses: ["systems", "spaces", "maps"],
      tags: "computed tomography x-ray hospital imaging scanner pixels null space rank reconstruction radiology attenuation",
      sum: "Each X-ray gives one linear equation, and solving them all gives the picture.",
      what: [
        R`A CT scanner sends thin X-ray beams through the body from many angles. Bone absorbs more than muscle. The scanner measures how much of each beam gets through, and from this must find what is at each point inside.`,
        R`Divide the slice into $n$ small squares (pixels) with unknown absorption $x_1,\dots,x_n$. A beam that enters with intensity $I_0$ and leaves with $I$ satisfies $$\ln\frac{I_0}{I} = \sum_j a_jx_j,$$ where $a_j$ is the length of its path inside pixel $j$. That is one linear equation.`,
        R`All beams together form $A\mathbf x = \mathbf b$, with one row per beam. The null space of $A$ holds the patterns the scan can't see. The scanner needs enough angles to shrink it to zero, and extra beams to average out noise. A $512\times512$ image has $262\,144$ unknowns, so real scanners use faster methods than elimination.`,
      ],
      fig: () => {
        const it = [], x = 110, y = 56, s = 60;
        [[0, 0, 1], [1, 0, 2], [0, 1, 3], [1, 1, 4]].forEach(([i, j, k]) => it.push(P.rect(x + i * s, y + j * s, s, s, { c: 1, fill: true }), P.text(x + i * s + s / 2 + (k === 3 ? -15 : 16), y + j * s + s / 2 - 14, "x_" + k)));
        return fig.draw(340, 220, [...it, P.arrow(60, y + 40, 262, y + 40, { c: 2 }), P.arrow(60, y + 100, 262, y + 100, { c: 2 }), P.arrow(x + 30, 18, x + 30, 200, { c: 2 }), P.arrow(x + 90, 18, x + 90, 200, { c: 2 }), P.arrow(x - 24, y - 24, x + 138, y + 138, { c: 3 }), P.text(274, y + 40, "3"), P.text(274, y + 100, "7"), P.text(x + 30, 211, "4"), P.text(x + 90, 211, "6"), P.text(x + 150, y + 148, "5", { c: 3 })], "A two by two grid of pixels crossed by five beams with their readings");
      },
      cap: "Four pixels and five beams. Each number is what its beam measures.",
      ex: {
        q: R`In the picture, with path lengths counted as 1, the rows give $x_1 + x_2 = 3$ and $x_3 + x_4 = 7$, and the columns give $x_1 + x_3 = 4$ and $x_2 + x_4 = 6$. Do four beams fix four unknowns? What does the diagonal reading $x_1 + x_4 = 5$ add?`,
        s: [R`No. The two row equations and the two column equations both add up to the total, $10$. The rank is $3$, and the null space is spanned by $(1,-1,-1,1)$.`, R`So the solutions are $(x_1,\,3-x_1,\,4-x_1,\,3+x_1)$ for any $x_1$: a checkerboard pattern is invisible to these beams.`, R`The diagonal gives $x_1 + (3 + x_1) = 5$, so $x_1 = 1$ and the picture is $(1,2,3,4)$.`],
        a: R`Four beams leave one free pattern. The diagonal fixes it: $(1,2,3,4)$.`,
        v: () => { const d = (M) => (M.length === 1 ? M[0][0] : M[0].reduce((s, v, j) => s + (j % 2 ? -v : v) * d(M.slice(1).map((r) => r.filter((_, k) => k !== j))), 0)), A = [[1, 1, 0, 0], [0, 0, 1, 1], [1, 0, 1, 0], [1, 0, 0, 1]], b = [3, 7, 4, 5]; return [[d([[1, 1, 0, 0], [0, 0, 1, 1], [1, 0, 1, 0], [0, 1, 0, 1]]) + 1, 1], ...[1, 2, 3, 4].map((v, j) => [d(A.map((r, i) => r.map((c, k) => (k === j ? b[i] : c)))) / d(A), v]), [512 * 512, 262144]]; },
      },
      src: [["NIBIB (NIH): Computed Tomography", "https://www.nibib.nih.gov/science-education/science-topics/computed-tomography-ct"], ["Smith, DSP Guide, ch. 25: Computed Tomography", "https://www.dspguide.com/ch25/5.htm"]],
    },
    {
      id: "turtles", title: "Will a sea turtle population recover?", field: "bio", uses: ["eigen", "matrices"],
      tags: "ecology conservation leslie matrix population growth age structure endangered species loggerhead demography stage model animals",
      sum: "The largest eigenvalue of a survival matrix tells whether a species grows or dies out.",
      what: [
        R`Ecologists sort a population into age groups. Each year some animals die, some move up a group, and adults have young. If these rates stay fixed, next year's counts are a matrix times this year's: $\mathbf x_{n+1} = A\mathbf x_n$.`,
        R`With two groups, young and adult, $$A = \begin{pmatrix}0&f\\s&a\end{pmatrix},$$ where $f$ is the number of young per adult that reach the next count, $s$ is the share of young that become adults, and $a$ is the share of adults that survive.`,
        R`Diagonalize: $\mathbf x_n = c_1\lambda_1^n\mathbf v_1 + c_2\lambda_2^n\mathbf v_2$. After some years the largest eigenvalue wins. The population grows if $\lambda_1 > 1$ and shrinks if $\lambda_1 < 1$, and $\mathbf v_1$ is the settled mix of ages.`,
        R`Models like this for loggerhead turtles showed that protecting older animals at sea, above all large juveniles, helps more than protecting eggs on the beach. That supported escape hatches in shrimp nets.`,
      ],
      ex: {
        q: R`A made-up animal that grows up in one year: $f = 0.8$, $s = 0.25$, $a = 0.75$. Is the population safe? Which helps more, raising young survival $s$ to $0.35$ or adult survival $a$ to $0.85$?`,
        s: [R`$\det(A - \lambda I) = \lambda^2 - a\lambda - fs = 0$, so $\lambda_1 = \dfrac{a + \sqrt{a^2 + 4fs}}{2}$.`, R`Now: $\lambda_1 = \dfrac{0.75 + \sqrt{0.5625 + 0.8}}{2}\approx 0.959$, a fall of about 4% a year.`, R`With $s = 0.35$: $\lambda_1\approx 1.024$. With $a = 0.85$: $\lambda_1\approx 1.042$. The same ten points help more when given to adults.`],
        a: R`It is shrinking, with $\lambda_1\approx 0.959$. Adult survival helps more: $1.042$ against $1.024$.`,
        v: () => { const g = (f, s, a) => { let x = [1, 1], l = 1; for (let i = 0; i < 400; i++) { const y = [f * x[1], s * x[0] + a * x[1]]; l = (y[0] + y[1]) / (x[0] + x[1]); x = y.map((v) => v / (y[0] + y[1])); } return l; }; return [[g(0.8, 0.25, 0.75), 0.959, 1e-3], [(1 - g(0.8, 0.25, 0.75)) * 100, 4, 0.05], [g(0.8, 0.35, 0.75), 1.024, 1e-3], [g(0.8, 0.25, 0.85), 1.042, 1e-3]]; },
      },
      src: [["Crouse, Crowder and Caswell: A Stage-Based Population Model for Loggerhead Sea Turtles", "https://www.math.csi.cuny.edu/~poje/Teach/Papers/LoggerHeadTurtles.pdf"], ["Mahaffy (San Diego State): Leslie matrix slides", "https://jmahaffy.sdsu.edu/courses/f17/math636/beamer/leslie.pdf"]],
    },
    {
      id: "ancestry", title: "Reading ancestry from DNA", field: "genetics", uses: ["canonical", "inner"],
      tags: "principal component analysis pca svd singular value decomposition genome snp population structure map europe data covariance",
      sum: "The top singular vectors of a table of DNA differences can nearly redraw a map of Europe.",
      what: [
        R`At many places in the human genome people carry $0$, $1$ or $2$ copies of a rarer letter. Put the counts in a matrix with one row per person and one column per place. A study may have thousands of rows and half a million columns.`,
        R`Subtract each column's mean to get $X$. Its singular value decomposition is $X = U\Sigma V^T$. The first column of $V$ is the unit vector $\mathbf v$ that makes $|X\mathbf v|$ as large as possible. It is the mix of places along which people differ most. This is **principal component analysis**.`,
        R`Equivalently, $\mathbf v$ is the top eigenvector of the symmetric matrix $X^TX$. Its eigenvalue, as a share of the trace, is the share of all variation it explains.`,
        R`For Europeans, plotting the first two scores of each person gave a picture much like a map of Europe. Each single place differs only slightly between countries, and the axes are summaries, not biological groups.`,
      ],
      fig: () => fig.plot({ x: [-1.8, 1.8], y: [-1.4, 1.4], equal: true, step: [1, 1], segs: [[-1.6, -0.989, 1.6, 0.989, { c: 1 }], [1, 1, 1.171, 0.724, { c: 3, dash: true }], [1, 0, 0.724, 0.447, { c: 3, dash: true }], [-1, 0, -0.724, -0.447, { c: 3, dash: true }], [-1, -1, -1.171, -0.724, { c: 3, dash: true }]], pts: [[1, 1, ""], [1, 0, ""], [-1, 0, ""], [-1, -1, ""]], labels: [[-0.75, -0.75, "v", { c: 1 }]], alt: "Four people as points with the line of greatest spread through them" }),
      cap: "Four people measured at two places in the genome, and the direction in which they spread most.",
      ex: {
        q: R`Four people have counts $(2,2)$, $(2,1)$, $(0,1)$, $(0,0)$ at two places. What share of the variation lies along the first principal component?`,
        s: [R`Both means are $1$, so the rows of $X$ are $(1,1)$, $(1,0)$, $(-1,0)$, $(-1,-1)$, and $X^TX = \begin{pmatrix}4&2\\2&2\end{pmatrix}$.`, R`$\lambda^2 - 6\lambda + 4 = 0$ gives $\lambda = 3\pm\sqrt5\approx 5.236$ and $0.764$. The top eigenvector is along $(1, 0.618)$.`, R`The share is $\dfrac{5.236}{6}\approx 0.873$.`],
        a: R`About $87\%$, along the direction $(1, 0.618)$`,
        v: () => { const X = [[1, 1], [1, 0], [-1, 0], [-1, -1]], S = (t) => X.reduce((s, r) => s + (r[0] * Math.cos(t) + r[1] * Math.sin(t)) ** 2, 0), t = bestX((u) => -S(u), 0, 1.5); return [[S(t), 5.236], [6 - S(t), 0.764], [Math.tan(t), 0.618], [S(t) / 6, 0.873], [100 * S(t) / 6, 87]]; },
      },
      src: [["Novembre et al.: Genes mirror geography within Europe", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2735096/"]],
    },
  ]);

  MQ.sci("diffeq", [
    {
      id: "epidemic", title: "The rise and fall of an epidemic", field: "medicine", uses: ["models", "systemsde", "exact"],
      tags: "sir model disease infection virus flu herd immunity basic reproduction number r0 epidemiology vaccine outbreak",
      sum: "Two linked equations explain why an outbreak grows, peaks and ends with some people never infected.",
      what: [
        R`Split $N$ people into those who can still catch a disease ($S$), those infectious now ($I$) and those recovered and immune. If people mix evenly, $$\frac{dS}{dt} = -\beta\frac{SI}{N},\qquad \frac{dI}{dt} = \beta\frac{SI}{N} - \gamma I.$$`,
        R`Here $\beta$ is how many people each case would infect per day if everyone else could catch it, and $1/\gamma$ is the average number of days infectious. Births, travel and changes in behaviour are ignored.`,
        R`At first $S\approx N$, so $I' = (\beta-\gamma)I$ and cases grow exponentially if $R_0 = \beta/\gamma > 1$. They peak when $S = N/R_0$. Vaccinating more than $1 - 1/R_0$ of people stops growth from the start.`,
        R`Dividing the equations removes $t$: $\dfrac{dI}{dS} = -1 + \dfrac{N}{R_0S}$. This is separable, and it gives the height of the peak without solving for time.`,
      ],
      fig: () => { const tr = rk4(([S, I]) => [-0.4 * S * I, 0.4 * S * I - 0.2 * I], [0.999, 0.001], 0.5, 240), s = tr.map((y) => y[0]), i = tr.map((y) => y[1]); return fig.plot({ x: [0, 110], y: [0, 1.08], step: [20, 0.2], fns: [{ f: along(s, 0.5), c: 1 }, { f: along(i, 0.5), c: 2 }, { f: (t) => 1 - along(s, 0.5)(t) - along(i, 0.5)(t), c: 3 }], labels: [[44, 0.93, "can catch it", { c: 1 }], [62, 0.1, "infectious", { c: 2 }], [90, 0.87, "recovered", { c: 3 }]], alt: "Shares of susceptible, infectious and recovered people over 110 days" }); },
      cap: R`Shares of the population against days, with $\beta = 0.4$ and $\gamma = 0.2$ per day.`,
      ex: {
        q: R`A flu-like illness has $\beta = 0.4$ and $\gamma = 0.2$ per day. How fast do cases double at first, and what share of people is infectious at the peak?`,
        s: [R`Early growth is $e^{(0.4 - 0.2)t}$, so cases double every $\dfrac{\ln 2}{0.2}\approx 3.5$ days. Also $R_0 = 2$.`, R`Use shares of $N$. Integrating $\dfrac{dI}{dS} = -1 + \dfrac{1}{2S}$ from $S = 1$, $I\approx0$ gives $I = 1 - S + \tfrac12\ln S$.`, R`The peak is at $S = \tfrac12$: $I = \tfrac12 - \tfrac12\ln2\approx 0.153$.`],
        a: R`Cases double every $3.5$ days, and about $15\%$ are ill at the peak`,
        v: () => { const tr = rk4(([S, I]) => [-0.4 * S * I, 0.4 * S * I - 0.2 * I], [1 - 1e-5, 1e-5], 0.1, 2000), k = tr.reduce((b, y, i) => (y[1] > tr[b][1] ? i : b), 0); return [[tr[k][1], 0.153], [tr[k][0], 0.5, 0.02], [Math.log(2) / (Math.log(tr[100][1] / tr[0][1]) / 10), 3.5, 0.02]]; },
      },
      src: [["Peskin (NYU): The SIR Epidemic Model", "https://math.nyu.edu/~peskin/ics_lecture_notes/sir2.pdf"], ["Allen: A Primer on Stochastic Epidemic Models", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6002090/"]],
    },
    {
      id: "lynx", title: "Cycles of predators and prey", field: "bio", uses: ["systemsde", "models"],
      tags: "lotka volterra hare lynx ecology population oscillation food chain equilibrium linearization hunting insecticide pest",
      sum: "Near balance, hunter and hunted follow a linear system with imaginary eigenvalues, so numbers cycle.",
      what: [
        R`Fur records from Canada show hares and the lynx that eat them rising and falling about every ten years, with the lynx a little behind. Lotka and Volterra proposed $$x' = ax - bxy,\qquad y' = -cy + dxy$$ for prey $x$ and predators $y$.`,
        R`Alone, prey grow at rate $a$ and predators starve at rate $c$. The product $xy$ counts meetings. There is a balance point at $x = c/d$, $y = a/b$.`,
        R`Write $u, v$ for small distances from balance and drop $uv$. Then $$\begin{pmatrix}u\\v\end{pmatrix}' = \begin{pmatrix}0&-bc/d\\ad/b&0\end{pmatrix}\begin{pmatrix}u\\v\end{pmatrix},$$ whose eigenvalues are $\pm i\sqrt{ac}$. The solutions circle the balance point with period $2\pi/\sqrt{ac}$.`,
        R`The model is crude. Real hares are also limited by food, and that changes the shape of the cycle.`,
      ],
      fig: () => { const orb = (x0) => { const p = rk4(([x, y]) => [0.5 * x - 0.5 * x * y, -0.8 * y + 0.8 * x * y], [x0, 1], 0.05, 260), X = along(p.map((q) => q[0]), 0.05), Y = along(p.map((q) => q[1]), 0.05); let T = 9; while (T < 12.5 && !(Y(T) < 1 && Y(T + 0.02) >= 1)) T += 0.02; return { x: X, y: Y, t: [0, T], close: true }; }; return fig.plot({ x: [0, 2.5], y: [0, 2.6], step: [0.5, 0.5], par: [{ ...orb(1.3), c: 1 }, { ...orb(1.7), c: 1 }, { ...orb(2.0), c: 1 }], segs: [[2.0, 1.0, 1.99, 1.14, { c: 1, arrow: true }], [0.4065, 1.06, 0.4065, 0.92, { c: 1, arrow: true }]], pts: [[1, 1, "balance", { dx: 0 }]], labels: [[2.2, 0.16, "prey"], [0.36, 2.45, "predators"]], alt: "Closed loops around the balance point in the prey and predator plane" }); },
      cap: "Both counts as multiples of their balance values. Time runs anticlockwise.",
      ex: {
        q: R`Suppose prey grow at $a = 0.5$ per year when safe and predators die off at $c = 0.8$ per year without food. What cycle length does the model predict? What happens to the average prey count if hunters remove a share of both species each year?`,
        s: [R`The characteristic equation is $\lambda^2 + \dfrac{bc}{d}\cdot\dfrac{ad}{b} = \lambda^2 + ac = 0$, so $\lambda = \pm i\sqrt{0.4}$.`, R`The period is $\dfrac{2\pi}{\sqrt{0.4}}\approx 9.9$ years.`, R`Hunting at rate $h$ changes $a$ to $a-h$ and $c$ to $c+h$. The balance prey count $c/d$ becomes $(c+h)/d$, which is **higher**. The same thing can happen when an insecticide also kills the insects that eat the pest.`],
        a: R`About $9.9$ years. Hunting both raises the average prey count.`,
        v: () => { const p = rk4(([x, y]) => [0.5 * x - 0.5 * x * y, -0.8 * y + 0.8 * x * y], [1.02, 1], 0.01, 1500); let T = 0; for (let i = 500; i < 1499; i++) if (p[i][1] < 1 && p[i + 1][1] >= 1) { T = i * 0.01; break; } return [[T, 9.9], [(2 * Math.PI) / Math.sqrt(0.4), 9.9]]; },
      },
      src: [["Lebl, Differential Equations for Engineers: Applications of Nonlinear Systems", "https://www.jirka.org/diffyqs/html/nlinapps_section.html"], ["OpenStax Biology 2e, 45.6: Community Ecology", "https://openstax.org/books/biology-2e/pages/45-6-community-ecology"]],
    },
    {
      id: "box", title: "An electron trapped in a box", field: "quantum", uses: ["second", "fourier"],
      tags: "quantum mechanics schrodinger equation wavefunction energy levels particle in a box quantum dot nanocrystal dye colour quantized boundary value problem",
      sum: "A second-order equation with two end conditions has solutions only at certain energies.",
      what: [
        R`Trap an electron in a thin strip of material of length $L$ with walls it can't pass. Its wavefunction $\psi(x)$, whose square gives the chance of finding it near $x$, obeys Schrödinger's equation $$-\frac{\hbar^2}{2m}\psi'' = E\psi,\qquad \psi(0) = \psi(L) = 0.$$`,
        R`This is $\psi'' + k^2\psi = 0$ with $k^2 = 2mE/\hbar^2$, so $\psi = A\cos kx + B\sin kx$. The left wall gives $A = 0$. The right wall gives $\sin kL = 0$, so $k = n\pi/L$ with $n = 1, 2, 3, \dots$`,
        R`Only some energies are allowed: $E_n = \dfrac{n^2h^2}{8mL^2}$. The step-like energies of quantum physics come from boundary conditions, just as a guitar string has only certain notes.`,
        R`In quantum dots, which are crystals a few nanometres wide, the same effect sets the colour. Smaller dots have wider energy gaps and give bluer light.`,
      ],
      fig: () => fig.plot({ x: [-0.12, 1.2], y: [-0.6, 10.8], noaxes: true, nonum: true, fns: [1, 2, 3].map((n) => ({ f: (x) => n * n + 0.8 * Math.sin(n * Math.PI * x), c: n, from: 0, to: 1 })), segs: [[0, 0, 0, 10.6, { c: 0, w: 4 }], [1, 0, 1, 10.6, { c: 0, w: 4 }], [0, 0, 1, 0, { c: 0, w: 1.4 }], ...[1, 2, 3].map((n) => [0, n * n, 1, n * n, { c: 0, dash: true, w: 1 }])], labels: [1, 2, 3].map((n) => [1.1, n * n, "E" + "₁₂₃"[n - 1], { c: n }]), alt: "The first three wavefunctions drawn at heights proportional to their energies" }),
      cap: "The first three solutions, each drawn at the height of its energy.",
      ex: {
        q: R`An electron is in a box of length $1.0$ nm. Find its lowest energy, and the wavelength of light that lifts it to the next level. Use $h = 6.626\times10^{-34}$ J s, $m = 9.11\times10^{-31}$ kg, $1$ eV $= 1.602\times10^{-19}$ J and $hc = 1240$ eV nm.`,
        s: [R`$E_1 = \dfrac{h^2}{8mL^2} = \dfrac{(6.626\times10^{-34})^2}{8(9.11\times10^{-31})(10^{-9})^2}\approx 6.02\times10^{-20}$ J $\approx 0.376$ eV.`, R`The gap is $E_2 - E_1 = (4-1)E_1\approx 1.13$ eV.`, R`$\lambda = \dfrac{hc}{E_2 - E_1} = \dfrac{1240}{1.13}\approx 1100$ nm, in the infrared. Halving the box would multiply the energies by four.`],
        a: R`$E_1\approx 0.376$ eV, and light of about $1100$ nm`,
        v: () => { const h = 6.626e-34, m = 9.11e-31, hb = h / (2 * Math.PI), end = (E) => { const k2 = (2 * m * E * 1e-18) / (hb * hb), p = rk4(([y, z]) => [z, -k2 * y], [0, 1], 0.005, 200); return p[200][0]; }, E1 = rootOf(end, 2e-20, 12e-20), E2 = rootOf(end, 15e-20, 35e-20), ev = 1.602e-19; return [[E1, 6.02e-20], [E1 / ev, 0.376], [(E2 - E1) / ev, 1.13], [1240 / ((E2 - E1) / ev), 1100]]; },
      },
      src: [["OpenStax University Physics 3, 7.4: The Quantum Particle in a Box", "https://openstax.org/books/university-physics-volume-3/pages/7-4-the-quantum-particle-in-a-box"]],
    },
    {
      id: "quake", title: "Buildings that resonate in earthquakes", field: "eng", uses: ["forced", "second"],
      tags: "resonance earthquake seismic mexico city 1985 damping oscillator structure natural frequency period sway skyscraper",
      sum: "A forced oscillator equation shows why one earthquake can wreck tall buildings and spare short ones.",
      what: [
        R`When the ground shakes, a building sways like a mass on a spring. Let $x$ be the sideways movement of its top relative to the base. To a first approximation $$x'' + 2\zeta\omega_0x' + \omega_0^2x = A\cos\omega t,$$ where $A\cos\omega t$ is minus the ground's acceleration.`,
        R`$2\pi/\omega_0$ is the building's own period, roughly a tenth of a second per storey. $\zeta$ is the damping ratio, often near $0.05$.`,
        R`The transient part dies out. Undetermined coefficients give a steady sway at the ground's frequency, with size $$X = \frac{A}{\sqrt{(\omega_0^2 - \omega^2)^2 + (2\zeta\omega_0\omega)^2}}.$$ When $\omega = \omega_0$ only damping is left to limit it.`,
        R`In Mexico City in 1985 the soft lake bed shook with a period of about 2 seconds. Buildings of middle height were hit hardest. They start with shorter periods, but these lengthen as a building is damaged.`,
      ],
      fig: () => fig.plot({ x: [0, 2.5], y: [0, 11], step: [0.5, 2], fns: [{ f: (r) => 1 / Math.hypot(1 - r * r, 0.1 * r), c: 1 }, { f: (r) => 1 / Math.hypot(1 - r * r, 0.4 * r), c: 2 }], labels: [[1.58, 8.6, "damping 0.05", { c: 1 }], [1.72, 2.6, "damping 0.20", { c: 2 }]], alt: "Sway against shaking frequency with a sharp peak at the natural frequency" }),
      cap: R`Sway compared with very slow shaking, against $\omega/\omega_0$. More damping flattens the peak.`,
      ex: {
        q: R`The ground shakes with period $2$ s and acceleration $A = 0.3$ m/s². Compare the steady sway of a tall building with period $2$ s and a low one with period $0.5$ s, both with $\zeta = 0.05$.`,
        s: [R`Tall: $\omega_0 = \omega = \pi$ per second, so $X = \dfrac{A}{2\zeta\omega_0^2} = \dfrac{0.3}{0.1(9.87)}\approx 0.304$ m.`, R`Low: $\omega_0 = 4\pi$, so $\omega_0^2\approx 157.9$ and $2\zeta\omega_0\omega\approx 3.95$.`, R`$X = \dfrac{0.3}{\sqrt{(157.9 - 9.87)^2 + 3.95^2}}\approx 0.0020$ m. The tall building sways 150 times as far.`],
        a: R`About $30$ cm for the tall building and $2$ mm for the low one`,
        v: () => { const sway = (w0) => { const w = Math.PI, p = rk4(([x, v, t]) => [v, 0.3 * Math.cos(w * t) - 0.1 * w0 * v - w0 * w0 * x, 1], [0, 0, 0], 0.01, 12000); return Math.max(...p.slice(-400).map((q) => Math.abs(q[0]))); }, a = sway(Math.PI), b = sway(4 * Math.PI); return [[a, 0.304], [b, 0.002, 0.02], [a / b, 150, 0.01], [16 * Math.PI ** 2, 157.9], [0.1 * 4 * Math.PI ** 2, 3.95]]; },
      },
      src: [["Lebl, Differential Equations for Engineers: Forced Oscillations and Resonance", "https://www.jirka.org/diffyqs/html/forcedo_section.html"], ["IRIS: Building Resonance, structural stability during earthquakes", "https://www.iris.edu/hq/inclass/animation/building_resonance_the_resonant_frequency_of_different_seismic_waves"]],
    },
    {
      id: "membrane", title: "How a nerve cell charges up and fires", field: "neuro", uses: ["separable", "models"],
      tags: "neuron brain action potential integrate and fire membrane voltage spike time constant capacitor firing rate threshold",
      sum: "A first-order linear equation gives the time from an input current to a nerve signal.",
      what: [
        R`The wall of a nerve cell separates charge, so it has a voltage $V$, about $-70$ millivolts at rest. Input from other cells pushes it up. When it reaches a threshold, the cell fires a short pulse and resets.`,
        R`Below threshold the wall acts like a capacitor $C$ with a leak of resistance $R$. Charge conservation gives the linear equation $$\tau\frac{dV}{dt} = -(V - V_{\text{rest}}) + RI,\qquad \tau = RC,$$ where $I$ is the input current.`,
        R`For constant $I$, starting at rest, $V = V_{\text{rest}} + RI\left(1 - e^{-t/\tau}\right)$. If the limit $V_{\text{rest}} + RI$ is below threshold the cell never fires. If it is above, solving for $t$ gives the time to the next pulse.`,
        R`This is the **integrate-and-fire** model. It ignores the shape of the pulse, which needs the Hodgkin-Huxley equations, but it predicts firing rates well enough to simulate large networks.`,
      ],
      fig: () => { const T = 10 * Math.log(3), V = (t) => -70 + 30 * (1 - Math.exp(-(t % T) / 10)); return fig.plot({ x: [0, 45], y: [-74, -34], h: 220, step: [10, 10], fns: [{ f: V, c: 1, jump: 10 }, { f: () => -50, c: 2, dash: true }, { f: (t) => -70 + 30 * (1 - Math.exp(-t / 10)), c: 3, dash: true }], labels: [[37, -46.2, "threshold", { c: 2 }], [12.5, -40.5, "without firing", { c: 3 }]], alt: "Membrane voltage climbing to threshold and resetting repeatedly" }); },
      cap: "Voltage in millivolts against milliseconds. At the threshold the cell fires and starts again.",
      ex: {
        q: R`A cell has $R = 100$ megaohms, $C = 100$ picofarads, rest $-70$ mV and threshold $-50$ mV. How often does it fire under a steady current of $0.3$ nanoamps, if it resets to rest at once?`,
        s: [R`$\tau = RC = 10^8\times10^{-10} = 0.01$ s $= 10$ ms, and $RI = 30$ mV.`, R`The voltage climbs towards $-40$ mV, above threshold. Set $-70 + 30\left(1 - e^{-t/10}\right) = -50$, so $e^{-t/10} = \tfrac13$.`, R`$t = 10\ln3\approx 11.0$ ms, which is about $91$ pulses a second.`],
        a: R`Every $11.0$ ms, about $91$ times a second`,
        v: () => { let V = -70, t = 0; while (V < -50) { V += (1e-4 / 10) * (-(V + 70) + 30); t += 1e-4; } return [[1e8 * 1e-10 * 1000, 10], [1e8 * 0.3e-9 * 1000, 30], [t, 11], [1000 / t, 91]]; },
      },
      src: [["Gerstner et al., Neuronal Dynamics, 1.3: Integrate-and-Fire Models", "https://neuronaldynamics.epfl.ch/online/Ch1.S3.html"]],
    },
  ]);

  MQ.sci("proofs", [
    {
      id: "no-cloning", title: "Quantum states cannot be copied", field: "quantum", uses: ["contra", "quantifiers"],
      tags: "no cloning theorem quantum mechanics qubit cryptography eavesdropper superposition linearity quantum computer contradiction",
      sum: "A short proof by contradiction shows no machine can copy every quantum state.",
      what: [
        R`A **qubit** is a quantum system with two basic states, written $|0\rangle$ and $|1\rangle$. It can also be in a **superposition** such as $|+\rangle = \tfrac{1}{\sqrt2}\left(|0\rangle + |1\rangle\right)$. A law of quantum physics says that time evolution is linear: a sum of inputs gives the sum of the outputs.`,
        R`**Claim.** No machine turns $|\psi\rangle|\text{blank}\rangle$ into $|\psi\rangle|\psi\rangle$ for every state $\psi$.`,
        R`**Proof.** Suppose one exists. It sends $|0\rangle$ to $|0\rangle|0\rangle$ and $|1\rangle$ to $|1\rangle|1\rangle$. By linearity it sends $|+\rangle$ to $$\tfrac{1}{\sqrt2}\left(|00\rangle + |11\rangle\right).$$ But it copies every state, so it must also give $$|+\rangle|+\rangle = \tfrac12\left(|00\rangle + |01\rangle + |10\rangle + |11\rangle\right).$$ These differ, a contradiction. $\square$`,
        R`The order of quantifiers matters. For each single state a copier exists. What fails is one machine for all states. Quantum cryptography depends on this: an eavesdropper can't keep a copy of an unknown signal.`,
      ],
      ex: {
        q: R`A machine copies $|0\rangle$ and $|1\rangle$ perfectly. You feed it $|+\rangle$ and measure both output qubits. The chance of a result is the square of its coefficient. How often do you see one 0 and one 1, and how often would true copies show that?`,
        s: [R`By linearity the output is $\tfrac{1}{\sqrt2}|00\rangle + \tfrac{1}{\sqrt2}|11\rangle$. The coefficients of $|01\rangle$ and $|10\rangle$ are $0$, so you never see one of each.`, R`True copies $\tfrac12\left(|00\rangle + |01\rangle + |10\rangle + |11\rangle\right)$ show $01$ or $10$ with chance $\tfrac14 + \tfrac14 = \tfrac12$.`, R`So an experiment can tell the two apart. The machine has not made two copies. It has linked the two qubits.`],
        a: R`Never, against half the time for true copies`,
        v: () => { const p = [Math.SQRT1_2, Math.SQRT1_2], cp = [[p[0], 0], [0, p[1]]], tr = p.map((a) => p.map((b) => a * b)), mix = (M) => M[0][1] ** 2 + M[1][0] ** 2; return [[1 + mix(cp), 1], [mix(tr), 0.5], [cp[0][0] ** 2 + cp[1][1] ** 2, 1]]; },
      },
      src: [["Scarani et al.: Quantum cloning (review)", "https://arxiv.org/abs/quant-ph/0511088"]],
    },
    {
      id: "bell", title: "Bell's test of hidden variables", field: "quantum", uses: ["sets", "direct", "logic"],
      tags: "bell inequality theorem entanglement epr einstein quantum mechanics photon polarization nonlocality aspect clauser zeilinger nobel",
      sum: "Real photons break an inequality that one line of set theory proves, so a natural picture is wrong.",
      what: [
        R`Some light sources send out twin photons. If both meet filters at the same angle, both pass or both are blocked. The natural guess is that each pair leaves with its answers for every angle already fixed.`,
        R`Let $A$, $B$, $C$ be the sets of pairs whose fixed answer is "pass" at $0^\circ$, $30^\circ$ and $60^\circ$. Then $$A\setminus C\;\subseteq\;(A\setminus B)\cup(B\setminus C).$$ **Proof.** Let $x\in A$ and $x\notin C$. Either $x\notin B$, so $x\in A\setminus B$, or $x\in B$, so $x\in B\setminus C$. $\square$`,
        R`So $P(A\setminus C)\le P(A\setminus B) + P(B\setminus C)$. Each term can be measured: test one twin at the first angle and the other at the second.`,
        R`Quantum theory, and experiment, give a different answer. By modus tollens an assumption is false: the answers were not fixed, or one filter's setting affects the far photon, or (less believed) the photons and the settings were linked in advance. Such experiments won the 2022 Nobel Prize in Physics.`,
      ],
      fig: () => fig.plot({ x: [0, 92], y: [0, 0.56], step: [15, 0.1], fns: [{ f: (d) => 0.5 * Math.sin(d * deg) ** 2, c: 1 }, { f: (d) => Math.sin((d / 2) * deg) ** 2, c: 2, dash: true }], segs: [[60, 0.25, 60, 0.375, { c: 3, w: 3 }]], pts: [[60, 0.375, "", { c: 1 }], [60, 0.25, "", { c: 2 }]], labels: [[30, 0.36, "measured P(A∖C)", { c: 1 }], [71, 0.11, "limit for fixed answers", { c: 2 }]], alt: "The quantum probability rising above the limit set by Bell's inequality" }),
      cap: "Chance of pass then block, against the total angle. The middle filter is halfway.",
      ex: {
        q: R`For twin photons, the chance that one passes at angle $\alpha$ and the other is blocked at angle $\beta$ is measured to be $\tfrac12\sin^2(\beta-\alpha)$. Check the inequality for $0^\circ$, $30^\circ$ and $60^\circ$.`,
        s: [R`$P(A\setminus B) = \tfrac12\sin^230^\circ = 0.125$, and $P(B\setminus C)$ is the same.`, R`$P(A\setminus C) = \tfrac12\sin^260^\circ = 0.375$.`, R`The inequality demands $0.375\le 0.125 + 0.125 = 0.25$, which is false. No way of fixing the answers in advance can produce these numbers.`],
        a: R`$0.375 > 0.25$, so the inequality is broken`,
        v: () => { const p = (d) => (1 - Math.cos(2 * d * deg)) / 4; return [[p(30), 0.125], [p(60), 0.375], [2 * p(30), 0.25]]; },
      },
      src: [["Bell's Theorem (Stanford Encyclopedia of Philosophy)", "https://plato.stanford.edu/entries/bell-theorem/"], ["Nobel Prize in Physics 2022: popular science background", "https://www.nobelprize.org/prizes/physics/2022/popular-information/"]],
    },
    {
      id: "fivefold", title: "No crystal repeats with fivefold symmetry", field: "materials", uses: ["contra", "direct"],
      tags: "crystallographic restriction lattice rotation quasicrystal shechtman snowflake pentagon symmetry atoms diffraction contradiction",
      sum: "Assume a pentagon-symmetric crystal, take its shortest step, and find a shorter one.",
      what: [
        R`In a crystal the pattern of atoms repeats. The steps that carry the pattern onto itself form a **lattice**: adding or subtracting two steps gives a step, and there is a shortest nonzero step. Snowflakes have sixfold symmetry. Why is there no crystal like this with fivefold symmetry?`,
        R`**Proof.** Suppose turning by $72^\circ$ preserves the lattice. A step minus its turned copy is at right angles to the axis. Let $\mathbf a$ be a shortest nonzero step like that, and $\mathbf b$ its copy turned by $144^\circ$. Then $\mathbf a + \mathbf b$ is a step too, with $$|\mathbf a + \mathbf b| = 2|\mathbf a|\cos72^\circ\approx 0.618\,|\mathbf a|.$$ Shorter but not zero: a contradiction. $\square$`,
        R`In 1982 Dan Shechtman saw tenfold patterns in an alloy. The proof was right, but its assumption failed. These **quasicrystals** are ordered without repeating. They won him the 2011 Nobel Prize in Chemistry.`,
      ],
      fig: () => { const v = (k) => [Math.cos(72 * k * deg), Math.sin(72 * k * deg)], b = v(2); return fig.plot({ x: [-1.35, 1.35], y: [-1.15, 1.15], equal: true, noaxes: true, nonum: true, segs: [[0, 0, ...v(1), { c: 0, dash: true, w: 1.4 }], [0, 0, ...v(3), { c: 0, dash: true, w: 1.4 }], [0, 0, ...v(4), { c: 0, dash: true, w: 1.4 }], [0, 0, 1, 0, { c: 1, arrow: true, w: 3 }], [0, 0, ...b, { c: 1, arrow: true, w: 3 }], [...b, 1 + b[0], b[1], { c: 1, dash: true }], [0, 0, 1 + b[0], b[1], { c: 2, arrow: true, w: 3.4 }]], labels: [[0.75, -0.14, "a", { c: 1 }], [-0.66, 0.26, "b", { c: 1 }], [0.44, 0.34, "a + b", { c: 2 }]], alt: "Five equal steps at 72 degrees and a shorter sum of two of them" }); },
      cap: "The sum of two shortest steps is shorter still, which is impossible.",
      ex: {
        q: R`Use the difference $\mathbf a - \mathbf b$ instead, with $\mathbf b$ equal to $\mathbf a$ turned once by $360^\circ/n$. Show that no lattice has eightfold symmetry. Why does the argument not rule out sixfold?`,
        s: [R`$\mathbf a$, $\mathbf b$ and $\mathbf a - \mathbf b$ form an isosceles triangle, so $|\mathbf a - \mathbf b| = 2|\mathbf a|\sin(180^\circ/n)$.`, R`For $n = 8$ this is $2\sin22.5^\circ\,|\mathbf a|\approx 0.765\,|\mathbf a|$: nonzero and shorter than the shortest step. Contradiction. The same works for every $n\ge7$.`, R`For $n = 6$ it is $2\sin30^\circ\,|\mathbf a| = |\mathbf a|$. That is not shorter, so there is no contradiction. The triangular lattice really does have this symmetry.`],
        a: R`$n = 8$ gives a step of $0.765\,|\mathbf a|$, which is impossible. $n = 6$ gives exactly $|\mathbf a|$, which is allowed.`,
        v: () => { const d = (t, s) => Math.hypot(1 + s * Math.cos(t * deg), Math.sin(t * deg)); return [[d(144, 1), 0.618], [d(45, -1), 0.765], [d(60, -1), 1]]; },
      },
      src: [["MathWorld: Crystallography Restriction", "https://mathworld.wolfram.com/CrystallographyRestriction.html"], ["Nobel Prize in Chemistry 2011: popular information", "https://www.nobelprize.org/prizes/chemistry/2011/popular-information/"]],
    },
    {
      id: "adder", title: "Proving that a computer chip can add", field: "computing", uses: ["induction", "logic"],
      tags: "logic gate circuit binary adder xor and or hardware verification processor boolean bug truth table",
      sum: "Induction proves an adding circuit right for more inputs than could ever be tested.",
      what: [
        R`A chip stores numbers in binary and adds them with logic gates, small circuits that compute "and", "or" and "exclusive or" ($\oplus$). One **full adder** takes two bits $a, b$ and a carry $c$, and gives a sum bit and a new carry: $$s = a\oplus b\oplus c,\qquad c' = (a\wedge b)\vee\big(c\wedge(a\oplus b)\big).$$`,
        R`A truth table with 8 rows checks that $a + b + c = 2c' + s$ in every case. A chip for $n$-bit numbers chains $n$ of these, each passing its carry to the next.`,
        R`**Claim.** After $n$ stages the first $n$ bits of the two numbers add to $s_0 + 2s_1 + \dots + 2^{n-1}s_{n-1} + 2^nc_n$. **Inductive step.** Stage $n$ adds $2^n(a_n + b_n)$, and $2^n(a_n + b_n + c_n) = 2^ns_n + 2^{n+1}c_{n+1}$ by the truth table. $\square$`,
        R`Chip makers use computer-checked proofs like this, above all since 1994, when a faulty division table in a processor cost its maker hundreds of millions of dollars.`,
      ],
      fig: () => {
        const it = [], bits = [["1", "0", "1"], ["1", "1", "0"], ["0", "1", "0"], ["1", "0", "0"]];
        bits.forEach(([a, b, s], i) => { const x = 282 - i * 72; it.push(P.rect(x - 22, 78, 44, 44, { c: 1, fill: true }), P.text(x, 101, "+", { size: 20 }), P.arrow(x - 11, 48, x - 11, 77, {}), P.arrow(x + 11, 48, x + 11, 77, {}), P.text(x - 11, 36, a, { c: 1 }), P.text(x + 11, 36, b, { c: 3 }), P.arrow(x, 122, x, 152, {}), P.text(x, 166, s), P.arrow(x - 22, 100, x - 50 + 1, 100, { c: 2 }), P.text(x - 36, 88, ["0", "1", "1", "1"][i], { c: 2 })); });
        return fig.draw(340, 190, it, "Four full adders in a row adding 1011 and 0110");
      },
      cap: "1011 and 0110 (11 and 6) enter at the top. Carries move left. The result is 10001, or 17.",
      ex: {
        q: R`Follow the circuit adding $1011_2 = 11$ and $0110_2 = 6$. Then find how long it would take to test a 64-bit adder on every pair of inputs, at a billion tests a second.`,
        s: [R`From the right: $1+0$ gives $s=1$, carry $0$. Then $1+1$ gives $0$, carry $1$. Then $0+1+1$ gives $0$, carry $1$. Then $1+0+1$ gives $0$, carry $1$.`, R`The result is $10001_2 = 16 + 1 = 17$, as the theorem promises.`, R`Testing needs $2^{64}\times2^{64} = 2^{128}\approx 3.4\times10^{38}$ pairs. At $10^9$ a second that is $3.4\times10^{29}$ s, about $10^{22}$ years. The proof covers them all.`],
        a: R`$17$. Full testing would take about $10^{22}$ years.`,
        v: () => { let c = 0, out = 0; for (let i = 0; i < 4; i++) { const a = (11 >> i) & 1, b = (6 >> i) & 1; out |= (a ^ b ^ c) << i; c = (a & b) | (c & (a ^ b)); } return [[out + 16 * c, 17], [2 ** 128, 3.4e38], [2 ** 128 / 1e9 / 3.156e7, 1e22, 0.1]]; },
      },
      src: [["Nand2Tetris, Project 2: building an adder from gates", "https://www.nand2tetris.org/project02"]],
    },
    {
      id: "ring-species", title: "Salamanders that blur a species", field: "bio", uses: ["relations"],
      tags: "ring species ensatina evolution interbreeding equivalence relation transitive speciation california biology population taxonomy",
      sum: "Interbreeding is not transitive, so it cannot always split animals into neat classes.",
      what: [
        R`Two populations are often called one species if they can breed with each other. Write $x\sim y$ for this. To sort life into separate species, $\sim$ must be an **equivalence relation**: reflexive, symmetric and transitive.`,
        R`The first two hold. The third can fail. *Ensatina* salamanders live in a ring of mountains around California's Central Valley. Neighbouring populations mostly interbreed all the way round. But where the two ends of the ring meet in the south, they hardly do.`,
        R`So $p_1\sim p_2$, $p_2\sim p_3$, ..., $p_{k-1}\sim p_k$, yet $p_1\not\sim p_k$. By the theorem that partitions and equivalence relations are the same thing, **no** division into species can match $\sim$ exactly.`,
        R`Biologists see here a species part way through splitting in two. The real history is messier than one clean ring, and other definitions of species exist. The logic says only that this one can't always work.`,
      ],
      fig: () => fig.graph({ 3: [0.5, 0.05], 2: [0.14, 0.4], 4: [0.86, 0.4], 1: [0.32, 0.95], 5: [0.68, 0.95] }, [["1", "2"], ["2", "3"], ["3", "4"], ["4", "5"], ["1", "5", "", { c: 2, dash: true }]], { alt: "Five populations in a ring with the last pair not interbreeding" }),
      cap: "Solid lines join populations that interbreed. Populations 1 and 5 meet but do not.",
      ex: {
        q: R`Five populations lie on such a ring, with $1\sim2\sim3\sim4\sim5$ and no other pairs. How many pairs interbreed? What are the classes of the smallest equivalence relation containing $\sim$, and what if population 3 dies out?`,
        s: [R`There are $\binom52 = 10$ pairs, and only $4$ of them interbreed. Since $1\sim2$ and $2\sim3$ but $1\not\sim3$, the relation is not transitive.`, R`Making it transitive joins everything linked by a chain. That puts all five in one class, although $1$ and $5$ don't breed.`, R`Without population 3 the chain breaks, and the classes are $\{1,2\}$ and $\{4,5\}$. Now $\sim$ itself is an equivalence relation, with two clear species.`],
        a: R`$4$ of $10$ pairs interbreed. There is one class with population 3, and two without it.`,
        v: () => { const cls = (V) => { const r = {}; V.forEach((v) => (r[v] = v)); V.forEach(() => V.forEach((v) => { if (r[v - 1]) r[v] = Math.min(r[v], r[v - 1]); })); return new Set(Object.values(r)).size; }; let n = 0; for (let i = 1; i < 6; i++) for (let j = i + 1; j < 6; j++) n++; return [[n, 10], [cls([1, 2, 3, 4, 5]), 1], [cls([1, 2, 4, 5]), 2]]; },
      },
      src: [["UC Berkeley, Understanding Evolution: A closer look at a classic ring species", "https://evolution.berkeley.edu/a-closer-look-at-a-classic-ring-species/"]],
    },
  ]);

  const fact = (n) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
  const choose = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c; };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const powmod = (a, e, n) => { let r = 1; for (let i = 0; i < e; i++) r = (r * a) % n; return r; };
  const bell = (x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);

  MQ.sci("discrete", [
    {
      id: "genome", title: "Putting a genome back together", field: "genetics", uses: ["graphs", "algorithms"],
      tags: "dna sequencing assembly de bruijn graph euler path reads k-mer bioinformatics assembler eulerian",
      sum: "Short scraps of DNA become the edges of a graph, and an Euler path spells out the genome.",
      what: [
        R`Most sequencing machines can't read a whole chromosome. They read millions of short overlapping pieces of DNA, a chain of letters A, C, G, T. Software must work out the order.`,
        R`Cut the reads into words of length $k$. Make a directed graph whose **vertices** are words of length $k-1$ and whose **edges** are the $k$-letter words: ACG becomes an edge from AC to CG. This is a de Bruijn graph.`,
        R`Reading the genome from end to end uses every edge once, so it is an **Euler path**. One exists when the graph is connected and in-degree equals out-degree everywhere, except one extra out at the start and one extra in at the end.`,
        R`Making the words vertices instead would ask for a Hamilton path, for which no fast method is known. Euler paths take time proportional to the number of edges. Real software must also handle errors and repeats, which give several possible paths.`,
      ],
      fig: () => fig.graph({ GT: [0, 0.5], TA: [0.24, 0.5], AC: [0.5, 0.5], CG: [0.36, 0.02], GA: [0.64, 0.02], CT: [0.76, 0.5], TT: [1, 0.5] }, [["GT", "TA"], ["TA", "AC"], ["AC", "CG", "", { c: 2 }], ["CG", "GA", "", { c: 2 }], ["GA", "AC", "", { c: 2 }], ["AC", "CT"], ["CT", "TT"]], { directed: true, w: 340, h: 170, alt: "A directed graph on two-letter words with a loop at AC" }),
      cap: "The graph for seven three-letter reads. The path must take the loop at AC.",
      ex: {
        q: R`The three-letter words found are ACG, ACT, CGA, CTT, GAC, GTA, TAC, each once. What was the DNA?`,
        s: [R`Edges: GT→TA, TA→AC, AC→CG, CG→GA, GA→AC, AC→CT, CT→TT.`, R`GT has one extra edge out and TT one extra in, so start at GT and end at TT. AC has two in and two out.`, R`At AC, going to CT first would end the walk with three edges unused. So go round the loop first: GT, TA, AC, CG, GA, AC, CT, TT. Reading the letters gives GTACGACTT.`],
        a: "GTACGACTT, the only answer",
        v: () => { const W = ["ACG", "ACT", "CGA", "CTT", "GAC", "GTA", "TAC"], found = []; const go = (s, left) => { if (!left.length) found.push(s); left.forEach((w, i) => { if (!s || s.slice(-2) === w.slice(0, 2)) go(s ? s + w[2] : w, left.filter((_, j) => j !== i)); }); }; go("", W); return [[found.length, 1], [found[0] === "GTACGACTT" ? 1 : 0, 1], [W.length, 7]]; },
      },
      src: [["Compeau, Pevzner and Tesler: Why are de Bruijn graphs useful for genome assembly?", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5531759/"], ["Rosalind glossary: de Bruijn graph", "https://rosalind.info/glossary/de-bruijn-graph/"]],
    },
    {
      id: "identical", title: "Counting identical quantum particles", field: "quantum", uses: ["counting", "binom"],
      tags: "bosons fermions pauli exclusion principle bose einstein fermi dirac statistics stars and bars photon electron laser condensate quantum mechanics",
      sum: "Whether matter is solid or light can be a laser depends on which binomial coefficient counts its states.",
      what: [
        R`Two electrons are not just alike. Nothing in nature can tell which is which, so swapping them does not give a new arrangement. This changes how arrangements are counted.`,
        R`Put $n$ particles into $k$ states. Labelled objects would give $k^n$ ways. For particles that can't be told apart there are two kinds in nature: $$\text{bosons: }\binom{n+k-1}{n},\qquad \text{fermions: }\binom{k}{n}.$$`,
        R`**Bosons**, such as photons, may share a state, so only the number in each state matters. That is stars and bars. **Fermions**, such as electrons, obey the Pauli exclusion principle of at most one per state, so we just choose which states are filled.`,
        R`Statistical physics gives all arrangements of the same energy equal chances. So bosons crowd together, as in laser light, while electrons must stack up into higher states. That stacking gives atoms their size and the periodic table its shape.`,
      ],
      fig: () => {
        const row = (y, d, t, c) => [...[0, 1, 2, 3, 4].map((i) => P.rect(112 + i * 42, y, 38, 34, { w: 1.4 })), ...d.flatMap((n, i) => Array.from({ length: n }, (_, j) => P.dot(131 + i * 42 + (j - (n - 1) / 2) * 11, y + 17, "", { c, r: 4.6 }))), P.text(52, y + 17, t, { c })];
        return fig.draw(340, 170, [...row(14, [2, 0, 1, 0, 0], "bosons", 1), ...row(66, [0, 0, 3, 0, 0], "bosons", 1), ...row(118, [1, 0, 1, 1, 0], "fermions", 2)], "Three particles placed in five states as bosons and as fermions");
      },
      cap: "Three particles in five states. Bosons may share a box. Fermions may not.",
      ex: {
        q: R`Three particles share five states of equal energy, and all arrangements are equally likely. Count the arrangements for labelled objects, bosons and fermions. How likely are all three to be in the same state?`,
        s: [R`Labelled: $5^3 = 125$. Bosons: $\binom{7}{3} = 35$. Fermions: $\binom53 = 10$.`, R`"All in one state" is $5$ arrangements for labelled objects and $5$ for bosons, but none for fermions.`, R`The chances are $\tfrac{5}{125} = 4\%$, $\tfrac{5}{35}\approx 14.3\%$ and $0$. Bosons bunch together with no force between them.`],
        a: R`$125$, $35$ and $10$ arrangements, with chances $4\%$, $14.3\%$ and $0$`,
        v: () => { const all = [], B = new Set(), F = new Set(); for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) for (let c = 0; c < 5; c++) { const t = [a, b, c].sort().join(); all.push(t); B.add(t); if (a !== b && b !== c && a !== c) F.add(t); } return [[all.length, 125], [B.size, 35], [F.size, 10], [(100 * all.filter((t) => t[0] === t[2] && t[2] === t[4]).length) / all.length, 4], [(100 * [...B].filter((t) => t[0] === t[2] && t[2] === t[4]).length) / B.size, 14.3]]; },
      },
      src: [["OpenStax University Physics 3, 8.4: The Exclusion Principle and the Periodic Table", "https://openstax.org/books/university-physics-volume-3/pages/8-4-the-exclusion-principle-and-the-periodic-table"], ["Fitzpatrick, Quantum Mechanics: Identical Particles", "https://farside.ph.utexas.edu/teaching/qmech/Quantum/node60.html"]],
    },
    {
      id: "alkanes", title: "Counting the molecules in petrol", field: "chem", uses: ["graphs", "counting"],
      tags: "alkane isomer hydrocarbon carbon hydrogen hexane tree graph cayley organic chemistry structural formula gasoline fuel octane",
      sum: "Alkanes are trees, so graph theory gives their formulas and counts their isomers.",
      what: [
        R`Petrol is mostly made of carbon and hydrogen. Draw each atom as a vertex and each bond as an edge. Carbon always has degree 4 and hydrogen degree 1. A molecule with only single bonds and no rings is a connected graph with no cycles: a **tree**. These are the alkanes.`,
        R`Say there are $n$ carbons and $h$ hydrogens. A tree has one fewer edge than vertices, and the degrees add to twice the edges: $$4n + h = 2(n + h - 1)\quad\Longrightarrow\quad h = 2n + 2.$$ So every alkane is $C_nH_{2n+2}$, however it branches. A molecule with one ring has one more edge, and $h = 2n$.`,
        R`Molecules with the same formula but different trees are **structural isomers**, with different boiling points and engine behaviour. Since hydrogens only fill spare places, the isomers match the trees on $n$ vertices with no degree above 4. Cayley counted these in the 1870s.`,
      ],
      fig: () => {
        const T = [[[0, 1, 2, 3, 4, 5], []], [[0, 1, 2, 3, 4], [1]], [[0, 1, 2, 3, 4], [2]], [[0, 1, 2, 3], [1, 2]], [[0, 1, 2, 3], [1, -1]]], at = [[18, 34], [186, 34], [18, 108], [186, 108], [100, 182]], it = [];
        T.forEach(([m, b], k) => { const [x, y] = at[k], s = 25; it.push(P.line(x, y, x + s * (m.length - 1), y, { c: 1 })); b.forEach((v) => { const up = v < 0, X = x + s * Math.abs(v); it.push(P.line(X, y, X, y + (up ? -25 : 25), { c: 1 }), P.dot(X, y + (up ? -25 : 25), "", { c: 2, r: 5 })); }); m.forEach((v) => it.push(P.dot(x + s * v, y, "", { c: 2, r: 5 }))); });
        return fig.draw(330, 218, it, "The five trees on six vertices with no degree above four");
      },
      cap: "The carbon skeletons of the five isomers of hexane.",
      ex: {
        q: R`How many hydrogens does hexane, with 6 carbons, have? How many structural isomers are there?`,
        s: [R`$h = 2(6) + 2 = 14$, so hexane is $C_6H_{14}$.`, R`Sort trees on 6 vertices by longest path. Six in a row: 1 tree. Five in a row with one branch: the branch can be at the second or the middle carbon, so 2 trees.`, R`Four in a row with two branches: on different middle carbons or on the same one, so 2 trees. Three in a row would put 5 neighbours on one carbon, which is not allowed. The total is $1 + 2 + 2 = 5$.`],
        a: R`$14$ hydrogens and $5$ isomers`,
        v: () => {
          const seen = new Set(), n = 6;
          for (let c = 0; c < n ** 4; c++) {
            const p = [0, 1, 2, 3].map((i) => Math.floor(c / n ** i) % n), dg = Array(n).fill(1); p.forEach((v) => dg[v]++);
            if (Math.max(...dg) > 4) continue;
            const D = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : 99))), q = dg.slice(), join = (a, b) => { D[a][b] = D[b][a] = 1; q[a]--; q[b]--; };
            p.forEach((v) => join(q.indexOf(1), v)); join(...q.map((v, i) => (v === 1 ? i : -1)).filter((v) => v >= 0));
            for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) D[i][j] = Math.min(D[i][j], D[i][k] + D[k][j]);
            seen.add(D.map((r) => r.slice().sort().join("")).sort().join("|"));
          }
          return [[seen.size, 5], [6 * 4 - 2 * 5, 14]];
        },
      },
      src: [["OpenStax Chemistry 2e, 20.1: Hydrocarbons", "https://openstax.org/books/chemistry-2e/pages/20-1-hydrocarbons"], ["OEIS A000602: number of alkanes with n carbons", "https://oeis.org/A000602"]],
    },
    {
      id: "rna", title: "How many ways RNA can fold", field: "bio", uses: ["recur", "algorithms", "genfun"],
      tags: "rna secondary structure molecular biology trna transfer folding dynamic programming waterman nussinov base pair hairpin",
      sum: "A recurrence counts the folded shapes of RNA, and the same recurrence finds the best one quickly.",
      what: [
        R`RNA is a chain of bases that carries genetic messages and does jobs in the cell. The chain folds back so that bases pair up. Its shape decides what it does.`,
        R`Model a fold as arcs joining positions $1,\dots,n$. Each position has at most one arc, arcs don't cross, and at least one base lies under each arc, because the chain can't bend sharply. (Real RNA needs about three.) Let $S(n)$ be the number of folds if any two bases may pair.`,
        R`Look at the last base. Either it is free, or it pairs with base $k$, which splits the rest into two independent parts: $$S(n) = S(n-1) + \sum_{k=1}^{n-2}S(k-1)\,S(n-1-k).$$ Its generating function shows that $S(n)$ grows like $2.618^n$ over a power of $n$.`,
        R`That is too many to check. But replacing "add the counts" by "take the best score" in the same recurrence finds the best fold in about $n^3$ steps. This is **dynamic programming**, and folding software is built on it.`,
      ],
      fig: () => {
        const X = (i) => 22 + 33 * (i - 1), arc = (i, j, c) => P.path(`M${X(i)} 120A${(X(j) - X(i)) / 2} ${((X(j) - X(i)) / 2) * 0.78} 0 0 1 ${X(j)} 120`, { c, w: 2.4 });
        return fig.draw(340, 160, [P.line(X(1), 120, X(10), 120, { w: 1.4 }), arc(1, 7, 2), arc(2, 6, 2), ...Array.from({ length: 10 }, (_, i) => P.dot(X(i + 1), 120, "", { c: 1, r: 4.5 }) + P.text(X(i + 1), 140, i + 1, { size: 12 }))], "Ten bases on a line with two nested arcs");
      },
      cap: "A fold of ten bases with two pairs, 1 with 7 and 2 with 6.",
      ex: {
        q: R`Starting from $S(0) = S(1) = S(2) = 1$, find $S(5)$. A transfer RNA has 76 bases. About how many folds would this count give, and how many steps does an $n^3$ method need?`,
        s: [R`$S(3) = S(2) + S(0)S(1) = 2$ and $S(4) = S(3) + S(0)S(2) + S(1)S(1) = 4$.`, R`$S(5) = S(4) + S(0)S(3) + S(1)S(2) + S(2)S(1) = 4 + 2 + 1 + 1 = 8$.`, R`Going on to $n = 76$ gives about $9\times10^{28}$ folds. Only some pairs of bases bond, so the true number is smaller but still huge. The fast method needs about $76^3\approx 440\,000$ steps.`],
        a: R`$S(5) = 8$. For 76 bases there are about $10^{29}$ folds, but only about $440\,000$ steps.`,
        v: () => { const S = [1, 1, 1]; for (let n = 3; n <= 76; n++) { S[n] = S[n - 1]; for (let k = 1; k <= n - 2; k++) S[n] += S[k - 1] * S[n - 1 - k]; } const brute = (n) => { const go = (i, st) => (i === n ? (st.length ? 0 : 1) : go(i + 1, st) + go(i + 1, [...st, i]) + (st.length && i - st[st.length - 1] > 1 ? go(i + 1, st.slice(0, -1)) : 0)); return go(0, []); }; return [[brute(3), 2], [brute(4), 4], [brute(5), 8], [S[5], 8], [S[76], 9.3e28, 0.05], [76 ** 3, 440000]]; },
      },
      src: [["OEIS A004148: counts of RNA secondary structures", "https://oeis.org/A004148"], ["Clote: Asymptotic connectivity for the network of RNA secondary structures", "https://arxiv.org/abs/1508.03815"]],
    },
    {
      id: "worm-brain", title: "The wiring of a worm's brain", field: "neuro", uses: ["graphs"],
      tags: "neural network connectome c elegans small world brain neurons synapse path length clustering watts strogatz random graph",
      sum: "As a graph, a nervous system has short paths and tight clusters at the same time.",
      what: [
        R`The worm *C. elegans* is about a millimetre long and has 302 nerve cells. The connections between them have been mapped. That map is a graph: cells are vertices, and an edge means two cells have a contact that passes signals.`,
        R`Two numbers describe it. The **path length** $L$ is the average number of edges on the shortest path between two cells. The **clustering** $C$ is the chance that two neighbours of a cell are joined to each other.`,
        R`Compare with a random graph with the same $n$ vertices and average degree $d$. There, two neighbours of a cell are joined no more often than any two cells, so $$C_{\text{rand}}\approx\frac dn,\qquad L_{\text{rand}}\approx\frac{\ln n}{\ln d},$$ since about $d^L$ cells lie within $L$ steps.`,
        R`The worm has nearly the short paths of a random graph but far more clustering. Such graphs are called **small worlds**. Signals cross quickly, while local groups stay closely linked. Why evolution gave this pattern is still argued about.`,
      ],
      ex: {
        q: R`In the 1998 study by Watts and Strogatz, the worm's graph had $n = 282$ cells and average degree $d = 14$, with measured $L = 2.65$ and $C = 0.28$. Compare with a random graph. How many edges are there?`,
        s: [R`The degrees add to twice the number of edges, so there are $\dfrac{282\times14}{2} = 1974$ edges.`, R`Random: $C\approx\dfrac{14}{282}\approx 0.050$ and $L\approx\dfrac{\ln282}{\ln14}\approx 2.14$.`, R`The worm's paths are only $2.65/2.14\approx 1.24$ times as long, but its clustering is $0.28/0.050\approx 5.6$ times as high.`],
        a: R`$1974$ edges, with nearly random path length but over $5$ times the clustering`,
        v: () => [[(282 * 14) / 2, 1974], [14 / 282, 0.05], [Math.log2(282) / Math.log2(14), 2.14], [2.65 / (Math.log(282) / Math.log(14)), 1.24], [(0.28 * 282) / 14, 5.6]],
      },
      src: [["Watts and Strogatz: Collective dynamics of small-world networks", "https://snap.stanford.edu/class/cs224w-readings/watts98smallworld.pdf"]],
    },
  ]);

  MQ.sci("numtheory", [
    {
      id: "shor", title: "Shor's algorithm for quantum computers", field: "quantum", uses: ["primroots", "fermat", "divis"],
      tags: "quantum computer computing factoring qubit rsa cryptography code breaking order period finding fourier security",
      sum: "Factoring becomes easy once you know an order mod n, and a quantum computer can find orders.",
      what: [
        R`Ordinary computers have no known fast way to factor a 600-digit number. In 1994 Peter Shor showed that a large quantum computer could do it. Most of his method is number theory.`,
        R`To factor an odd $N$, pick $a$ with $\gcd(a,N) = 1$ and find its **order** $r$, the least $r > 0$ with $a^r\equiv1\pmod N$. If $r$ is even, $$\left(a^{r/2} - 1\right)\left(a^{r/2} + 1\right)\equiv 0\pmod N.$$`,
        R`The first bracket is not divisible by $N$, since $r$ is the least such power. If the second isn't either, then $N$ divides the product but neither factor, so $\gcd\left(a^{r/2}-1, N\right)$ is a proper factor. If $N$ has two different prime factors, a random $a$ works at least half the time.`,
        R`Finding $r$ is the hard part. The powers $a^x \bmod N$ repeat with period $r$. A quantum computer holds many $x$ at once, and wave interference brings out the period. Machines so far can only do tiny cases.`,
      ],
      fig: () => fig.plot({ x: [0, 18.8], y: [0, 17.8], step: [3, 4], pts: Array.from({ length: 19 }, (_, x) => [x, powmod(2, x, 21), "", { c: x % 6 ? 1 : 2, r: 4.2 }]), segs: Array.from({ length: 18 }, (_, x) => [x, powmod(2, x, 21), x + 1, powmod(2, x + 1, 21), { c: 1, w: 1 }]), alt: "Powers of 2 modulo 21 repeating with period 6" }),
      cap: R`The powers $2^x \bmod 21$. They return to 1 every 6 steps, so the order is 6.`,
      ex: {
        q: R`Use the method to factor $N = 21$ with $a = 2$.`,
        s: [R`Powers of 2 mod 21: $2, 4, 8, 16, 11, 1$. So the order is $r = 6$, which is even.`, R`$2^{r/2} = 2^3 = 8$, and $8\not\equiv-1\pmod{21}$. Good.`, R`$\gcd(8-1, 21) = 7$ and $\gcd(8+1, 21) = 3$. The Euclidean algorithm does this quickly even for huge numbers.`],
        a: R`$21 = 7\times3$`,
        v: () => { let r = 1; while (powmod(2, r, 21) !== 1) r++; const h = powmod(2, r / 2, 21); return [[r, 6], [h, 8], [powmod(2, 5, 21), 11], [gcd(h - 1, 21), 7], [gcd(h + 1, 21), 3]]; },
      },
      src: [["Shor: Polynomial-Time Algorithms for Prime Factorization on a Quantum Computer", "https://arxiv.org/abs/quant-ph/9508027"]],
    },
    {
      id: "rsa", title: "Secret messages with public keys", field: "computing", uses: ["fermat", "congr", "primes"],
      tags: "rsa encryption cryptography internet security https digital signature euler totient modular exponentiation private key padlock",
      sum: "Euler's theorem lets strangers send secrets with a lock anyone can close but only one can open.",
      what: [
        R`To write to a website in secret, you and the site would seem to need a shared key first. **RSA** avoids this. The site publishes a lock and keeps the key.`,
        R`It picks two large primes $p, q$ and publishes $n = pq$ and an exponent $e$ coprime to $\varphi(n) = (p-1)(q-1)$. It keeps $d$ with $ed\equiv1\pmod{\varphi(n)}$, found by the Euclidean algorithm. A message is a number $m < n$, and $$c\equiv m^e,\qquad m\equiv c^d\pmod n.$$`,
        R`This works because $ed = 1 + k\varphi(n)$, so $c^d\equiv m\cdot\left(m^{\varphi(n)}\right)^k\equiv m$ by Euler's theorem, or by Fermat mod $p$ and mod $q$ if $m$ shares a factor with $n$.`,
        R`Knowing $\varphi(n)$ is as good as factoring $n$, and nobody has published a fast way to do that on ordinary computers. Nobody has proved there isn't one. Today RSA is used mostly for digital signatures, and real systems pad the message with random data first.`,
      ],
      ex: {
        q: R`A toy site uses $p = 13$, $q = 19$ and $e = 5$. Find its private key $d$, encrypt $m = 42$, and say how to decrypt.`,
        s: [R`$n = 247$ and $\varphi(n) = 12\times18 = 216$. Since $5\times173 = 865 = 4\times216 + 1$, $d = 173$.`, R`$42^2 = 1764\equiv35$, $42^4\equiv35^2 = 1225\equiv-10$, so $42^5\equiv-420\equiv74\pmod{247}$.`, R`The site computes $74^{173}\bmod 247$ by repeated squaring and gets back $42$.`],
        a: R`$d = 173$ and the encrypted message is $74$`,
        v: () => { let d = 1; while ((5 * d) % 216 !== 1) d++; let ph = 0; for (let i = 1; i < 247; i++) if (gcd(i, 247) === 1) ph++; return [[ph, 216], [d, 173], [powmod(42, 2, 247), 35], [powmod(42, 4, 247) - 247, -10], [powmod(42, 5, 247), 74], [powmod(74, 173, 247), 42]]; },
      },
      src: [["Rivest, Shamir and Adleman: the original RSA paper", "https://people.csail.mit.edu/rivest/Rsapaper.pdf"]],
    },
    {
      id: "cicadas", title: "Cicadas that wait 13 or 17 years", field: "bio", uses: ["divis", "primes"], research: true,
      tags: "periodical cicada insect prime number life cycle predator evolution least common multiple brood hybrid ecology swarm",
      sum: "Prime life cycles rarely line up with other cycles, which may be why these insects have them.",
      what: [
        R`In the eastern United States some cicadas live underground for 13 or 17 years, then almost all come out within weeks. Both numbers are prime. Is that chance?`,
        R`If one thing happens every $n$ years and another every $p$ years, and they once coincide, they coincide again every $$\operatorname{lcm}(n,p) = \frac{np}{\gcd(n,p)}\text{ years}.$$ A prime $n$ has $\gcd(n,p) = 1$ with every smaller $p$, so the meetings are as rare as possible.`,
        R`One idea is that this dodged enemies whose numbers rose every few years. Another is that it kept groups with different cycles from interbreeding, which would have produced young that came out alone and were eaten.`,
        R`Both are **hypotheses**. No predator with a matching cycle has been found, and computer models favour primes only under some assumptions. The arithmetic is certain. Its role in evolution is not.`,
      ],
      fig: () => fig.plot({ x: [0, 36.5], y: [0, 7], h: 170, step: [6, 10], segs: [...[0, 12, 24, 36].map((x) => [x, 4.2, x, 6, { c: 1, w: 4 }]), ...[0, 13, 26].map((x) => [x, 0.9, x, 2.7, { c: 2, w: 4 }])], pts: Array.from({ length: 10 }, (_, i) => i * 4).flatMap((x) => [[x, 3.45, "", { c: 3, r: 4 }]]), labels: [[6, 5.1, "every 12", { c: 1 }], [6.4, 1.7, "every 13", { c: 2 }]], alt: "Emergences every 12 and every 13 years against an enemy cycle of 4 years" }),
      cap: "Years along the bottom. Green dots are peaks of an enemy with a 4-year cycle.",
      ex: {
        q: R`Enemies might peak every 2, 3, 4, 5 or 6 years. For a 12-year and a 13-year insect, what share of emergences meets a peak, on average over the five? How often do the 13- and 17-year broods in one place come out together?`,
        s: [R`Emergences are $n$ years apart and meetings $\operatorname{lcm}(n,p)$ apart, so the share is $\dfrac{n}{\operatorname{lcm}(n,p)} = \dfrac{\gcd(n,p)}{p}$.`, R`For $n = 12$: $1, 1, 1, \tfrac15, 1$, with mean $0.84$. For $n = 13$: $\tfrac12, \tfrac13, \tfrac14, \tfrac15, \tfrac16$, with mean $0.29$.`, R`$\operatorname{lcm}(13,17) = 221$ years. Two neighbouring broods came out together in 2024, for the first time since 1803.`],
        a: R`$84\%$ for 12 years and $29\%$ for 13 years. The broods meet every $221$ years.`,
        v: () => { const sh = (n) => { let hit = 0; for (let p = 2; p < 7; p++) { let h = 0; for (let k = 0; k < 60; k++) if ((k * n) % p === 0) h++; hit += h / 60; } return hit / 5; }; let y = 13; while (y % 17) y += 13; return [[sh(12), 0.84], [sh(13), 0.29], [y, 221], [2024 - 1803, 221]]; },
      },
      src: [["Tanaka et al.: Allee effect in the selection for prime-numbered cycles in periodical cicadas", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2690011/"]],
    },
    {
      id: "diffuser", title: "Concert halls tuned by squares mod p", field: "waves", uses: ["quadrec", "congr"],
      tags: "sound acoustics schroeder diffuser quadratic residue gauss sum echo music studio wall reflection scattering panel",
      sum: "A wall with wells of depth n squared mod p scatters sound evenly, thanks to Gauss sums.",
      what: [
        R`A flat wall sends sound back in one direction, which makes harsh echoes. In the 1970s Manfred Schroeder designed panels that spread sound evenly. They are rows of narrow wells, and number theory sets the depths.`,
        R`Choose an odd prime $p$ and a design wavelength $\lambda$. Well number $n$ has depth $$h_n = \frac{\lambda}{2p}\,s_n,\qquad s_n = n^2\bmod p.$$ Sound goes down and back up, so it returns shifted by the fraction $2h_n/\lambda = s_n/p$ of a cycle.`,
        R`Far away, the sound in the $m$-th special direction is the sum of these shifted waves, $\displaystyle\sum_{n=0}^{p-1}e^{2\pi i(n^2 + mn)/p}$. Since $2$ has an inverse mod $p$, complete the square: $n^2 + mn\equiv(n + m/2)^2 - m^2/4$.`,
        R`So every such sum is a **Gauss sum** times a number of size 1, and its size is exactly $\sqrt p$. All these directions get equal loudness. Real panels have finite width and thick walls between wells, so the result is only close to even.`,
      ],
      fig: () => { const s = Array.from({ length: 14 }, (_, n) => (n * n) % 7), it = []; s.forEach((d, n) => { it.push(P.rect(16 + n * 22, 42 + d * 22, 22, 126 - d * 22, { c: 1, fill: true, w: 1.2 }), P.text(27 + n * 22, 182, d, { size: 12 }), P.line(16 + n * 22, 42, 16 + n * 22, 168, { w: 2 })); }); return fig.draw(340, 196, [...it, P.line(324, 42, 324, 168, { w: 2 }), P.arrow(120, 4, 120, 34, { c: 2, w: 2.4 }), P.arrow(220, 4, 220, 34, { c: 2, w: 2.4 }), P.text(170, 18, "sound", { c: 2 })], "Cross-section of a diffuser with well depths from squares modulo 7"); },
      cap: R`Two periods of a panel for $p = 7$, seen from the side, with $n^2\bmod 7$ below each well.`,
      ex: {
        q: R`Design a panel with $p = 7$ for sound of $500$ Hz. Sound travels at $343$ m/s. How deep are the wells, and how large is the sum for each direction?`,
        s: [R`$\lambda = 343/500 = 0.686$ m, so the depth unit is $\dfrac{\lambda}{2p} = \dfrac{0.686}{14} = 0.049$ m.`, R`$n^2\bmod 7$ for $n = 0,\dots,6$ is $0,1,4,2,2,4,1$. The depths are $0$, $4.9$, $19.6$, $9.8$, $9.8$, $19.6$ and $4.9$ cm.`, R`Each sum has size $\sqrt7\approx 2.65$. A flat wall would give $7$ in one direction and $0$ in the others.`],
        a: R`Depths up to $19.6$ cm, with size $\sqrt7\approx 2.65$ in every direction`,
        v: () => { const u = 343 / 500 / 14, S = [0, 1, 2, 3, 4, 5, 6].map((m) => { let a = 0, b = 0; for (let n = 0; n < 7; n++) { const t = (2 * Math.PI * (((n * n) % 7) + m * n)) / 7; a += Math.cos(t); b += Math.sin(t); } return [Math.hypot(a, b), 2.65]; }); return [[u, 0.049], [400 * u, 19.6], [200 * u, 9.8], ...S]; },
      },
      src: [["Stanford CCRMA: The Quadratic Residue Diffuser", "https://ccrma.stanford.edu/~kglee/pubs/2dmesh_QRD_rev1/node2.html"]],
    },
    {
      id: "radar", title: "Radar ranges from remainders", field: "eng", uses: ["crt", "congr"],
      tags: "radar chinese remainder theorem range ambiguity pulse repetition frequency aircraft echo distance signal doppler",
      sum: "Each radar pulse rate gives a distance mod something, and the Chinese remainder theorem joins them.",
      what: [
        R`A radar sends a pulse and times the echo. Radio waves go out and back at the speed of light $c$, so an echo after time $t$ means a distance of $ct/2$.`,
        R`Radars that also measure speed send thousands of pulses a second, so the echo of one pulse may arrive after the next has left. If the pulses are $T$ apart, the radar only learns the distance **modulo** $R = cT/2$.`,
        R`So it switches between pulse rates. Measure distance in whole range cells and choose the $R_i$ to be pairwise coprime. Then $$x\equiv r_1\!\!\pmod{R_1},\quad x\equiv r_2\!\!\pmod{R_2},\quad x\equiv r_3\!\!\pmod{R_3}$$ has exactly one solution below $R_1R_2R_3$.`,
        R`A small error in one $r_i$ can move the answer a long way. Real systems therefore look for near matches, and several targets at once need extra checks.`,
      ],
      ex: {
        q: R`A radar with $1$ km cells uses three pulse rates with $R = 7$, $8$ and $9$ km. A plane shows up at $3$, $5$ and $1$ km. Where is it? What pulse rate gives $R = 7$ km?`,
        s: [R`Combine mod 8 and mod 9: the numbers $1, 10, 19, 28, 37,\dots$ are $1$ mod $9$, and $37\equiv5\pmod8$. So $x\equiv37\pmod{72}$.`, R`Now mod 7: $37 + 72k\equiv2 + 2k\equiv3$, so $2k\equiv1$ and $k\equiv4\pmod7$. Then $x = 37 + 288 = 325$.`, R`It is unique below $7\cdot8\cdot9 = 504$ km. The pulse rate is $\dfrac{c}{2R} = \dfrac{3\times10^8}{2(7000)}\approx 21\,400$ per second.`],
        a: R`$325$ km away. The $7$ km setting sends about $21\,400$ pulses a second.`,
        v: () => { const X = []; for (let x = 0; x < 504; x++) if (x % 7 === 3 && x % 8 === 5 && x % 9 === 1) X.push(x); return [[X.length, 1], [X[0], 325], [7 * 8 * 9, 504], [299792458 / 14000, 21400]]; },
      },
      src: [["O'Donnell, Radar Systems Engineering, lecture 13: Doppler filtering and ambiguities", "https://gmoein.github.io/files/MIT%20Graduate%20Radar%20Course/Radar%202009%20A_13%20Clutter%20Rejection%20-%20Doppler%20Filtering.pdf"], ["Range ambiguity resolution (Wikipedia)", "https://en.wikipedia.org/wiki/Range_ambiguity_resolution"]],
    },
  ]);

  MQ.sci("probability", [
    {
      id: "geiger", title: "The random clicks of a Geiger counter", field: "quantum", uses: ["contrv", "discreterv", "limitth"],
      tags: "radioactive decay half-life poisson exponential distribution memoryless nuclear physics radiation counting error detector quantum mechanics",
      sum: "Atoms do not age, and that single fact forces exponential waits and Poisson counts.",
      what: [
        R`An unstable atom, such as carbon-14, will break down at some moment, giving off radiation. Quantum physics gives only a chance per second, $\lambda$. It also says the atom does not age: one that has lasted a thousand years is no nearer its end than a new one.`,
        R`So the lifetime $T$ is **memoryless**: $P(T > s + t \mid T > s) = P(T > t)$. The only continuous distribution with this property is the exponential, $$P(T > t) = e^{-\lambda t}.$$ The half-life solves $e^{-\lambda t} = \tfrac12$, so it is $\ln2/\lambda$.`,
        R`A sample may have $10^{20}$ atoms, each with a tiny chance of decaying in the next second. The number that do is binomial with huge $n$ and tiny $p$, which is very nearly **Poisson** with mean $\mu = np$. Its variance is also $\mu$.`,
        R`So a count of $N$ clicks is uncertain by about $\sqrt N$. Every laboratory that counts radiation uses this rule.`,
      ],
      fig: () => fig.bars(Array.from({ length: 9 }, (_, k) => k), Array.from({ length: 9 }, (_, k) => +((Math.exp(-3) * 3 ** k) / fact(k)).toFixed(2)), { w: 340, alt: "Poisson probabilities with mean 3 for 0 to 8 clicks" }),
      cap: "Chance of each number of clicks in one second when the average is 3.",
      ex: {
        q: R`A counter near a weak source averages $3$ clicks a second. What is the chance of a silent second? If you count for $100$ seconds, how well do you know the rate?`,
        s: [R`With $\mu = 3$, $P(0) = e^{-3}\approx 0.050$. About one second in twenty is silent.`, R`In $100$ s the count is Poisson with mean $300$ and standard deviation $\sqrt{300}\approx 17.3$.`, R`By the central limit theorem it is nearly normal, so the rate is known to about $0.17$ per second (one standard deviation), or $5.8\%$. Counting four times as long would halve this.`],
        a: R`$5\%$ of seconds are silent. The rate is known to about $6\%$.`,
        v: () => { let m = 0, s = 0, p = Math.exp(-300); for (let k = 0; k < 600; k++) { if (k) p *= 300 / k; m += k * p; s += k * k * p; } const sd = Math.sqrt(s - m * m); return [[(1 - 3e-6) ** 1e6, 0.05], [sd, 17.3], [sd / 100, 0.17, 0.02], [(100 * sd) / 300, 5.8]]; },
      },
      src: [["OpenStax University Physics 3, 10.3: Radioactive Decay", "https://openstax.org/books/university-physics-volume-3/pages/10-3-radioactive-decay"]],
    },
    {
      id: "gas-speeds", title: "How fast air molecules move", field: "thermo", uses: ["contrv", "joint", "expect"],
      tags: "maxwell boltzmann distribution kinetic theory gas temperature nitrogen speed normal pressure",
      sum: "Three independent normal velocities combine into the spread of speeds in a gas.",
      what: [
        R`Air feels still, but its molecules fly about and collide billions of times a second. No single speed describes them. A distribution does.`,
        R`Let a molecule's velocity be $(V_x, V_y, V_z)$. Maxwell assumed the components are independent and that no direction is special, so the joint density depends only on $v^2 = v_x^2 + v_y^2 + v_z^2$. Only normal densities do both. The variance turns out to be $k_BT/m$, with $T$ the temperature and $m$ the mass.`,
        R`A shell of radius $v$ has area $4\pi v^2$, so the speed has density $$f(v) = 4\pi v^2\left(\frac{m}{2\pi k_BT}\right)^{3/2}e^{-mv^2/2k_BT}.$$`,
        R`Expectations then give measurable things. $E[v^2] = 3k_BT/m$ sets the pressure. The long right tail explains why evaporation and many reactions happen at all: a few molecules are always much faster than average.`,
      ],
      fig: () => { const f = (T) => (v) => { const s2 = (1.380649e-23 * T) / 4.652e-26; return 1000 * 4 * Math.PI * v * v * (2 * Math.PI * s2) ** -1.5 * Math.exp((-v * v) / (2 * s2)); }; return fig.plot({ x: [0, 1500], y: [0, 2.3], step: [300, 0.5], fns: [{ f: f(300), c: 1 }, { f: f(900), c: 2 }], labels: [[640, 1.75, "300 K", { c: 1 }], [1130, 0.95, "900 K", { c: 2 }]], alt: "Speed densities of nitrogen at 300 and 900 kelvin" }); },
      cap: "Density of speeds (m/s) for nitrogen, times 1000, at room temperature and when hot.",
      ex: {
        q: R`Find the mean speed and the root-mean-square speed of nitrogen molecules ($m = 4.65\times10^{-26}$ kg) at $300$ K, using $k_B = 1.381\times10^{-23}$ J/K.`,
        s: [R`Each component has standard deviation $\sigma = \sqrt{\dfrac{k_BT}{m}} = \sqrt{\dfrac{4.14\times10^{-21}}{4.65\times10^{-26}}}\approx 298$ m/s.`, R`$E[v^2] = 3\sigma^2$, so the root-mean-square speed is $\sqrt3\,\sigma\approx 517$ m/s.`, R`$E[v] = \displaystyle\int_0^\infty vf(v)\,dv = \sigma\sqrt{8/\pi}\approx 476$ m/s. It is the smaller of the two because the variance of $v$ is positive.`],
        a: R`Mean about $476$ m/s and root-mean-square about $517$ m/s, both faster than sound`,
        v: () => { const s = Math.sqrt((1.381e-23 * 300) / 4.65e-26), f = (v) => 4 * Math.PI * v * v * (2 * Math.PI * s * s) ** -1.5 * Math.exp((-v * v) / (2 * s * s)); return [[num.int(f, 0, 4000), 1], [s, 298], [num.int((v) => v * f(v), 0, 4000), 476], [Math.sqrt(num.int((v) => v * v * f(v), 0, 4000)), 517]]; },
      },
      src: [["OpenStax University Physics 2, 2.4: Distribution of Molecular Speeds", "https://openstax.org/books/university-physics-volume-2/pages/2-4-distribution-of-molecular-speeds"]],
    },
    {
      id: "screening", title: "False alarms in disease screening", field: "medicine", uses: ["condit"],
      tags: "bayes theorem medical test cancer mammogram positive predictive value sensitivity specificity prevalence base rate diagnosis false positive",
      sum: "For a rare disease, most positive screening tests can be wrong, and Bayes' rule says how many.",
      what: [
        R`Screening means testing people who feel well. Three numbers describe it. The **prevalence** $P(D)$ is the share who have the disease. The **sensitivity** $P(+\mid D)$ is the share of ill people who test positive. The **false positive rate** is $P(+\mid D^c)$.`,
        R`A worried patient wants a different number, $P(D\mid+)$. Bayes' rule turns the condition round: $$P(D\mid+) = \frac{P(+\mid D)P(D)}{P(+\mid D)P(D) + P(+\mid D^c)P(D^c)}.$$`,
        R`If the disease is rare, $P(D^c)$ is close to 1, and even a small false positive rate can fill the denominator. This is a fact about the mix of people tested, not a fault of the test.`,
        R`In odds it is simpler: odds after the test are odds before times $\dfrac{P(+\mid D)}{P(+\mid D^c)}$. This is why a positive screen leads to a second, different test and not straight to treatment.`,
      ],
      fig: () => fig.tree([["ill", "0.008", [["+", "0.90"], ["−", "0.10"]]], ["well", "0.992", [["+", "0.07"], ["−", "0.93"]]]], { alt: "Probability tree for a screening test" }),
      cap: "The two + branches have chances 0.0072 and 0.0694. Only the first is a true alarm.",
      ex: {
        q: R`In an age group $0.8\%$ have a cancer. A scan finds $90\%$ of cancers but also flags $7\%$ of healthy people. How likely is cancer after a positive scan? After a second positive on another test with the same error rates, if its errors are independent?`,
        s: [R`Of $10\,000$ people, $80$ are ill and $72$ of them test positive. Of $9920$ healthy people about $694$ test positive.`, R`$P(D\mid+) = \dfrac{72}{72 + 694}\approx 0.094$.`, R`In odds: $\dfrac{0.094}{0.906}\approx 0.104$, times $\dfrac{0.90}{0.07}\approx 12.9$, gives $1.33$. That is a probability of $\dfrac{1.33}{2.33}\approx 0.57$.`],
        a: R`About $9.4\%$ after one positive and $57\%$ after two`,
        v: () => { const P2 = (k) => { const a = 0.008 * 0.9 ** k, b = 0.992 * 0.07 ** k; return a / (a + b); }; return [[9920 * 0.07, 694], [0.992 * 0.07, 0.0694], [0.008 * 0.9, 0.0072], [P2(1), 0.094], [P2(1) / (1 - P2(1)), 0.104], [0.9 / 0.07, 12.9], [P2(2) / (1 - P2(2)), 1.33], [P2(2), 0.57]]; },
      },
      src: [["Screening tests: a review with examples (PMC)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4389712/"]],
    },
    {
      id: "drift", title: "Genes lost by luck in small populations", field: "genetics", uses: ["discreterv", "expect", "condit"],
      tags: "genetic drift wright fisher allele evolution conservation heterozygosity fixation binomial inheritance zoo",
      sum: "Each generation is a binomial draw from the last, so gene frequencies wander until one form wins.",
      what: [
        R`A gene can come in two forms, or alleles, $A$ and $a$. Each of $N$ animals carries two copies, so there are $2N$ copies in all. Even if neither form is better, their shares change from one generation to the next by chance.`,
        R`The Wright-Fisher model says each copy in the next generation is picked at random from the present ones. If $A$ now has share $p$, its next count is binomial: $$X\sim\text{Bin}(2N, p),\qquad E\left[\tfrac{X}{2N}\right] = p,\qquad \Var\left(\tfrac{X}{2N}\right) = \frac{p(1-p)}{2N}.$$`,
        R`The share has no tendency up or down, yet with no new mutations it keeps moving until it sticks at 0 or 1. Its expectation never changes, so the chance that $A$ finally takes over is exactly its starting share $p$.`,
        R`Two random copies differ with chance $H = 2p(1-p)$. On average $H$ shrinks by the factor $1 - \tfrac{1}{2N}$ each generation. Small herds lose variety fast, which is one reason zoos exchange animals.`,
      ],
      fig: () => { let s = 11; const u = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; const run = (n, g) => { let p = 0.5; const o = [p]; for (let t = 0; t < g; t++) { let k = 0; for (let i = 0; i < n; i++) if (u() < p) k++; p = k / n; o.push(p); } return along(o, 1); }; return fig.plot({ x: [0, 60], y: [0, 1.04], step: [10, 0.2], fns: [0, 1, 2, 3].map(() => ({ f: run(40, 61), c: 2, w: 1.8 })).concat([0, 1].map(() => ({ f: run(4000, 61), c: 1, w: 2.4 }))), labels: [], alt: "Simulated allele shares over 60 generations in small and large populations" }); },
      cap: "Simulated share of one allele over 60 generations: four herds of 20 (orange) and two of 2000 (blue).",
      ex: {
        q: R`A herd has $N = 50$ animals, and an allele has share $p = 0.3$. How far does its share typically move in one generation? How many generations halve the average variety $H$? What is the chance the allele is finally lost?`,
        s: [R`The standard deviation is $\sqrt{\dfrac{0.3\times0.7}{100}}\approx 0.046$.`, R`$H$ is multiplied by $1 - \tfrac1{100} = 0.99$ each time. $0.99^t = \tfrac12$ gives $t = \dfrac{\ln2}{-\ln0.99}\approx 69$ generations.`, R`It takes over with chance $0.3$, so it is lost with chance $0.7$.`],
        a: R`About $0.046$ per generation, $69$ generations, and a $70\%$ chance of loss`,
        v: () => { const n = 100; let m = 0, q = 0, h = 0; for (let k = 0; k <= n; k++) { const w = choose(n, k) * 0.3 ** k * 0.7 ** (n - k), x = k / n; m += w * x; q += w * x * x; h += w * 2 * x * (1 - x); } const M = 20; let d = Array(M + 1).fill(0); d[6] = 1; for (let t = 0; t < 250; t++) { const e = Array(M + 1).fill(0); d.forEach((w, i) => { for (let k = 0; k <= M; k++) e[k] += w * choose(M, k) * (i / M) ** k * (1 - i / M) ** (M - k); }); d = e; } return [[Math.sqrt(q - m * m), 0.046], [h / 0.42, 0.99, 1e-6], [Math.log(0.5) / Math.log(h / 0.42), 69], [d[0], 0.7]]; },
      },
      src: [["OpenStax Biology 2e, 19.2: Population Genetics", "https://openstax.org/books/biology-2e/pages/19-2-population-genetics"], ["Scitable (Nature Education): Genetic drift", "https://www.nature.com/scitable/definition/genetic-drift-201/"]],
    },
    {
      id: "uncertainty", title: "Heisenberg's uncertainty principle", field: "quantum", uses: ["contrv", "expect"],
      tags: "quantum mechanics position momentum standard deviation variance wavefunction density gaussian minimum uncertainty electron",
      sum: "The famous trade-off in quantum physics is an inequality between two standard deviations.",
      what: [
        R`Prepare many electrons in the same way. Measure position on half of them and momentum (mass times velocity) on the rest. Each set of results has a distribution, with a standard deviation $\sigma_x$ or $\sigma_p$. For every possible preparation, $$\sigma_x\,\sigma_p\ge\frac\hbar2,\qquad \hbar = 1.055\times10^{-34}\text{ J s}.$$`,
        R`The density of position is $|\psi(x)|^2$, where $\psi$ is the electron's wavefunction. The momentum density comes from its Fourier transform, and a narrow function always has a wide transform. For a real $\psi$ that is zero at both ends, $E[p] = 0$ and $E[p^2] = \hbar^2\displaystyle\int\psi'(x)^2\,dx$.`,
        R`This is not about clumsy measurement. No preparation has both spreads small. Equality needs $|\psi|^2$ to be a normal density. For a real $\psi$ that is also enough.`,
        R`It also helps explain why atoms don't collapse: squeezing an electron towards the nucleus makes its typical momentum, and so its energy, larger.`,
      ],
      fig: () => fig.plot({ x: [-3.6, 3.6], y: [0, 1.2], nonum: true, step: [1, 0.3], fns: [{ f: (x) => bell(x / 0.36) / 0.36, c: 1 }, { f: (x) => bell(x / 1.39) / 1.39, c: 2 }], labels: [[1.2, 0.95, "position", { c: 1 }], [2.5, 0.28, "momentum", { c: 2 }]], alt: "A narrow position density and a wide momentum density" }),
      cap: "A state with a narrow position density has a wide momentum density.",
      ex: {
        q: R`An electron in a box $0\le x\le L$ in its lowest state has position density $\tfrac2L\sin^2\tfrac{\pi x}{L}$. Find $\sigma_x$ and $\sigma_p$ and check the inequality.`,
        s: [R`By symmetry $E[x] = \tfrac L2$. Integrating by parts, $E[x^2] = L^2\left(\tfrac13 - \tfrac1{2\pi^2}\right)$, so $\sigma_x = L\sqrt{\tfrac1{12} - \tfrac1{2\pi^2}}\approx 0.181L$.`, R`$\psi' = \sqrt{\tfrac2L}\,\tfrac\pi L\cos\tfrac{\pi x}L$, so $E[p^2] = \hbar^2\tfrac{\pi^2}{L^2}$ and $\sigma_p = \dfrac{\pi\hbar}{L}$.`, R`The product is $0.181\pi\hbar\approx 0.568\hbar$, just above the limit $0.5\hbar$, whatever the size of the box.`],
        a: R`$\sigma_x\approx0.181L$, $\sigma_p = \pi\hbar/L$, with product $0.568\hbar\ge\tfrac12\hbar$`,
        v: () => { const f = (x) => 2 * Math.sin(Math.PI * x) ** 2, m = num.int((x) => x * f(x), 0, 1), s = Math.sqrt(num.int((x) => (x - m) ** 2 * f(x), 0, 1)), p = Math.sqrt(num.int((x) => num.d((y) => Math.SQRT2 * Math.sin(Math.PI * y), x) ** 2, 0, 1)); return [[s, 0.181], [p, Math.PI], [s * p, 0.568]]; },
      },
      src: [["OpenStax University Physics 3, 7.2: The Heisenberg Uncertainty Principle", "https://openstax.org/books/university-physics-volume-3/pages/7-2-the-heisenberg-uncertainty-principle"], ["Fitzpatrick, Quantum Mechanics: Heisenberg's Uncertainty Principle", "https://farside.ph.utexas.edu/teaching/qmech/Quantum/node39.html"]],
    },
  ]);

  MQ.sci("mathstats", [
    {
      id: "higgs", title: "Discovering the Higgs boson", field: "particle", uses: ["testing", "sampling"],
      tags: "cern lhc large hadron collider five sigma p-value likelihood ratio neyman pearson wilks poisson counts background signal significance",
      sum: "A likelihood ratio test measures how rarely chance alone would make a bump like a new particle's.",
      what: [
        R`The Higgs boson lives far too briefly to be seen. When protons collide at CERN it would add a few extra events, such as pairs of photons, at one energy. The same events also come from known processes, the **background**.`,
        R`The number of events $n$ in an energy window is Poisson. Test $H_0$: the mean is the background $b$, against $H_1$: the mean is larger. The likelihood ratio between the best fit $\hat\mu = n$ and $b$ gives $$q = 2\ln\frac{L(n)}{L(b)} = 2\left(n\ln\frac nb - (n-b)\right).$$`,
        R`By Wilks' theorem $q$ is nearly $\chi^2_1$ under $H_0$ when $b$ is large, so for $n > b$, $Z = \sqrt q$ acts like a standard normal score. For a fixed alternative, the Neyman-Pearson lemma says no other test of the same size has more power.`,
        R`Particle physics asks for $Z\ge5$, a tail chance of $2.9\times10^{-7}$. The bar is high because many windows are searched, so some will look odd by luck, and because $b$ is uncertain. Two experiments passed it in July 2012.`,
      ],
      fig: () => { const B = (m) => 100 * Math.exp(-(m - 110) / 35), d = [1.5, -4, 3, -2, 5, 2, -3, 24, 27, 4, -2, 3, -4, 1, 2.5, -1], pts = d.map((e, i) => [111 + 2.6 * i, B(111 + 2.6 * i) + e, "", { c: 0, r: 3.4 }]); return fig.plot({ x: [108, 154], y: [0, 112], step: [10, 20], fns: [{ f: B, c: 1, dash: true, from: 110, to: 152 }, { f: (m) => B(m) + 31 * Math.exp(-((m - 130.4) ** 2) / 5), c: 2, from: 110, to: 152 }], pts, labels: [[140, 80, "signal", { c: 2 }], [119, 46, "background", { c: 1 }]], alt: "Made-up event counts with a bump above a smooth background" }); },
      cap: "Made-up counts against energy. The question is whether the bump is luck.",
      ex: {
        q: R`In a simplified version, known processes should give $b = 100$ events in a window, and $n = 156$ are seen. Is it a discovery?`,
        s: [R`$q = 2\left(156\ln1.56 - 56\right) = 2(69.4 - 56)\approx 26.7$.`, R`$Z = \sqrt{26.7}\approx 5.17$.`, R`The one-sided tail of the normal beyond $5.17$ is about $1.2\times10^{-7}$, so it passes the five-sigma rule. The rough score $\dfrac{n-b}{\sqrt b} = 5.6$ would overstate it.`],
        a: R`Yes: $Z\approx5.17$, with $p\approx1.2\times10^{-7}$`,
        v: () => { const q = 2 * (156 * Math.log(1.56) - 56), Z = Math.sqrt(q); let t = Math.exp(-100), tail = 0; for (let k = 1; k < 500; k++) { t *= 100 / k; if (k >= 156) tail += t; } return [[156 * Math.log(1.56), 69.4], [q, 26.7], [Z, 5.17], [num.int(bell, Z, 12), 1.2e-7, 0.04], [num.int(bell, 5, 12), 2.9e-7, 0.02], [56 / 10, 5.6], [tail > 5e-8 && tail < 2.87e-7 ? 1 : 0, 1]]; },
      },
      src: [["ATLAS: Observation of a new particle in the search for the Standard Model Higgs boson", "https://arxiv.org/abs/1207.7214"], ["Particle Data Group: Statistics (review)", "https://pdg.lbl.gov/2024/reviews/rpp2024-rev-statistics.pdf"]],
    },
    {
      id: "super-resolution", title: "Seeing past the blur of a microscope", field: "bio", uses: ["quality", "estim"],
      tags: "super resolution fluorescence microscopy palm storm single molecule localization cramer rao fisher information diffraction limit cell protein nobel 2014",
      sum: "A molecule can be located far more finely than its blurred image, at a limit set by Cramér and Rao.",
      what: [
        R`Light is a wave, so even a perfect microscope turns a single molecule into a blur about 200 nanometres wide. For a century this hid most of the machinery inside cells.`,
        R`The way round it is estimation. Make one molecule glow at a time. Along one axis, its photons land at independent positions $X_i\sim N(\theta, \sigma^2)$, where $\theta$ is its true place and $\sigma$ the spread of the blur. The Fisher information in $N$ photons is $N/\sigma^2$, so every unbiased estimator has $$\operatorname{sd}(\hat\theta)\ge\frac{\sigma}{\sqrt N}.$$`,
        R`The sample mean reaches this bound. It is also the maximum likelihood estimator. A thousand photons sharpen the position about thirty times. Repeat for thousands of molecules and plot the estimates to build the picture.`,
        R`This idea shared the 2014 Nobel Prize in Chemistry. Camera pixels and stray light make the true bound somewhat worse, and there the mean is no longer best, so software fits by maximum likelihood.`,
      ],
      fig: () => { let s = 5; const u = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; const it = []; for (let i = 0; i < 260; i++) { const r = 34 * Math.sqrt(-2 * Math.log(u())), t = 2 * Math.PI * u(); if (r < 100) it.push(P.dot(150 + r * Math.cos(t), 112 + r * Math.sin(t), "", { c: 1, r: 1.8 })); } return fig.draw(320, 224, [...it, P.circle(150, 112, 34, { c: 0, dash: true }), P.dot(150, 112, "", { c: 2, r: 5 }), P.line(155, 108, 244, 46, { c: 2, w: 1.2 }), P.text(262, 36, "estimate", { c: 2 })], "Photon positions scattered around a molecule with the estimated centre marked"); },
      cap: "Each dot is one photon. The centre can be found much more finely than the spread.",
      ex: {
        q: R`A blur has $\sigma = 100$ nm. How well can a molecule be placed with $1000$ photons? How many photons are needed for $1$ nm?`,
        s: [R`For one photon the log-likelihood is $-\dfrac{(x-\theta)^2}{2\sigma^2}$ plus a constant, so the Fisher information is $\dfrac{1}{\sigma^2}$.`, R`With $N = 1000$: $\dfrac{100}{\sqrt{1000}}\approx 3.2$ nm, about the size of a protein.`, R`For $1$ nm, $N = \left(\dfrac{100}{1}\right)^2 = 10\,000$ photons. Many dyes burn out before giving that many.`],
        a: R`About $3.2$ nm with $1000$ photons. $1$ nm needs $10\,000$.`,
        v: () => { const I = num.int((x) => (x / 1e4) ** 2 * bell(x / 100) / 100, -1000, 1000); return [[I, 1e-4], [1 / Math.sqrt(1000 * I), 3.2, 0.02], [1 / I, 10000], [Math.sqrt(1000), 30, 0.06]]; },
      },
      src: [["Nobel Prize in Chemistry 2014: popular information", "https://www.nobelprize.org/prizes/chemistry/2014/popular-information/"], ["Mortensen et al.: Optimized localization analysis for single-molecule tracking", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3127582/"]],
    },
    {
      id: "hubble", title: "Measuring the expansion of the universe", field: "space", uses: ["linmod", "ci"],
      tags: "hubble constant hubble tension galaxy redshift cosmology least squares regression distance megaparsec",
      sum: "A least-squares line through galaxy data gives the expansion rate and its error bar.",
      what: [
        R`Light from distant galaxies is stretched to longer wavelengths, which shows they are moving away. Farther ones move faster. Over moderate distances, speed is proportional to distance: $$v_i = H_0d_i + \varepsilon_i.$$`,
        R`This is a regression through the origin. The slope $H_0$ is the **Hubble constant**, in km/s per megaparsec (1 Mpc is $3.26$ million light years). The errors $\varepsilon_i$ come mostly from galaxies' own motions through space, a few hundred km/s.`,
        R`Minimizing $\sum(v_i - Hd_i)^2$ gives $\hat H = \dfrac{\sum d_iv_i}{\sum d_i^2}$ with variance $\dfrac{\sigma^2}{\sum d_i^2}$. Far galaxies count most. If the errors are normal, $\hat H$ is also the maximum likelihood estimate.`,
        R`The hard part is the distances. Errors there are shared between galaxies and don't average out. Different methods now give about 67 and 73, with error bars that don't overlap, and nobody knows why.`,
      ],
      fig: () => fig.plot({ x: [0, 112], y: [0, 8.2], step: [20, 2], fns: [{ f: (d) => 0.07027 * d, c: 1 }], pts: [[20, 1.5], [40, 2.7], [60, 4.3], [80, 5.5], [100, 7.1]].map((p) => [...p, "", { c: 2, r: 4.5 }]), labels: [[33, 7, "speed (1000 km/s)"], [92, 1.1, "distance (Mpc)"]], alt: "Galaxy speed against distance with a fitted line through the origin" }),
      cap: "Five galaxies and the least-squares line through the origin.",
      ex: {
        q: R`Made-up data: distances $20, 40, 60, 80, 100$ Mpc and speeds $1500, 2700, 4300, 5500, 7100$ km/s. Estimate $H_0$ with a 95% confidence interval. (For 4 degrees of freedom, $t = 2.776$.)`,
        s: [R`$\sum d_iv_i = 1\,546\,000$ and $\sum d_i^2 = 22\,000$, so $\hat H\approx 70.3$.`, R`The residuals are about $95, -111, 84, -122, 73$. Their squares add to about $48\,400$, so $s = \sqrt{48\,400/4}\approx 110$ km/s.`, R`The standard error is $\dfrac{110}{\sqrt{22\,000}}\approx 0.74$, and the interval is $70.3\pm2.776(0.74)$, or $70.3\pm2.1$.`],
        a: R`$H_0 = 70.3\pm2.1$ km/s per Mpc`,
        v: () => { const d = [20, 40, 60, 80, 100], v = [1500, 2700, 4300, 5500, 7100], S = (H) => d.reduce((s, x, i) => s + (v[i] - H * x) ** 2, 0), H = bestX(S, 50, 90), s = Math.sqrt(S(H) / 4), se = s / Math.sqrt(22000); return [[H, 70.3], [S(H), 48400], [s, 110], [se, 0.74], [2.776 * se, 2.1, 0.03], [1500 - 20 * H, 95], [2700 - 40 * H, -111], [4300 - 60 * H, 84], [5500 - 80 * H, -122], [7100 - 100 * H, 73]]; },
      },
      src: [["OpenStax Astronomy 2e, 26.5: The Expanding Universe", "https://openstax.org/books/astronomy-2e/pages/26-5-the-expanding-universe"]],
    },
    {
      id: "vaccine", title: "Does the vaccine work?", field: "medicine", uses: ["bayes", "testing", "estim"],
      tags: "clinical trial covid mrna efficacy placebo randomized controlled trial beta binomial credible interval posterior pfizer biontech",
      sum: "A vaccine trial with 43,000 people comes down to 170 coin tosses with an unknown coin.",
      what: [
        R`In a trial, people are put at random into a vaccine group or a placebo group, which gets a dummy injection. Then everyone waits. **Efficacy** $V$ is the fraction by which the vaccine lowers the chance of falling ill.`,
        R`If the groups are equal, cases arise at rates in the ratio $(1-V):1$. Given the total number of cases $n$, the number $X$ in the vaccine group is binomial: $$X\mid n\sim\text{Bin}(n,\theta),\qquad\theta = \frac{1-V}{2-V}.$$ Conditioning on $n$ removes the unknown risk of infection.`,
        R`The maximum likelihood estimate is $\hat\theta = X/n$, and $V = 1 - \dfrac{\theta}{1-\theta}$. By invariance, $\hat V = 1 - \dfrac{X}{n-X}$.`,
        R`The 2020 trial of the BioNTech-Pfizer vaccine used a Bayesian plan with a Beta$(0.7, 1)$ prior on $\theta$, centred near $V = 30\%$. Beta is conjugate to the binomial, so the posterior is Beta$(0.7 + X,\ 1 + n - X)$.`,
      ],
      fig: () => { const lg = (t) => 7.7 * Math.log(t) + 162 * Math.log(1 - t), m = lg(7.7 / 169.7); const f = (V) => { const t = (1 - V / 100) / (2 - V / 100); return t <= 0 ? 0 : Math.exp(lg(t) - m) / (2 - V / 100) ** 2; }; return fig.plot({ x: [84, 100.4], y: [0, 1.15], step: [2, 0.5], area: [{ f, a: 90.3, b: 97.6, c: 1 }], fns: [{ f, c: 1, to: 99.99 }], labels: [[94.4, 0.3, "95%"], [87.5, 0.9, "posterior"]], alt: "Posterior density of vaccine efficacy concentrated between 90 and 98 percent" }); },
      cap: "Posterior for the efficacy in percent (heights are relative). The shaded part holds 95%.",
      ex: {
        q: R`The trial had $170$ cases: $8$ in the vaccine group and $162$ in the placebo group, of nearly equal size. Estimate the efficacy. How surprising is this if the true efficacy were only $30\%$?`,
        s: [R`$\hat\theta = \tfrac{8}{170}\approx 0.047$ and $\hat V = 1 - \tfrac{8}{162}\approx 0.951$.`, R`If $V = 0.3$, then $\theta = \tfrac{0.7}{1.7}\approx 0.412$. We would expect $170(0.412) = 70$ cases in the vaccine group, with standard deviation $\sqrt{170(0.412)(0.588)}\approx 6.4$.`, R`Seeing $8$ is $9.7$ standard deviations below. The posterior Beta$(8.7, 163)$ puts 95% of its weight on $V$ between $90.3\%$ and $97.6\%$.`],
        a: R`About $95\%$, with 95% credible interval $90.3\%$ to $97.6\%$`,
        v: () => { const t0 = 0.7 / 1.7, f = (t) => Math.exp(7.7 * Math.log(t || 1e-300) + 162 * Math.log(1 - t) + 35), T = num.int(f, 0, 0.3), cut = (V) => num.int(f, 0, (1 - V) / (2 - V)) / T, sd = Math.sqrt(170 * t0 * (1 - t0)); return [[8 / 170, 0.047], [1 - 8 / 162, 0.951], [t0, 0.412], [170 * t0, 70], [sd, 6.4], [(170 * t0 - 8) / sd, 9.7], [rootOf((V) => cut(V) - 0.975, 0.8, 0.95), 0.903, 2e-3], [rootOf((V) => cut(V) - 0.025, 0.95, 0.999), 0.976, 2e-3]]; },
      },
      src: [["Polack et al.: Safety and Efficacy of the BNT162b2 mRNA Covid-19 Vaccine", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7745181/"]],
    },
    {
      id: "atomic-clock", title: "The quantum noise of atomic clocks", field: "quantum", uses: ["quality", "estim"],
      tags: "cesium caesium fountain clock second time standard fisher information cramer rao projection noise standard quantum limit ramsey metrology entanglement",
      sum: "Each atom answers only yes or no, and the Cramér-Rao bound turns that into a limit on timekeeping.",
      what: [
        R`The second is defined by a microwave frequency that caesium atoms absorb, $9\,192\,631\,770$ Hz. A clock keeps a microwave source in step with the atoms by asking them, again and again, how far off it is.`,
        R`If the source is off by $\delta$ Hz, then after a time $T$ each atom has picked up a phase $\phi = 2\pi\delta T$. Measuring an atom gives only one of two answers, and quantum mechanics sets the chances: $$P(\text{yes}) = p(\phi) = \frac{1 + \cos\phi}{2}.$$`,
        R`So the data are Bernoulli, and the Fisher information per atom is $\dfrac{p'(\phi)^2}{p(1-p)} = \dfrac{\frac14\sin^2\phi}{\frac14\sin^2\phi} = 1$. With $N$ independent atoms, any unbiased estimate has $\operatorname{sd}(\hat\phi)\ge\dfrac{1}{\sqrt N}$.`,
        R`This is the **standard quantum limit**, and the best caesium clocks reach it. It assumes independent atoms. Entangled atoms can do better, which has been shown in laboratories and is being tested in new clocks.`,
      ],
      ex: {
        q: R`A clock uses $N = 10^6$ atoms with $T = 0.5$ s between its two microwave pulses. What is the smallest fractional frequency error in one run, and after $10\,000$ independent runs?`,
        s: [R`$\operatorname{sd}(\hat\phi)\ge\dfrac{1}{\sqrt{10^6}} = 10^{-3}$ radians.`, R`$\delta = \dfrac{\phi}{2\pi T}$, so $\operatorname{sd}(\hat\delta)\ge\dfrac{10^{-3}}{2\pi(0.5)}\approx 3.18\times10^{-4}$ Hz. Divide by $9.19\times10^9$ Hz to get $3.5\times10^{-14}$.`, R`Independent runs add information, so the error falls by $\sqrt{10\,000} = 100$, to $3.5\times10^{-16}$. That is one second in about 90 million years.`],
        a: R`$3.5\times10^{-14}$ in one run and $3.5\times10^{-16}$ after $10\,000$`,
        v: () => { const p = (f) => (1 + Math.cos(f)) / 2, I = num.d(p, 1.1) ** 2 / (p(1.1) * (1 - p(1.1))), d = 1 / Math.sqrt(1e6 * I) / Math.PI, r = d / 9192631770; return [[I, 1], [d, 3.18e-4], [r, 3.5e-14, 0.02], [1 / Math.sqrt(1e10 * I) / Math.PI / 9192631770, 3.5e-16, 0.02], [1 / (r / 100) / 3.156e7 / 1e6, 90, 0.03]]; },
      },
      src: [["NIST: Atomic Clocks", "https://www.nist.gov/atomic-clocks"], ["Ludlow et al.: Optical Atomic Clocks (review)", "https://arxiv.org/abs/1407.3493"]],
    },
  ]);

  MQ.sci("analysis", [
    {
      id: "hot-bar", title: "How a hot bar cools smoothly", field: "thermo", uses: ["uniform", "series"],
      tags: "heat equation fourier series conduction temperature diffusion weierstrass m-test metal copper smoothing thermal",
      sum: "The Weierstrass M-test proves that heat flow smooths out every jump at once.",
      what: [
        R`Heat a metal bar of length $L$ unevenly, then hold its ends at $0$ degrees. Fourier wrote its later temperature as an infinite series: $$u(x,t) = \sum_{n=1}^\infty b_n\,e^{-n^2t/\tau}\sin\frac{n\pi x}{L},\qquad\tau = \frac{L^2}{\pi^2\kappa}.$$ Here $\kappa$ says how fast heat spreads in the metal, and the $b_n$ come from the starting temperatures.`,
        R`Is the sum continuous? May we differentiate it term by term, as we must to check the heat equation? At $t = 0$ perhaps not: a bar with a sudden jump in temperature has a discontinuous limit.`,
        R`For $t\ge t_0 > 0$ everything works. If $|b_n|\le B$, each term is at most $M_n = Be^{-n^2t_0/\tau}$ and $\sum M_n$ converges. By the **M-test** the series converges uniformly, so $u$ is continuous.`,
        R`Differentiating only brings down powers of $n$, and $\sum n^ke^{-n^2t_0/\tau}$ still converges. So $u$ has derivatives of every order as soon as $t > 0$. The same bounds say how many terms are enough.`,
      ],
      fig: () => { const u = (t) => (x) => { let s = 0; for (let n = 1; n < 160; n += 2) s += ((400 / Math.PI / n) * Math.exp(-n * n * t)) * Math.sin(n * Math.PI * x); return s; }; return fig.plot({ x: [0, 1.02], y: [0, 112], step: [0.2, 20], fns: [{ f: () => 100, c: 0, dash: true, to: 1 }, { f: u(0.02), c: 1, to: 1 }, { f: u(0.2), c: 2, to: 1 }, { f: u(1), c: 3, to: 1 }], labels: [[0.5, 107, "t = 0.02 τ", { c: 1 }], [0.5, 72, "t = 0.2 τ", { c: 2 }], [0.5, 38, "t = τ", { c: 3 }]], alt: "Temperature along a bar at three times, smooth for every positive time" }); },
      cap: R`Temperature against $x/L$. The jumps at the ends vanish as soon as time starts.`,
      ex: {
        q: R`A $10$ cm copper bar ($\kappa = 1.11\times10^{-4}$ m²/s) starts at $100$ °C and its ends are then held at $0$ °C, so $b_n = \dfrac{400}{n\pi}$ for odd $n$ and $0$ for even $n$. At $t = \tau$, how hot is the middle, and how good is the first term alone?`,
        s: [R`$\tau = \dfrac{0.1^2}{\pi^2(1.11\times10^{-4})}\approx 9.1$ s.`, R`The first term at the middle is $\dfrac{400}{\pi}e^{-1}\approx 46.8$ °C.`, R`The rest is at most $\displaystyle\sum_{n\ge3}\frac{400}{n\pi}e^{-n^2}$ for every $x$. The first of these is $\dfrac{400}{3\pi}e^{-9}\approx 0.0052$, and the others are over a million times smaller.`],
        a: R`About $46.8$ °C after $9.1$ s. One term is right to about $0.005$ °C everywhere.`,
        v: () => { const N = 40, dx = 1 / N, r = 0.25; let u = Array(N + 1).fill(100); u[0] = u[N] = 0; const steps = Math.round(1 / (Math.PI ** 2 * r * dx * dx)); for (let k = 0; k < steps; k++) u = u.map((v, i) => (i && i < N ? v + r * (u[i - 1] - 2 * v + u[i + 1]) : 0)); return [[u[N / 2], 46.8], [0.01 / (Math.PI ** 2 * 1.11e-4), 9.1], [(400 / Math.PI / 3) * Math.exp(-9), 0.0052]]; },
      },
      src: [["Lebl, Differential Equations for Engineers: Separation of Variables and the Heat Equation", "https://www.jirka.org/diffyqs/html/heateq_section.html"]],
    },
    {
      id: "ground-state", title: "Trapping the lowest energy from above", field: "quantum", uses: ["reals", "riemann"],
      tags: "quantum mechanics variational principle ground state infimum trial wavefunction rayleigh ritz upper bound electron chemistry",
      sum: "The ground-state energy is an infimum, so every guess gives an upper bound.",
      what: [
        R`The lowest energy an atom can have is its **ground state**. Schrödinger's equation fixes it, but for more than one electron nobody has an exact formula for the answer.`,
        R`There is another description. For a particle of mass $m$ between walls at $0$ and $L$, $$E_0 = \inf_{\psi}\;\frac{\hbar^2}{2m}\cdot\frac{\int_0^L\psi'(x)^2\,dx}{\int_0^L\psi(x)^2\,dx},$$ over continuously differentiable $\psi\ne0$ with $\psi(0) = \psi(L) = 0$. The set of these energies is nonempty and bounded below by $0$, so completeness of $\R$ gives the infimum.`,
        R`A lower bound is under every element of the set. So **any** guess you try gives an energy at or above $E_0$, with no knowledge of the true answer. A lower result is always a better bound.`,
        R`Much chemistry software works this way for real molecules, with extra terms for the forces. Whether some $\psi$ attains the infimum is a separate question. Here one does.`,
      ],
      fig: () => fig.plot({ x: [0, 1.02], y: [0, 1.2], nonum: true, step: [0.25, 0.25], fns: [{ f: (x) => 4 * x * (1 - x), c: 2, to: 1 }, { f: (x) => Math.sin(Math.PI * x), c: 1, dash: true, to: 1 }], labels: [[0.5, 1.11, "guess x(L − x)", { c: 2 }], [0.5, 0.8, "true ground state", { c: 1 }]], alt: "A parabola close to the sine curve it approximates" }),
      cap: "A simple guess and the true lowest state, scaled to the same height.",
      ex: {
        q: R`Use the guess $\psi(x) = x(L-x)$. The exact answer is $\dfrac{\hbar^2}{2m}\cdot\dfrac{\pi^2}{L^2}$. How close is the bound? Evaluate both for an electron with $L = 1$ nm, where $\dfrac{\hbar^2}{2mL^2} = 0.0381$ eV.`,
        s: [R`$\displaystyle\int_0^L(L-2x)^2dx = \frac{L^3}{3}$ and $\displaystyle\int_0^Lx^2(L-x)^2dx = \frac{L^5}{30}$.`, R`The ratio is $\dfrac{10}{L^2}$, so $E_0\le10(0.0381) = 0.381$ eV.`, R`The exact value is $\pi^2(0.0381)\approx 0.376$ eV. Since $10/\pi^2\approx 1.013$, the guess is $1.3\%$ too high. It could not have been too low.`],
        a: R`$0.381$ eV, which is $1.3\%$ above the true $0.376$ eV`,
        v: () => { const a = num.int((x) => (1 - 2 * x) ** 2, 0, 1), b = num.int((x) => (x * (1 - x)) ** 2, 0, 1), u = 1.054572e-34 ** 2 / (2 * 9.10938e-31 * 1e-18) / 1.602177e-19; return [[1 / a, 3], [1 / b, 30], [u, 0.0381], [(u * a) / b, 0.381, 3e-3], [u * Math.PI ** 2, 0.376, 3e-3], [(a / b / Math.PI ** 2 - 1) * 100, 1.3, 0.03]]; },
      },
      src: [["Chemistry LibreTexts, 7.1: The Variational Method Approximation", "https://chem.libretexts.org/Bookshelves/Physical_and_Theoretical_Chemistry_Textbook_Maps/Physical_Chemistry_(LibreTexts)/07%3A_Approximation_Methods/7.01%3A_The_Variational_Method_Approximation"], ["Fitzpatrick, Quantum Mechanics: Variational Principle", "https://farside.ph.utexas.edu/teaching/qmech/Quantum/node127.html"]],
    },
    {
      id: "kepler-equation", title: "Where is Mars today?", field: "space", uses: ["seqs", "diff"],
      tags: "kepler equation orbit planet position contraction fixed point iteration cauchy sequence mean value theorem eccentricity astronomy comet",
      sum: "Kepler's equation has no formula for its solution, but a Cauchy sequence homes in on it.",
      what: [
        R`A planet moves round an ellipse, faster near the Sun. To find it at a given time, astronomers solve **Kepler's equation** $$E - e\sin E = M.$$ Here $M$ grows steadily with time, $e$ is the orbit's eccentricity ($0$ for a circle, below $1$ for an ellipse) and the angle $E$ gives the position. No formula for $E$ in ordinary functions exists.`,
        R`Write it as $E = g(E)$ with $g(E) = M + e\sin E$, and repeat $E_{k+1} = g(E_k)$. Since $|g'|\le e$, the mean value theorem gives $|E_{k+1} - E_k|\le e\,|E_k - E_{k-1}|$.`,
        R`So the steps shrink at least geometrically and the sequence is Cauchy. Completeness gives a limit, continuity of $g$ shows that the limit solves the equation, and $e < 1$ shows there is only one solution. Adding the geometric tail, $$|E_k - E|\le\frac{e^k}{1-e}\,|E_1 - E_0|.$$`,
        R`This settles existence, uniqueness and accuracy together. It also warns where the method is slow: for comets, with $e$ near 1.`,
      ],
      fig: () => { const e = 0.7, g = (x) => 0.6 + e * Math.sin(x), segs = []; let x = 0.15; segs.push([x, 0, x, g(x), { c: 2 }]); for (let i = 0; i < 7; i++) { const y = g(x); segs.push([x, y, y, y, { c: 2 }], [y, y, y, g(y), { c: 2 }]); x = y; } return fig.plot({ x: [0, 1.8], y: [0, 1.6], step: [0.5, 0.5], fns: [{ f: (t) => t, c: 0 }, { f: g, c: 1 }], segs, labels: [[0.5, 1.22, "g(E)", { c: 1 }], [1.52, 1.36, "E"]], alt: "Staircase iteration climbing to the fixed point" }); },
      cap: R`Iteration with $e = 0.7$ and $M = 0.6$. The staircase climbs to the crossing point.`,
      ex: {
        q: R`Mars has $e = 0.0934$. At a time when $M = 1$ radian, start from $E_0 = 1$ and iterate three times. How large can the error be? For Halley's comet, $e = 0.967$. How many steps does the bound ask for to reach $10^{-6}$ if $|E_1 - E_0| = 1$?`,
        s: [R`$E_1 = 1 + 0.0934\sin1\approx 1.0786$, $E_2\approx 1.0823$ and $E_3\approx 1.0825$.`, R`The error is at most $\dfrac{0.0934^3}{1 - 0.0934}(0.0786)\approx 7.1\times10^{-5}$ radians.`, R`For Halley, $\dfrac{0.967^k}{0.033}\le10^{-6}$ needs $k\ge\dfrac{\ln(3.3\times10^{-8})}{\ln0.967}$, which is $514$ steps. Newton's method is used instead.`],
        a: R`$E\approx1.0825$, right to within $7.1\times10^{-5}$. The comet needs about $514$ steps.`,
        v: () => { const S = rootOf((E) => E - 0.0934 * Math.sin(E) - 1, 0, 3); let E = 1; const L = [1, 2, 3].map(() => (E = 1 + 0.0934 * Math.sin(E))), B = (0.0934 ** 3 / 0.9066) * 0.0786; let k = 0, b = 1 / 0.033; while (b > 1e-6) { b *= 0.967; k++; } return [[L[0], 1.0786, 1e-4], [L[1], 1.0823, 1e-4], [L[2], 1.0825, 1e-4], [S, 1.0825, 1e-4], [B, 7.1e-5], [Math.abs(L[2] - S) <= B ? 1 : 0, 1], [k, 514, 1e-3]]; },
      },
      src: [["CSU Northridge: Numerical Solution of Kepler's Equation", "https://www.csun.edu/~hcmth017/master/node16.html"], ["OpenStax University Physics 1, 13.5: Kepler's Laws of Planetary Motion", "https://openstax.org/books/university-physics-volume-1/pages/13-5-keplers-laws-of-planetary-motion"]],
    },
    {
      id: "phase-change", title: "Why phase changes look perfectly sharp", field: "materials", uses: ["uniform", "contin"],
      tags: "phase transition magnet ferromagnet ising boiling freezing thermodynamic limit statistical mechanics pointwise convergence spin",
      sum: "Any finite magnet changes continuously. A true jump appears only in a non-uniform limit.",
      what: [
        R`Water at normal pressure boils at one temperature, and a cold magnet flips when the field crosses zero. Theory describes these as jumps or corners in a function. But for $N$ atoms, statistical physics computes everything from finite sums of exponentials, which are smooth. Where does the jump come from?`,
        R`Take a toy magnet of $N$ atomic magnets locked together, all up or all down. In a field $h$ the average magnetization, as a share of the maximum, is $$m_N(h) = \tanh(Nah),$$ where $a$ depends on the temperature. Each $m_N$ is continuous.`,
        R`As $N\to\infty$, $m_N(h)\to1$ for $h > 0$, $-1$ for $h < 0$, and $0$ at $h = 0$. A uniform limit of continuous functions is continuous, so this convergence **can't be uniform** near $0$. On $|h|\ge\delta > 0$ it is uniform.`,
        R`So a sharp transition is a statement about a limit. A real sample has about $10^{22}$ atoms, and the rounding is far too narrow to see. In real models such as Ising's, proving that the limit has a jump is much harder.`,
      ],
      fig: () => fig.plot({ x: [-3, 3], y: [-1.2, 1.2], nonum: true, step: [1, 0.5], fns: [{ f: (x) => Math.tanh(x), c: 1 }, { f: (x) => Math.tanh(4 * x), c: 2 }, { f: (x) => Math.tanh(40 * x), c: 3 }], labels: [[1.9, 0.77, "N", { c: 1 }], [0.8, 0.8, "4N", { c: 2 }], [-0.52, 0.8, "40N", { c: 3 }], [2.8, -0.14, "h"]], alt: "Magnetization curves getting steeper as the number of atoms grows" }),
      cap: "Magnetization against field. More atoms make a steeper curve, but never a jump.",
      ex: {
        q: R`Suppose $ah = 0.001$ for a certain weak field $h$. Find $m_N$ for $N = 100$, $1000$ and $10\,000$. What is $\sup_{h>0}|m_N(h) - 1|$, and what does it say?`,
        s: [R`$\tanh0.1\approx 0.0997$, $\tanh1\approx 0.762$, and $\tanh10\approx 1 - 4.1\times10^{-9}$.`, R`For every fixed $N$, $m_N(h)\to0$ as $h\to0^+$, so the supremum is $1$ for all $N$. It never shrinks, so the convergence on $h > 0$ is not uniform.`, R`On $h\ge\delta$ the supremum is $1 - \tanh(Na\delta)$, which tends to $0$. There the limit is safe to use.`],
        a: R`$0.0997$, $0.762$ and almost $1$. The supremum is $1$ for every $N$, so convergence is not uniform.`,
        v: () => { const m = (N, x) => (Math.exp(N * x) - Math.exp(-N * x)) / (Math.exp(N * x) + Math.exp(-N * x)); return [[m(100, 0.001), 0.0997], [m(1000, 0.001), 0.762], [2 * Math.exp(-20) / (1 + Math.exp(-20)), 4.1e-9], [1 - m(10000, 1e-9), 1]]; },
      },
      src: [["Kadanoff: More is the Same; Phase Transitions and Mean Field Theories", "https://arxiv.org/abs/0906.0653"]],
    },
    {
      id: "salt", title: "The energy that holds salt together", field: "chem", uses: ["series"],
      tags: "madelung constant sodium chloride ionic crystal lattice conditionally convergent series rearrangement coulomb bond alternating",
      sum: "The binding energy of salt is a conditionally convergent series, so the order of adding matters.",
      what: [
        R`Table salt is a cubic grid of sodium ions (charge $+$) and chloride ions (charge $-$), alternating in every direction. Opposite charges attract and like charges repel, with energy proportional to one over the distance.`,
        R`Fix one ion and let $r$ be the distance to its nearest neighbours. Adding its energy with every other ion gives $-\alpha\,\dfrac{e^2}{4\pi\varepsilon_0r}$, where $$\alpha = -\sum_{(i,j,k)\ne0}\frac{(-1)^{i+j+k}}{\sqrt{i^2+j^2+k^2}}\approx 1.7476$$ is the **Madelung constant**.`,
        R`The sum of absolute values diverges, since shells grow like $n^2$ and terms fall like $1/n$. So the series is at best conditionally convergent, and by Riemann's rearrangement theorem its terms can be ordered to give any total.`,
        R`Physics picks the order. Adding over growing cubes converges to $1.7476$. Adding over growing spheres does not converge at all, because each ball has leftover charge on its surface. A real crystal grain is nearly neutral, like the cubes.`,
      ],
      fig: () => { const it = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const p = (i + j) % 2 === 0, x = 26 + i * 36, y = 30 + j * 36; it.push(P.circle(x, y, p ? 9 : 14, { c: p ? 2 : 1, fill: true, w: 1.6 }), P.text(x, y, p ? "+" : "−", { size: 13 })); } return fig.draw(340, 204, [...it, P.rect(26 + 3 * 36 - 18, 30 + 36 - 18, 108, 108, { c: 3, w: 2.6 })], "A checkerboard of positive and negative ions with a square around the centre one"); },
      cap: "One layer of salt. Adding up over growing boxes gives a settled answer.",
      ex: {
        q: R`Start with one line of alternating ions. Find its Madelung constant and bound the error after $N$ neighbours on each side. Then find the attraction energy per ion pair in real salt, with $r = 0.282$ nm and $\dfrac{e^2}{4\pi\varepsilon_0} = 1.44$ eV nm.`,
        s: [R`On a line, $\alpha = 2\left(1 - \tfrac12 + \tfrac13 - \cdots\right) = 2\ln2\approx 1.386$. This is the alternating harmonic series.`, R`By the alternating series test the error after $N$ terms is at most $\dfrac{2}{N+1}$, so $N = 199$ gives an error of at most $0.01$.`, R`In salt, $\alpha\dfrac{e^2}{4\pi\varepsilon_0r} = 1.7476\times\dfrac{1.44}{0.282}\approx 8.92$ eV. Short-range repulsion takes back about a tenth, and the measured value is near $8$ eV.`],
        a: R`$2\ln2\approx1.386$ on a line. In salt the attraction is about $8.92$ eV per pair.`,
        v: () => { let s = 0; for (let n = 1; n < 200; n++) s += (n % 2 ? 2 : -2) / n; const K = 8, w = (i) => (Math.abs(i) === K ? 0.5 : 1); let a = 0; for (let i = -K; i <= K; i++) for (let j = -K; j <= K; j++) for (let k = -K; k <= K; k++) if (i || j || k) a -= (w(i) * w(j) * w(k) * ((i + j + k) % 2 ? -1 : 1)) / Math.hypot(i, j, k); return [[s, 1.386], [Math.abs(s - 2 * Math.log(2)) <= 0.01 ? 1 : 0, 1], [2 / 200, 0.01], [a, 1.7476, 1e-3], [(a * 1.44) / 0.282, 8.92]]; },
      },
      src: [["OpenStax University Physics 3, 9.3: Bonding in Crystalline Solids", "https://openstax.org/books/university-physics-volume-3/pages/9-3-bonding-in-crystalline-solids"], ["MathWorld: Madelung Constants", "https://mathworld.wolfram.com/MadelungConstants.html"]],
    },
  ]);

  MQ.sci("abstract", [
    {
      id: "qec", title: "Protecting qubits with a group", field: "quantum", uses: ["groups", "homs", "cosets"],
      tags: "quantum error correction stabilizer code pauli group qubit quantum computer syndrome bit flip kernel homomorphism decoder repetition code",
      sum: "Errors in a quantum computer are sorted by cosets, without ever looking at the data.",
      what: [
        R`Qubits, the memory cells of a quantum computer, go wrong often, and reading one destroys its state. Yet errors can be found and undone, with a little group theory.`,
        R`On one qubit let $X$ flip $0$ and $1$ and let $Z$ flip the sign of the $1$ part. Then $X^2 = Z^2 = I$ and $XZ = -ZX$. Products over several qubits, with signs, form the **Pauli group**. Any two elements either commute or anticommute.`,
        R`Store one qubit in three as $a|000\rangle + b|111\rangle$. The subgroup $S = \{III,\ ZZI,\ IZZ,\ ZIZ\}$ fixes every such state. For an error $E$, record whether it commutes with each generator: $$\sigma(E) = (\pm1, \pm1),\qquad \sigma(EF) = \sigma(E)\,\sigma(F).$$ This is a homomorphism, and $\sigma(E)$, the **syndrome**, can be measured without disturbing $a$ and $b$.`,
        R`Errors with the same syndrome form a coset of $\ker\sigma$. The decoder applies the likeliest error in that coset. This small code fixes flips only. Useful codes handle sign errors too, and need many more qubits.`,
      ],
      fig: () => { const it = [P.text(62, 18, "error", { size: 13 }), P.text(160, 18, "ZZI", { c: 1 }), P.text(226, 18, "IZZ", { c: 1 }), P.line(16, 33, 324, 33, { w: 1.2 }), P.text(292, 18, "fix", { size: 13 })]; [["none", "+1", "+1", "none"], ["XII", "−1", "+1", "XII"], ["IXI", "−1", "−1", "IXI"], ["IIX", "+1", "−1", "IIX"]].forEach((r, i) => { it.push(P.text(62, 54 + i * 30, r[0]), P.text(160, 54 + i * 30, r[1], { c: r[1][0] === "+" ? 3 : 2 }), P.text(226, 54 + i * 30, r[2], { c: r[2][0] === "+" ? 3 : 2 }), P.text(292, 54 + i * 30, r[3])); }); return fig.draw(340, 168, it, "Table of syndromes for the four errors of the three-qubit code"); },
      cap: "The four syndromes of the three-qubit code tell the four likeliest cases apart.",
      ex: {
        q: R`Find the syndrome of a flip on the second qubit. Which double flip has the same syndrome as $IIX$, and what goes wrong then? If each qubit flips with chance $p = 0.01$, how often does correction fail?`,
        s: [R`$IXI$ meets a $Z$ in the middle place of both $ZZI$ and $IZZ$, so it anticommutes with both: syndrome $(-1,-1)$.`, R`$\sigma(XXI) = \sigma(XII)\sigma(IXI) = (-1,1)(-1,-1) = (1,-1) = \sigma(IIX)$. The decoder applies $IIX$. The total is $XXX\in\ker\sigma$, which swaps the stored $0$ and $1$ unnoticed.`, R`It fails when two or three qubits flip: $3p^2(1-p) + p^3\approx 3.0\times10^{-4}$, about $34$ times better than $p$.`],
        a: R`$(-1,-1)$. $XXI$ is mistaken for $IIX$. Failure has chance about $3.0\times10^{-4}$.`,
        v: () => { const S = ["110", "011"], syn = (e) => S.map((s) => ([0, 1, 2].filter((i) => s[i] === "1" && e[i] === "1").length % 2 ? -1 : 1)), lead = {}; ["000", "100", "010", "001"].forEach((e) => (lead[syn(e)] = e)); let f = 0; for (let k = 0; k < 8; k++) { const e = [4, 2, 1].map((b) => (k & b ? "1" : "0")).join(""), w = e.split("1").length - 1; if (lead[syn(e)] !== e) f += 0.01 ** w * 0.99 ** (3 - w); } return [...syn("010").map((v) => [v, -1]), [lead[syn("110")] === "001" ? 1 : 0, 1], [f, 3e-4], [0.01 / f, 34, 0.02]]; },
      },
      src: [["Gottesman: An Introduction to Quantum Error Correction and Fault-Tolerant Quantum Computation", "https://arxiv.org/abs/0904.2557"], ["Gottesman: Stabilizer Codes and Quantum Error Correction (thesis)", "https://arxiv.org/abs/quant-ph/9705052"]],
    },
    {
      id: "cisplatin", title: "Cisplatin and its useless twin", field: "chem", uses: ["cosets", "perms", "groups"],
      tags: "molecular symmetry point group isomer cis trans coordination complex platinum cancer drug chemotherapy octahedral orbit stabilizer molecule",
      sum: "Cosets of a symmetry group count how many different molecules share one formula.",
      what: [
        R`Cisplatin is a major cancer drug: a platinum atom in the middle of a square, with two chlorines and two ammonia groups at the corners. The version with the chlorines at opposite corners, transplatin, has the same formula but does not work as a drug.`,
        R`Two ways of filling the corners are the same molecule when a rotation in space takes one to the other. The rotations of a square, including turning it over, form a group $G$ of order 8 acting on the corners: $D_4$ inside $S_4$.`,
        R`For a filling $F$, let $H$ be the subgroup of rotations that leave it looking the same. Two rotations $g$ and $g'$ carry $F$ to the same filling exactly when $gH = g'H$. So the number of fillings that are the same molecule as $F$ is $$[G:H] = \frac{|G|}{|H|}.$$`,
        R`The more symmetric a molecule is, the fewer placements it has. Adding these up over the different molecules must give all the fillings, so you can tell when none is missing.`,
      ],
      fig: () => { const sq = (x, L, t) => { const q = [[x - 46, 44], [x + 46, 44], [x + 46, 136], [x - 46, 136]]; return [P.poly(q, { w: 1.4, dash: true }), ...q.flatMap(([a, b], i) => [P.line(x, 90, a, b, { w: 2 }), P.circle(a, b, 17, { c: L[i] ? 1 : 2, fill: true }), P.circle(a, b, 17, { c: L[i] ? 1 : 2, fill: true }), P.text(a, b, L[i] ? "Cl" : "NH₃", { size: 12 })]), P.circle(x, 90, 15, { c: 3, fill: true }), P.text(x, 90, "Pt", { size: 12 }), P.text(x, 178, t)]; }; return fig.draw(340, 192, [...sq(88, [1, 1, 0, 0], "cis"), ...sq(252, [1, 0, 1, 0], "trans")], "Cisplatin and transplatin as labelled squares"); },
      cap: "The same atoms, placed in two ways that no rotation connects.",
      ex: {
        q: R`Count the isomers of the square molecule with two Cl and two NH$_3$. Then do the same for an octahedral one with two Cl and four NH$_3$, whose rotation group has order $24$.`,
        s: [R`Square: there are $\binom42 = 6$ fillings. Cis is kept by $2$ of the $8$ rotations, so it has $8/2 = 4$ placements. Trans is kept by $4$, so it has $8/4 = 2$. Since $4 + 2 = 6$, there are exactly two isomers.`, R`Octahedron: $\binom62 = 15$ fillings. With the Cl at neighbouring corners, $2$ rotations keep it, giving $24/2 = 12$. With them opposite, $8$ keep it, giving $24/8 = 3$.`, R`$12 + 3 = 15$, so again there are two, called cis and trans.`],
        a: R`Two isomers in each case: $4 + 2 = 6$ and $12 + 3 = 15$`,
        v: () => { const close = (gens, n) => { const G = new Map(), st = [Array.from({ length: n }, (_, i) => i)]; while (st.length) { const g = st.pop(); if (G.has(g.join())) continue; G.set(g.join(), g); gens.forEach((h) => st.push(g.map((v) => h[v]))); } return [...G.values()]; }, orb = (G, F) => new Set(G.map((g) => F.map((v) => g[v]).sort().join())).size, D = close([[1, 2, 3, 0], [1, 0, 3, 2]], 4), O = close([[1, 2, 3, 0, 4, 5], [4, 1, 5, 3, 2, 0]], 6); return [[D.length, 8], [orb(D, [0, 1]), 4], [orb(D, [0, 2]), 2], [O.length, 24], [orb(O, [0, 1]), 12], [orb(O, [0, 2]), 3], [choose(6, 2), 15]]; },
      },
      src: [["OpenStax Chemistry 2e, 19.2: Coordination Chemistry of Transition Metals", "https://openstax.org/books/chemistry-2e/pages/19-2-coordination-chemistry-of-transition-metals"]],
    },
    {
      id: "reed-solomon", title: "Clear pictures from deep space", field: "eng", uses: ["fields", "polyrings"],
      tags: "reed solomon error correcting code finite field voyager nasa spacecraft qr code compact disc cd data transmission signal noise polynomial",
      sum: "Polynomials over a finite field let a probe's faint signal survive burst errors.",
      what: [
        R`Signals from the Voyager probes reach Earth far weaker than a watch battery's power, and noise corrupts some of the data. The probes can't resend easily, so the message carries its own repair kit.`,
        R`Treat each byte as an element of the field $\mathbb F_{256}$, built as $\F_2[x]$ modulo an irreducible polynomial of degree 8. Take $k$ data bytes as the coefficients of a polynomial $f$ of degree below $k$, and send its values at $n > k$ different points of the field. This is a **Reed-Solomon code**.`,
        R`Over a field, a nonzero polynomial of degree below $k$ has at most $k-1$ roots. So two different messages agree in at most $k-1$ places and differ in at least $$d = n - k + 1.$$ If fewer than $d/2$ values are wrong, only one message is close enough to be the right one.`,
        R`The standard space code has $n = 255$ and $k = 223$, so it fixes any $16$ wrong bytes in $255$. QR codes and compact discs use relatives of it. That is why they work when scratched.`,
      ],
      fig: () => fig.plot({ x: [-0.4, 5.2], y: [-0.5, 6.6], step: [1, 1], segs: [[0, 3, 1, 5, { c: 1, dash: true, w: 1.2 }], [2, 0, 4, 4, { c: 1, dash: true, w: 1.2 }]], pts: [[0, 3, "", { c: 1, r: 5 }], [1, 5, "", { c: 1, r: 5 }], [2, 0, "", { c: 1, r: 5, open: true }], [2, 1, "error", { c: 2, r: 5, dx: -28, dy: 0 }], [3, 2, "", { c: 1, r: 5 }], [4, 4, "", { c: 1, r: 5 }]], alt: "Five received values modulo 7, four of them on one line" }),
      cap: "The worked example. Four of the five received values fit one line mod 7.",
      ex: {
        q: R`In $\F_7$, a message $(a,b)$ is sent as the values of $f(x) = a + bx$ at $x = 0,1,2,3,4$. You receive $3, 5, 1, 2, 4$. At most one value is wrong. What was the message?`,
        s: [R`$n = 5$ and $k = 2$, so $d = 4$ and one error can be fixed.`, R`The first two values give $a = 3$ and $b = 2$, so $f = 3 + 2x$ has values $3, 5, 0, 2, 4$ mod 7. This matches the received word except at $x = 2$.`, R`Any other line agrees with this one in at most one place, so it matches at most two received values. The message was $(3,2)$.`],
        a: R`$(3, 2)$. The third value should have been $0$.`,
        v: () => { const r = [3, 5, 1, 2, 4], c = []; for (let a = 0; a < 7; a++) for (let b = 0; b < 7; b++) c.push([r.filter((v, x) => (a + b * x) % 7 === v).length, a, b]); c.sort((p, q) => q[0] - p[0]); return [[c[0][0], 4], [c[0][1], 3], [c[0][2], 2], [c[1][0] <= 2 ? 1 : 0, 1], [(3 + 2 * 2) % 7 + 1, 1], [Math.floor((255 - 223) / 2), 16]]; },
      },
      src: [["NASA: Tutorial on Reed-Solomon error correction coding", "https://ntrs.nasa.gov/citations/19900019023"]],
    },
    {
      id: "space-groups", title: "Screw axes inside a silicon crystal", field: "materials", uses: ["cosets", "homs", "cyclic"],
      tags: "crystal symmetry space group point group lattice translation quotient normal subgroup x-ray diffraction diamond crystallography condensed matter",
      sum: "Dividing a crystal's infinite symmetry group by its shifts leaves one of just 32 finite groups.",
      what: [
        R`A crystal repeats in all directions. Ignoring its edges, all the motions that carry it onto itself form an infinite group $G$, its **space group**. The shifts in $G$ form a subgroup $T\cong\Z^3$.`,
        R`Send each motion to its turning or reflecting part, forgetting any shift. This is a homomorphism with kernel $T$. So $T$ is normal, and by the first isomorphism theorem $$G/T\cong\text{the point group},$$ a finite group of rotations and reflections that fixes a point. It decides, for example, whether a crystal can turn pressure into voltage.`,
        R`A **screw axis** is a turn combined with part of a shift. Such a $g$ has infinite order in $G$, but $g^n\in T$ for some $n$, so its coset $gT$ has finite order. Silicon has screw axes but no plain quarter-turn symmetry, though its point group does contain quarter turns.`,
        R`Repetition allows only orders $1, 2, 3, 4$ and $6$ for rotations. That leaves just $32$ point groups and $230$ space groups. X-ray scattering helps tell them apart.`,
      ],
      fig: () => { const it = [P.line(170, 8, 170, 222, { dash: true, w: 1.4 })], q = []; for (let i = 0; i <= 120; i++) { const t = (i / 120) * 2 * Math.PI; q.push([170 + 78 * Math.cos(t), 196 - (i / 120) * 160 + 18 * Math.sin(t)]); } it.push(P.poly(q, { open: true, c: 0, w: 1.2, dash: true })); for (let k = 0; k < 5; k++) { const t = (k * Math.PI) / 2, x = 170 + 78 * Math.cos(t), y = 196 - k * 40 + 18 * Math.sin(t); it.push(P.line(170, 196 - k * 40, x, y, { c: 3, w: 1.4 }), P.dot(x, y, "", { c: k % 4 ? 1 : 2, r: 8 })); } return fig.draw(340, 230, [...it, P.arrow(286, 196, 286, 38, { c: 2, w: 2 }), P.text(312, 117, "c", { c: 2 })], "Atoms winding up a fourfold screw axis"); },
      cap: R`A fourfold screw axis. Each step turns by $90^\circ$ and climbs $c/4$. Four steps make one pure shift.`,
      ex: {
        q: R`Let $g$ turn space by $90^\circ$ about the $z$-axis and shift it by $c/4$ along that axis, where $c = 0.543$ nm is the length of silicon's cubic cell. Find the order of $g$ in $G$ and of $gT$ in $G/T$. How far does one step climb?`,
        s: [R`$g^n$ turns by $90n^\circ$ and climbs $nc/4$. The climb is never $0$ for $n\ge1$, so $g$ has infinite order.`, R`$g^n\in T$ needs the turn to vanish, so $4\mid n$. And $g^4$ is the shift by $c$, which is in $T$. So $gT$ has order $4$.`, R`One step climbs $0.543/4\approx 0.136$ nm. So $g$ generates a copy of $\Z$ in $G$ whose image in the point group is cyclic of order 4.`],
        a: R`$g$ has infinite order, $gT$ has order $4$, and each step climbs about $0.136$ nm`,
        v: () => { let p = [1, 0, 0], n = 0; do { p = [-p[1], p[0], p[2] + 0.543 / 4]; n++; } while (Math.hypot(p[0] - 1, p[1]) > 1e-9); return [[n, 4], [p[2], 0.543], [p[2] / n, 0.136]]; },
      },
      src: [["UC San Diego Physics 239, ch. 2: Space groups, factor groups and diamond", "https://courses.physics.ucsd.edu/2020/Spring/physics239/LECTURES/C02.pdf"], ["Space group (Wikipedia)", "https://en.wikipedia.org/wiki/Space_group"]],
    },
    {
      id: "gene-order", title: "Turning a cabbage into a turnip", field: "genetics", uses: ["perms", "groups"],
      tags: "genome rearrangement inversion reversal signed permutation evolution chromosome mitochondria plant breakpoint sorting distance phylogeny",
      sum: "Evolution flips blocks of genes, so species differ by a product of reversals in a permutation group.",
      what: [
        R`Cabbage and turnip are close relatives. The genes in their mitochondria, small structures in the cell with their own DNA, are almost identical letter by letter. What differs is the **order** of the genes.`,
        R`Number the shared blocks $1,\dots,n$ in one species. In the other they form a signed permutation, where a minus sign means the block is read backwards. These form a group of order $2^nn!$.`,
        R`A common mutation cuts out a stretch, turns it round and puts it back. This **reversal** reverses the order of some neighbouring blocks and changes their signs. Reversals generate the group. The least number needed to reach the identity measures how far apart the species are.`,
        R`Put $0$ in front and $n+1$ behind. A **breakpoint** is a neighbouring pair $x, y$ with $y - x\ne1$. The identity has none. A reversal changes only two neighbouring pairs, so $$\text{distance}\ge\tfrac12(\text{breakpoints}).$$ The exact distance can be computed quickly, which was proved in 1995.`,
      ],
      fig: () => { const R0 = [[[1, -5, 4, -3, 2], [4, 4]], [[1, -5, 4, -3, -2], [2, 2]], [[1, -5, -4, -3, -2], [1, 4]], [[1, 2, 3, 4, 5], null]], it = []; R0.forEach(([p, r], i) => { const y = 24 + i * 50; p.forEach((v, j) => { const x = 50 + j * 60; it.push(P.arrow(...(v > 0 ? [x - 21, y, x + 21, y] : [x + 21, y, x - 21, y]), { c: v > 0 ? 1 : 2, w: 3 }), P.text(x, y - 13, Math.abs(v), { size: 13 })); }); if (r) it.push(P.line(50 + r[0] * 60 - 26, y + 14, 50 + r[1] * 60 + 26, y + 14, { c: 3, w: 2.4 })); }); return fig.draw(340, 190, it, "Three reversals taking one gene order to the other"); },
      cap: "Five gene blocks. Each green line marks the stretch that is flipped next.",
      ex: {
        q: R`The five blocks appear in one plant as $(1, -5, 4, -3, 2)$ compared with $(1,2,3,4,5)$ in the other. Show that three reversals are enough and that two are not.`,
        s: [R`Flip the last block: $(1,-5,4,-3,-2)$. Flip the third: $(1,-5,-4,-3,-2)$. Flip blocks two to five: $(1,2,3,4,5)$.`, R`In $0,1,-5,4,-3,2,6$ the pair $0,1$ is fine, but $(1,-5)$, $(-5,4)$, $(4,-3)$, $(-3,2)$ and $(2,6)$ are breakpoints. There are $5$.`, R`One reversal removes at most $2$, so at least $5/2$, that is $3$, are needed. The group has $2^5\cdot5! = 3840$ elements, so a computer can check this too.`],
        a: R`The distance is exactly $3$ reversals`,
        v: () => { let Q = [[1, 2, 3, 4, 5]], D = { "1,2,3,4,5": 0 }; while (Q.length) { const N = []; for (const p of Q) for (let i = 0; i < 5; i++) for (let j = i; j < 5; j++) { const q = [...p.slice(0, i), ...p.slice(i, j + 1).reverse().map((v) => -v), ...p.slice(j + 1)]; if (!(q.join() in D)) { D[q.join()] = D[p.join()] + 1; N.push(q); } } Q = N; } const e = [0, 1, -5, 4, -3, 2, 6]; return [[D["1,-5,4,-3,2"], 3], [Object.keys(D).length, 3840], [e.filter((v, i) => i && v - e[i - 1] !== 1).length, 5]]; },
      },
      src: [["Hannenhalli and Pevzner: Transforming Cabbage into Turnip", "https://ic.unicamp.br/~meidanis/courses/mo640/2005s1/textos/Hannenhalli-Pevzner-1999.pdf"]],
    },
  ]);

  MQ.sci("topology", [
    {
      id: "aharonov-bohm", title: "Electrons that feel a field they never touch", field: "quantum", uses: ["fundgp", "connected"],
      tags: "aharonov bohm effect quantum mechanics magnetic flux phase winding number solenoid vector potential interference tonomura loop",
      sum: "A quantum phase depends only on how many times the path winds round a hidden magnet.",
      what: [
        R`Shut a magnetic field inside a long thin coil, so that outside it the field is zero. Send electrons past on both sides and let them meet. The interference stripes still move when the field inside is changed. Akira Tonomura's group confirmed this with great care in the 1980s.`,
        R`Outside the coil the electron moves in the plane with a disc removed. The magnet gives each closed path $\gamma$ a phase $$\phi(\gamma) = 2\pi\,n(\gamma)\,\frac{\Phi}{\Phi_0},\qquad\Phi_0 = \frac he = 4.136\times10^{-15}\text{ Wb},$$ where $\Phi$ is the magnetic flux (field times area) inside the coil and $n(\gamma)$ is the **winding number**.`,
        R`Since the field is zero where the electron goes, stretching the path does not change the phase. So $\phi$ depends only on the class of $\gamma$ in $\pi_1(\R^2\setminus\text{disc})\cong\Z$, and joining loops adds phases. It is a homomorphism from $\Z$ to the circle group.`,
        R`If the space were simply connected every loop could shrink to a point and there would be no effect. The hole is essential.`,
      ],
      fig: () => fig.draw(340, 210, [P.circle(170, 105, 26, { c: 2, fill: true }), P.text(170, 105, "Φ", { c: 2 }), P.path("M34 105C80 10 260 10 300 105", { c: 1, w: 2.4 }), P.path("M34 105C80 200 260 200 300 105", { c: 3, w: 2.4 }), P.head(150, 34, 176, 34, { c: 1 }), P.head(150, 176, 176, 176, { c: 3 }), P.dot(34, 105, "", { r: 5 }), P.dot(300, 105, "", { r: 5 }), P.text(72, 105, "source"), P.text(264, 105, "screen")], "Two electron paths passing on either side of a shielded magnet"),
      cap: "The two paths together make a loop that winds once round the magnet.",
      ex: {
        q: R`By how much must the flux change to swap bright and dark stripes? How thin is a coil that holds this flux with a field of $1$ tesla? What phase does a loop that winds twice the same way get?`,
        s: [R`Swapping needs a phase of $\pi$. With $n = 1$, $2\pi\dfrac{\Phi}{\Phi_0} = \pi$ gives $\Phi = \dfrac{\Phi_0}2\approx 2.07\times10^{-15}$ Wb.`, R`$\Phi = B\pi r^2$, so $r = \sqrt{\dfrac{2.07\times10^{-15}}{\pi\times1}}\approx 2.57\times10^{-8}$ m, about $26$ nm.`, R`A loop with $n = 2$ gets $2\times\pi = 2\pi$, the same as no phase at all.`],
        a: R`$2.07\times10^{-15}$ Wb, held in a radius of about $26$ nm. Winding twice gives $2\pi$, which has no effect.`,
        v: () => { const F = 6.62607015e-34 / 1.602176634e-19, A = (x, y) => [-y / (2 * Math.PI * (x * x + y * y)), x / (2 * Math.PI * (x * x + y * y))], loop = (k) => num.int((t) => { const r = 2 + Math.cos(3 * t), dr = -3 * Math.sin(3 * t), c = Math.cos(k * t), s = Math.sin(k * t), a = A(r * c, r * s); return a[0] * (dr * c - k * r * s) + a[1] * (dr * s + k * r * c); }, 0, 2 * Math.PI); return [[F, 4.136e-15], [F / 2, 2.07e-15], [Math.sqrt(F / 2 / Math.PI), 2.57e-8], [loop(1), 1], [loop(2), 2]]; },
      },
      src: [["Kaplunovsky (UT Austin): Aharonov-Bohm Effect", "https://web2.ph.utexas.edu/~vadim/Classes/2016s/abm.pdf"], ["Feynman Lectures II, ch. 15: The Vector Potential", "https://www.feynmanlectures.caltech.edu/II_15.html"]],
    },
    {
      id: "dna-links", title: "How cells untangle their DNA", field: "bio", uses: ["fundgp", "contt"],
      tags: "dna supercoiling linking number knot topoisomerase enzyme plasmid bacteria twist writhe double helix antibiotic chemotherapy genetics",
      sum: "The two strands of a DNA ring are linked, and no amount of bending can change by how much.",
      what: [
        R`Many bacteria keep their DNA as a closed ring of two strands wound round each other. To copy it, the cell must pull the strands fully apart. Topology says it can't do so without cutting.`,
        R`Give both strands the same direction. Their **linking number** $\operatorname{Lk}$ is half the sum of $\pm1$ over the places where one crosses the other in a flat drawing. Bending the ring without breaking it never changes $\operatorname{Lk}$.`,
        R`In fundamental group terms, take one strand as an unknotted circle $K$. Then $\pi_1(\R^3\setminus K)\cong\Z$, and the other strand is a loop whose class is $\pm\operatorname{Lk}$. The strands can separate only if that class is $0$.`,
        R`Relaxed DNA turns once every $10.5$ base pairs or so. Cells keep $\operatorname{Lk}$ a little lower, which makes the ring coil on itself. Enzymes called **topoisomerases** cut, pass a strand through and rejoin. Type I changes $\operatorname{Lk}$ in steps of $1$ and type II in steps of $2$. Some antibiotics and cancer drugs jam them.`,
      ],
      fig: () => { const n = 6, a = [], b = []; for (let i = 0; i <= 480; i++) { const t = (i / 480) * 2 * Math.PI, w = (n / 2) * t; a.push([t, 13 * Math.cos(w), Math.sin(w)]); b.push([t, -13 * Math.cos(w), -Math.sin(w)]); } const pt = ([t, d]) => [170 + (82 + d) * 1.45 * Math.cos(t), 110 + (82 + d) * Math.sin(t)]; const seg = (S, hi, c) => { const out = []; let cur = []; S.forEach((p) => { if (p[2] >= 0 === hi) cur.push(pt(p)); else if (cur.length) { out.push(cur); cur = []; } }); if (cur.length) out.push(cur); return out.map((q) => P.poly(q, { open: true, c, w: hi ? 4 : 2.4 })); }; return fig.draw(340, 220, [...seg(a, false, 1), ...seg(b, false, 2), ...seg(a, true, 1), ...seg(b, true, 2), P.text(170, 110, "Lk = 3")], "Two closed strands winding round each other three times"); },
      cap: "Two closed strands that wind round each other three times. The thicker parts are in front.",
      ex: {
        q: R`A ring of bacterial DNA has $4200$ base pairs. What is its relaxed linking number? Measured from the cell, $\operatorname{Lk} = 376$. How many type I steps, or type II steps, would relax it?`,
        s: [R`Relaxed: $\operatorname{Lk}_0 = \dfrac{4200}{10.5} = 400$.`, R`The difference is $376 - 400 = -24$, and $\dfrac{-24}{400} = -0.06$ is a typical value in living bacteria.`, R`Type I enzymes need $24$ steps and type II need $12$. To separate the strands for copying, $\operatorname{Lk}$ must go all the way to $0$, which takes at least $188$ type II steps.`],
        a: R`$\operatorname{Lk}_0 = 400$. Relaxing takes $24$ type I or $12$ type II steps.`,
        v: () => { const k = 3, N = 300, A = [], B = []; for (let i = 0; i < N; i++) { const t = (2 * Math.PI * i) / N, f = (s) => [(3 + s * Math.cos(k * t)) * Math.cos(t), (3 + s * Math.cos(k * t)) * Math.sin(t), s * Math.sin(k * t)]; A.push(f(1)); B.push(f(-1)); } let L = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const p = A[i], q = B[j], u = A[(i + 1) % N].map((v, d) => v - A[(i + N - 1) % N][d]), w = B[(j + 1) % N].map((v, d) => v - B[(j + N - 1) % N][d]), r = p.map((v, d) => v - q[d]); L += (r[0] * (u[1] * w[2] - u[2] * w[1]) + r[1] * (u[2] * w[0] - u[0] * w[2]) + r[2] * (u[0] * w[1] - u[1] * w[0])) / 4 / Math.hypot(...r) ** 3; } return [[Math.abs(L / (4 * Math.PI)), 3], [4200 / 10.5, 400], [(376 - 4200 / 10.5) / 400, -0.06], [24 / 2, 12], [376 / 2, 188]]; },
      },
      src: [["Liu et al.: The why and how of DNA unlinking", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2647305/"], ["DNA supercoiling measurement in bacteria", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5995477/"]],
    },
    {
      id: "liquid-crystals", title: "Permanent flaws in liquid crystals", field: "materials", uses: ["products", "fundgp"],
      tags: "topological defect disclination nematic lcd display screen projective line winding number half integer quotient space condensed matter soft matter",
      sum: "Rod-shaped molecules have no heads or tails, and that quotient allows half-turn defects.",
      what: [
        R`The liquid in a display screen is made of rod-shaped molecules that line up with their neighbours. At some points they can't agree on a direction. Through a microscope these **defects** show as dark threads or points, and they don't simply heal. Why not?`,
        R`Take a thin film, so rods lie flat. A rod has a direction but no front or back, so angles $\theta$ and $\theta + \pi$ are the same. The space of directions is the circle with opposite points glued, $S^1/(x\sim-x)$, which is again a circle, $\R P^1$.`,
        R`Walk once round a defect. The directions you meet trace a closed loop in $\R P^1$, so they give an element of $\pi_1(\R P^1)\cong\Z$. Counted in full turns, this is the **strength** $$k\in\left\{0, \pm\tfrac12, \pm1, \pm\tfrac32,\dots\right\}.$$`,
        R`$k$ can't change under smooth motion. If $k\ne0$, the pattern can't be filled in at the centre. Strengths add when defects merge, so $+\tfrac12$ and $-\tfrac12$ can cancel. In a thick sample the rods live in $\R P^2$, whose $\pi_1$ is $\Z/2$, and there two defects of strength $+\tfrac12$ can cancel as well.`,
      ],
      fig: () => { const pic = (X, k, t) => { const it = []; for (const [r, n] of [[18, 7], [40, 13], [62, 20]]) for (let i = 0; i < n; i++) { const a = (2 * Math.PI * (i + 0.5)) / n, d = k * a, x = X + r * Math.cos(a), y = 92 - r * Math.sin(a); it.push(P.line(x - 8 * Math.cos(d), y + 8 * Math.sin(d), x + 8 * Math.cos(d), y - 8 * Math.sin(d), { c: 1, w: 3 })); } return [...it, P.dot(X, 92, "", { c: 2, r: 5 }), P.text(X, 178, t, { c: 2 })]; }; return fig.draw(340, 192, [...pic(86, 0.5, "+1/2"), ...pic(254, -0.5, "−1/2")], "Rod directions around defects of strength plus and minus one half"); },
      cap: "Rods around two defects. Going once round a defect, the rod direction makes half a turn.",
      ex: {
        q: R`Around a point at polar angle $\alpha$, the rods lie at angle $\theta(\alpha) = -\tfrac12\alpha + 20^\circ$. Is this continuous as rods? As arrows? What is the strength, and what remains if it merges with a defect of strength $+1$?`,
        s: [R`At $\alpha = 0$ the angle is $20^\circ$, and at $\alpha = 360^\circ$ it is $-160^\circ$. These differ by $180^\circ$.`, R`For rods that is the same direction, so the loop closes. For arrows it is the opposite direction, so no continuous arrow field has this pattern.`, R`The strength is $\dfrac{-180^\circ}{360^\circ} = -\tfrac12$. After merging with $+1$ it is $-\tfrac12 + 1 = +\tfrac12$, so a defect must remain.`],
        a: R`It works for rods but not arrows. The strength is $-\tfrac12$, and merging with $+1$ leaves $+\tfrac12$.`,
        v: () => { const st = (f) => { let s = 0; for (let i = 0; i < 720; i++) { let d = f(((i + 1) % 720) / 2) - f(i / 2); d -= 180 * Math.round(d / 180); s += d; } return s / 360; }; return [[st((a) => -a / 2 + 20), -0.5], [st((a) => a / 2), 0.5], [st((a) => -a / 2 + 20 + a), 0.5], [20 - 180, -160]]; },
      },
      src: [["DoITPoMS (Cambridge): Defects in liquid crystals", "https://www.doitpoms.ac.uk/tlplib/liquid_crystals/defects.php"], ["Alexander et al.: Disclination Loops, Hedgehogs, and All That", "https://arxiv.org/abs/1107.1169"]],
    },
    {
      id: "robot-arm", title: "Can the robot arm get there?", field: "eng", uses: ["connected", "products"],
      tags: "robotics motion planning configuration space torus path connected obstacle joint manipulator automation",
      sum: "Every pose of a robot is a point in a space, and reaching a goal means staying in one component.",
      what: [
        R`A flat robot arm has two joints that turn freely. One pose is a pair of angles, so the set of all poses is $S^1\times S^1$, a **torus**. This is the configuration space. A movement of the arm is a path in it.`,
        R`Obstacles remove poses. The arm has thickness and a solid obstacle is closed, so the poses in which they touch form a closed set $B$. The free space is the open set $$F = (S^1\times S^1)\setminus B.$$`,
        R`The arm can go from pose $p$ to pose $q$ exactly when a path in $F$ joins them. An open subset of the torus is locally path connected, so its connected components are its path components. The question "can it get there?" has become "are $p$ and $q$ in the same component of $F$?".`,
        R`Planning software samples thousands of random poses and joins nearby ones to map out the components. A typical factory arm has six joints, so its space has dimension 6, where drawing pictures no longer helps.`,
      ],
      fig: () => fig.plot({ x: [-185, 185], y: [-185, 185], equal: true, w: 290, step: [90, 90], noaxes: true, polys: [[60, 120], [-120, -60]].flatMap(([a, b]) => [{ pts: [[a, -120], [b, -120], [b, 120], [a, 120]], c: 2 }]), segs: [[-180, -180, 180, -180, { c: 0 }], [-180, 180, 180, 180, { c: 0 }], [-180, -180, -180, 180, { c: 0 }], [180, -180, 180, 180, { c: 0 }]], par: [{ x: (t) => 180 * t, y: (t) => 155 * Math.abs(Math.sin(Math.PI * t)) ** 0.22, t: [0, 1], c: 1 }], pts: [[0, 0, "p", { c: 1, dy: 12, dx: -10 }], [180, 0, "q", { c: 1, dy: 16, dx: -10 }]], alt: "The torus of poses drawn as a square with two blocked rectangles and a path round one of them" }),
      cap: "The torus as a square: first joint across, second joint up. Opposite edges are glued. Orange poses hit a post.",
      ex: {
        q: R`Posts stand on both sides of an arm. They block the first joint between $60^\circ$ and $120^\circ$, and between $-120^\circ$ and $-60^\circ$. Can the arm turn from $0^\circ$ to $180^\circ$? What if the posts only block poses where the second joint is within $120^\circ$ of straight?`,
        s: [R`In the first case $F = (S^1\setminus\text{two arcs})\times S^1$. A circle without two arcs is two intervals, so $F$ is two separate open cylinders.`, R`$0^\circ$ and $180^\circ$ are in different ones. No movement works, whatever the second joint does.`, R`In the second case $F$ is the torus minus two rectangles, which is connected. Fold the second joint beyond $120^\circ$, swing past the post, and unfold.`],
        a: R`No: $F$ has $2$ components. With folding allowed it has $1$, so yes.`,
        v: () => { const comps = (bad) => { const n = 72, S = new Set(); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (!bad(i * 5 - 180, j * 5 - 180)) S.add(i * n + j); let c = 0; while (S.size) { c++; const st = [S.values().next().value]; S.delete(st[0]); while (st.length) { const v = st.pop(), i = Math.floor(v / n), j = v % n; for (const [a, b] of [[1, 0], [n - 1, 0], [0, 1], [0, n - 1]]) { const w = ((i + a) % n) * n + ((j + b) % n); if (S.delete(w)) st.push(w); } } } return c; }, post = (a) => Math.abs(a) >= 60 && Math.abs(a) <= 120; return [[comps((a) => post(a)), 2], [comps((a, b) => post(a) && Math.abs(b) <= 120), 1]]; },
      },
      src: [["LaValle, Planning Algorithms, ch. 4: The Configuration Space", "https://lavalle.pl/planning/ch4.pdf"], ["Farber: Configuration Spaces and Robot Motion Planning Algorithms", "https://arxiv.org/abs/1701.02083"]],
    },
    {
      id: "antipodes", title: "Opposite places with the same temperature", field: "earth", uses: ["connected", "contt", "fundgp"],
      tags: "weather borsuk ulam theorem antipodal points equator temperature pressure intermediate value theorem globe climate sphere",
      sum: "Right now two opposite points on the equator have equal temperatures, because a circle is connected.",
      what: [
        R`Pick any moment. Somewhere on the equator there are two points exactly opposite each other, on different sides of the Earth, with the same air temperature. No weather data is needed, only topology.`,
        R`Let $T: S^1\to\R$ be the temperature round the equator and define $$g(x) = T(x) - T(-x),\qquad\text{so}\quad g(-x) = -g(x).$$ If $g$ is never $0$, it takes both signs. But $S^1$ is connected and $g$ is continuous, so $g(S^1)$ is an interval containing positive and negative numbers, and it must contain $0$. Contradiction.`,
        R`The whole surface allows more. The **Borsuk-Ulam theorem** says any continuous map $S^2\to\R^2$ sends some pair of opposite points to the same place. So somewhere, opposite points agree in both temperature and pressure. The usual proof uses the fundamental group.`,
        R`The one assumption is continuity. Temperature is an average over many molecules, and at that scale it varies continuously. The theorem says nothing about where the points are, and they move as the weather does.`,
      ],
      fig: () => { const T = (a) => 27 + 2 * Math.cos(a * deg) + Math.sin(3 * a * deg), z = 72.4; return fig.plot({ x: [0, 372], y: [22.6, 31], step: [60, 2], h: 220, fns: [{ f: T, c: 1, to: 360 }], segs: [[z, T(z), z + 180, T(z + 180), { c: 2, dash: true }]], pts: [[z, T(z), "", { c: 2, r: 5 }], [z + 180, T(z + 180), "", { c: 2, r: 5 }]], labels: [[170, 30.4, "°C against longitude"]], alt: "Temperature round the equator with two opposite points at equal height" }); },
      cap: "A made-up temperature round the equator. The marked points are 180 degrees apart.",
      ex: {
        q: R`Suppose the equator has $T(\theta) = 27 + 2\cos\theta + \sin3\theta$ degrees at longitude $\theta$. Find opposite points with equal temperatures.`,
        s: [R`Going to $\theta + 180^\circ$ changes the sign of $\cos\theta$ and of $\sin3\theta$, so $g(\theta) = 4\cos\theta + 2\sin3\theta$.`, R`$g(60^\circ) = 2 + 0 = 2$ and $g(75^\circ)\approx 1.04 - 1.41 = -0.38$. The interval between them is connected, so $g$ has a zero there.`, R`Halving the interval again and again gives $\theta\approx72.4^\circ$. Its opposite point is at $252.4^\circ$, and both are at $27$ °C.`],
        a: R`$72.4^\circ$ and $252.4^\circ$, both at $27$ °C`,
        v: () => { const T = (a) => 27 + 2 * Math.cos(a * deg) + Math.sin(3 * a * deg), g = (a) => T(a) - T(a + 180), z = rootOf(g, 60, 75); return [[g(60), 2], [g(75), -0.38], [z, 72.4, 1e-3], [T(z), 27], [T(z + 180), 27], [4 * Math.cos(75 * deg), 1.04]]; },
      },
      src: [["Plus Maths (Cambridge): Maths in a minute, Equal temperatures", "https://plus.maths.org/maths-minute-equal-temperatures"], ["Borsuk-Ulam theorem (Wikipedia)", "https://en.wikipedia.org/wiki/Borsuk%E2%80%93Ulam_theorem"]],
    },
  ]);

  MQ.sci("numerical", [
    {
      id: "quantum-well", title: "Energy levels inside a laser diode", field: "quantum", uses: ["roots"],
      tags: "quantum well finite square well newton method bisection transcendental equation semiconductor gallium arsenide electron bound state laser pointer schrodinger",
      sum: "The allowed energies in a layer of semiconductor are roots that Newton's method finds in four steps.",
      what: [
        R`The light in many laser pointers and data cables comes from electrons trapped in a layer a few nanometres thick, between layers of a different material. The layer is a **quantum well** of width $L$ and depth $V$, and only certain energies are allowed.`,
        R`Solve Schrödinger's equation inside and outside, then match the wavefunction $\psi$ and its slope at the edges. For symmetric states the energy above the bottom is $E = V(z/z_0)^2$, where $z$ solves $$z\tan z = \sqrt{z_0^2 - z^2},\qquad z_0 = \frac{L\sqrt{2mV}}{2\hbar}.$$`,
        R`No formula gives $z$. It has to be found numerically. Graphs show exactly one root below $\min(z_0, \pi/2)$, which gives a safe bracket for bisection.`,
        R`Newton's method then roughly doubles the number of correct digits at each step. The tangent blows up at $\pi/2$, so a bad start can jump to the wrong branch. Multiplying the equation by $\cos z$ removes the blow-up.`,
      ],
      fig: () => fig.plot({ x: [0, 2.5], y: [0, 4], step: [0.5, 1], fns: [{ f: (z) => z * Math.tan(z), c: 1, to: 1.43 }, { f: (z) => Math.sqrt(Math.max(0, 2.179 ** 2 - z * z)), c: 2, to: 2.179 }], pts: [[1.0618, 1.9027, "root", { c: 3, dx: -28, dy: 15 }]], labels: [[1.0, 3.5, "z tan z", { c: 1 }], [2.06, 1.6, "√(z₀² − z²)", { c: 2 }]], alt: "The two sides of the equation crossing once" }),
      cap: R`The two sides of the equation for $z_0 = 2.179$. They cross once, at the lowest level.`,
      ex: {
        q: R`A gallium arsenide well has $L = 6$ nm and $V = 0.30$ eV. Inside it an electron acts as if its mass were $0.067$ of the usual value, which gives $z_0 = 2.179$. Find the lowest level with Newton's method from $z = 1$.`,
        s: [R`Let $f(z) = z\tan z - \sqrt{z_0^2 - z^2}$. Then $f'(z) = \tan z + z\sec^2z + \dfrac{z}{\sqrt{z_0^2 - z^2}}$.`, R`From $z = 1$: $1.06884$, $1.06190$, $1.06181$, $1.06181$. The residuals $f$ are $-0.38$, $0.049$, $6\times10^{-4}$ and $10^{-7}$, so the convergence is quadratic.`, R`$E = 0.30\left(\dfrac{1.06181}{2.179}\right)^2\approx 0.0712$ eV. Walls of infinite height would give $0.156$ eV, so the depth matters a lot.`],
        a: R`$z\approx1.06181$ and $E\approx 71$ meV`,
        v: () => { const m = 0.067 * 9.10938e-31, hb = 1.054572e-34, V = 0.3 * 1.602177e-19, z0 = (3e-9 * Math.sqrt(2 * m * V)) / hb, f = (z) => z * Math.tan(z) - Math.sqrt(z0 * z0 - z * z), r = rootOf(f, 0.1, 1.5), N = [1]; for (let i = 0; i < 3; i++) N.push(N[i] - f(N[i]) / num.d(f, N[i])); return [[z0, 2.179, 1e-3], [r, 1.06181, 1e-5], [N[1], 1.06884, 1e-4], [N[2], 1.0619, 1e-4], [N[3], 1.06181, 1e-5], [f(N[0]), -0.38], [f(N[1]), 0.049, 0.02], [f(N[2]), 6e-4, 0.1], [0.3 * (r / z0) ** 2, 0.0712, 2e-3], [(Math.PI * hb / 6e-9) ** 2 / (2 * m) / 1.602177e-19, 0.156]]; },
      },
      src: [["Fitzpatrick, Quantum Mechanics: Square Potential Well", "https://farside.ph.utexas.edu/teaching/qmech/Quantum/node52.html"]],
    },
    {
      id: "n-body", title: "Computing the future of the solar system", field: "space", uses: ["odes"],
      tags: "n-body simulation leapfrog verlet symplectic integrator orbit planets gravity euler method energy conservation step size",
      sum: "A second-order method that respects the structure of orbits beats Euler by a huge margin.",
      what: [
        R`Two bodies under gravity follow exact ellipses. For three or more there is no practical formula, so the paths of planets, star clusters and space probes are computed step by step from $$\mathbf x_i'' = \sum_{j\ne i}\frac{Gm_j(\mathbf x_j - \mathbf x_i)}{|\mathbf x_j - \mathbf x_i|^3}.$$`,
        R`Euler's method makes an error of size $h^2$ in each step of length $h$, and for orbits the errors all push outwards. A planet slowly spirals away.`,
        R`The **leapfrog** method staggers position and velocity: $$\mathbf v_{n+1/2} = \mathbf v_{n-1/2} + h\,\mathbf a(\mathbf x_n),\qquad\mathbf x_{n+1} = \mathbf x_n + h\,\mathbf v_{n+1/2}.$$ It costs the same, one force calculation per step, but is second order. It also runs equally well backwards, so it has no built-in direction in which to drift.`,
        R`Its energy error stays bounded over millions of orbits. What grows is a small error in **timing**: the planet is on the right orbit but slightly early or late.`,
      ],
      fig: () => { const w = 2 * Math.PI, h = 1 / 40, e = [[1, 0]], l = [[1, 0]]; let x = 1, y = 0, u = 0, v = w; for (let i = 0; i < 64; i++) { const r3 = Math.hypot(x, y) ** 3, ax = (-w * w * x) / r3, ay = (-w * w * y) / r3; x += h * u; y += h * v; u += h * ax; v += h * ay; e.push([x, y]); } x = 1; y = 0; u = 0; v = w; { let a = [-w * w, 0]; u += (h / 2) * a[0]; for (let i = 0; i < 40; i++) { x += h * u; y += h * v; const r3 = Math.hypot(x, y) ** 3; u -= (h * w * w * x) / r3; v -= (h * w * w * y) / r3; l.push([x, y]); } } const S = (q, c) => q.slice(1).map((p, i) => [...q[i], ...p, { c, w: 2.2 }]); return fig.plot({ x: [-3.3, 2.5], y: [-2.2, 2.3], equal: true, noaxes: true, nonum: true, segs: [...S(e, 2), ...S(l, 1)], pts: [[0, 0, "Sun", { c: 3, r: 6, dx: 0, dy: -15 }]], labels: [[-1.95, 1.4, "Euler", { c: 2 }], [-0.1, -0.68, "leapfrog", { c: 1 }]], alt: "A leapfrog orbit staying circular while the Euler orbit spirals out" }); },
      cap: "The same circular orbit with 40 steps a year. Euler spirals out and leapfrog stays put.",
      ex: {
        q: R`On a circular orbit, leapfrog keeps the radius exactly and turns by $\theta$ each step, where $\sin\tfrac\theta2 = \tfrac{\omega h}2$. How far from its true place is the Earth after a year of one-day steps? What do six-hour steps give? (The orbit's radius is $1.496\times10^8$ km.)`,
        s: [R`Expand: $\theta = 2\arcsin\dfrac{\omega h}2\approx\omega h\left(1 + \dfrac{(\omega h)^2}{24}\right)$.`, R`With $\omega h = \dfrac{2\pi}{365.25}\approx 0.0172$, the relative error is $1.23\times10^{-5}$. Over a year that is an angle of $2\pi(1.23\times10^{-5})$, or about $11\,600$ km.`, R`Steps four times shorter cut this by $16$, to about $720$ km. Euler with one-day steps ends the year $20\%$ too far from the Sun.`],
        a: R`About $11\,600$ km with one-day steps and $720$ km with six-hour steps`,
        v: () => { const w = (2 * Math.PI) / 365.25, off = (h) => { let x = [1, 0], p = [Math.cos(2 * Math.asin((w * h) / 2)), -Math.sin(2 * Math.asin((w * h) / 2))], a = 0; const n = Math.round(365.25 / h), N = 4 * Math.round(n / 4); for (let i = 0; i < N; i++) { const r3 = Math.hypot(...x) ** 3, q = x.map((v, k) => 2 * v - p[k] - (h * h * w * w * v) / r3); a += Math.atan2(x[0] * q[1] - x[1] * q[0], x[0] * q[0] + x[1] * q[1]); p = x; x = q; } return ((a - w * h * N) * 365.25) / (N * h) * 1.496e8; }; let x = 1, y = 0, u = 0, v = w; for (let i = 0; i < 365; i++) { const r3 = Math.hypot(x, y) ** 3; [x, y, u, v] = [x + u, y + v, u - (w * w * x) / r3, v - (w * w * y) / r3]; } return [[w, 0.0172], [(w * w) / 24, 1.23e-5], [off(1), 11600], [off(0.25), 720], [100 * (Math.hypot(x, y) - 1), 20, 0.05]]; },
      },
      src: [["Quinn et al.: Time stepping N-body simulations", "https://arxiv.org/abs/astro-ph/9710043"], ["Princeton Intro to CS: N-Body Simulation", "https://introcs.cs.princeton.edu/java/34nbody/"]],
    },
    {
      id: "hodgkin-huxley", title: "Simulating a nerve impulse", field: "neuro", uses: ["odes"],
      tags: "hodgkin huxley action potential neuron brain sodium potassium ion channel stiff equation euler stability squid axon voltage spike",
      sum: "The equations for a nerve signal are stiff, so stability and not accuracy limits the time step.",
      what: [
        R`A nerve signal is a pulse of voltage lasting about a millisecond. Sodium channels in the cell wall snap open, the voltage shoots up, and potassium channels bring it down. In 1952 Hodgkin and Huxley described this with four differential equations. The main one is $$C\frac{dV}{dt} = -g_{Na}(t)(V - E_{Na}) - g_K(t)(V - E_K) - g_L(V - E_L) + I.$$`,
        R`Each $g$ is a conductance, how easily one kind of charged atom passes, and each $E$ is the voltage that kind pulls towards. The conductances depend on $V$ through the other three equations. There is no formula for the solution.`,
        R`If the conductances were frozen, $V$ would relax with rate $\lambda = g/C$, where $g$ is their total. Euler's method multiplies the error by $1 - h\lambda$ each step, so it is stable only if $$h\le\frac{2}{\lambda} = \frac{2C}{g}.$$`,
        R`During a pulse $g$ jumps about fiftyfold, so a step that was safe at rest may blow up. The cure is an implicit method such as backward Euler, whose factor $\dfrac{1}{1 + h\lambda}$ is below 1 for every $h$, or a step size that adapts.`,
      ],
      fig: () => { const n = 12, run = (z) => Array.from({ length: n + 1 }, (_, k) => z ** k), S = (q, c) => q.slice(1).map((v, i) => [i, q[i], i + 1, v, { c, w: 2 }]); return fig.plot({ x: [0, 12.4], y: [-2.6, 2.9], h: 220, step: [2, 1], segs: [...S(run(-1.08), 2), ...S(run(0.5), 1), ...S(run(1 / 3.08), 3)], labels: [[6.1, 2.45, "Euler, hλ = 2.08", { c: 2 }]], alt: "Error growing with sign changes for a large step and dying for a small one" }); },
      cap: R`Error against step number. Blue is Euler with $h\lambda = 0.5$ and green is backward Euler with $h\lambda = 2.08$.`,
      ex: {
        q: R`The membrane has $C = 1$ µF/cm². At rest the total conductance is about $0.68$ mS/cm². With all sodium channels open it would be about $120$ mS/cm². What is the largest stable Euler step in each case? How many steps does one second of brain time take at the smaller one?`,
        s: [R`$1$ mS/µF is $1$ per millisecond. At rest $\lambda = 0.68$ per ms, so $h\le\dfrac{2}{0.68}\approx 2.9$ ms.`, R`With the channels open, $\lambda = 120$ per ms and $h\le\dfrac2{120}\approx 0.0167$ ms.`, R`One second is $1000$ ms, so it takes $1000/0.0167 = 60\,000$ steps for each cell. In practice the channels never all open at once, so the limit is milder, and $0.01$ ms is a common safe choice.`],
        a: R`$2.9$ ms at rest, $0.0167$ ms with channels open, and $60\,000$ steps`,
        v: () => { const lim = (g) => rootOf((h) => { let e = 1; for (let i = 0; i < 2000; i++) e = Math.max(-1e9, Math.min(1e9, e * (1 - h * g))); return Math.abs(e) > 1 ? 1 : -1; }, 1 / g, 5 / g); return [[lim(0.68), 2.9, 0.02], [lim(120), 0.0167], [1000 / lim(120), 60000], [0.0003 + 36 * 0.3177 ** 4 + 0.3 + 120 * 0.0529 ** 3 * 0.5961, 0.68]]; },
      },
      src: [["Gerstner et al., Neuronal Dynamics, 2.2: Hodgkin-Huxley Model", "https://neuronaldynamics.epfl.ch/online/Ch2.S2.html"]],
    },
    {
      id: "gps-fix", title: "How your phone finds where it is", field: "eng", uses: ["leastsq", "linsys", "roots"],
      tags: "gps satellite navigation gauss newton least squares pseudorange clock bias position fix trilateration jacobian qr factorization",
      sum: "A GPS fix is Newton's method on four or more distance equations, usually done in a few steps.",
      what: [
        R`Each GPS satellite broadcasts its position $\mathbf s_i$ and the time. A receiver compares this with its own clock. But a phone's clock is poor, and an error of a microsecond is $300$ m. So the clock error, as a distance $b$, is a fourth unknown: $$\rho_i = |\mathbf p - \mathbf s_i| + b,\qquad i = 1,\dots,m.$$ Here $\rho_i$ is the measured distance and $\mathbf p$ the phone's position.`,
        R`The equations are nonlinear. From a guess, replace each distance by its tangent: the row for satellite $i$ is the unit vector from $\mathbf s_i$ to $\mathbf p$, followed by $1$. Solve the linear system $J\,\boldsymbol\delta = \mathbf r$ for the correction, where $\mathbf r$ holds the mismatches, and repeat.`,
        R`With four satellites this is Newton's method. With more there are too many equations, and each step is a **least squares** problem (Gauss-Newton), solved by QR or the normal equations.`,
        R`The conditioning of $J$ has a plain meaning. If the satellites are bunched in one part of the sky, the rows of $J$ are nearly equal and small timing errors turn into large position errors.`,
      ],
      fig: () => fig.plot({ x: [-7, 17], y: [-4, 12.4], equal: true, noaxes: true, nonum: true, segs: [[0, 0, 3, 4, { c: 1, dash: true }], [15, -1, 3, 4, { c: 1, dash: true }], [-5, 10, 3, 4, { c: 1, dash: true }], [4, 3, 3.083, 4.163, { c: 3, arrow: true, w: 2.6 }]], pts: [[0, 0, "S_1", { c: 1, r: 6, dy: 14, dx: -10 }], [15, -1, "S_2", { c: 1, r: 6, dy: 15, dx: 0 }], [-5, 10, "S_3", { c: 1, r: 6 }], [3, 4, "you", { c: 2, r: 5, dy: -16, dx: 8 }], [4, 3, "guess", { c: 3, r: 4, dx: 27, dy: 8 }]], alt: "Three beacons, the true position and a guess corrected by one Newton step" }),
      cap: "The worked example: three beacons in a plane, a first guess, and one Newton step.",
      ex: {
        q: R`A flat version with unknowns $(x, y, b)$, in thousands of km: beacons at $(0,0)$, $(15,-1)$, $(-5,10)$ and measured distances $6$, $14$, $11$. Take one Newton step from $(4, 3, 0)$. How quickly does it converge?`,
        s: [R`The distances from the guess are $5$, $11.70$ and $11.40$, so $\mathbf r = (1.000,\ 2.295,\ -0.402)$.`, R`The rows of $J$ are $(0.800, 0.600, 1)$, $(-0.940, 0.342, 1)$ and $(0.789, -0.614, 1)$. Solving $J\boldsymbol\delta = \mathbf r$ gives the new point $(3.083, 4.163, 1.036)$.`, R`The exact answer is $(3, 4, 1)$. The position error goes $1410$ km, $183$ km, $1.3$ km, then $5$ cm. Each error is roughly proportional to the square of the one before.`],
        a: R`$(3.083, 4.163, 1.036)$ after one step, and $(3, 4, 1)$ to within centimetres after three`,
        v: () => { const S = [[0, 0], [15, -1], [-5, 10]], rho = [6, 14, 11], D = (M) => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]); let p = [4, 3, 0]; const E = [], P1 = [], R1 = []; for (let k = 0; k < 4; k++) { E.push(Math.hypot(p[0] - 3, p[1] - 4) * 1000); const J = S.map(([a, b]) => { const d = Math.hypot(p[0] - a, p[1] - b); return [(p[0] - a) / d, (p[1] - b) / d, 1]; }), r = S.map(([a, b], i) => rho[i] - Math.hypot(p[0] - a, p[1] - b) - p[2]); R1.push(r); p = p.map((v, j) => v + D(J.map((q, i) => q.map((c, l) => (l === j ? r[i] : c)))) / D(J)); P1.push(p); } return [[R1[0][0], 1], [R1[0][1], 2.295], [R1[0][2], -0.402], [P1[0][0], 3.083, 1e-3], [P1[0][1], 4.163, 1e-3], [P1[0][2], 1.036, 1e-3], [E[0], 1410], [E[1], 183], [E[2], 1.3, 0.03], [E[3] * 1e5, 5, 0.1], ...[[3, 4, 1]].flatMap(([x, y, b]) => S.map(([a, c], i) => [Math.hypot(x - a, y - c) + b, rho[i]]))]; },
      },
      src: [["Calais, GPS geodesy lab 7: position from pseudoranges", "https://www.geologie.ens.fr/~ecalais/teaching/gps-geodesy/lab_7.pdf"], ["Ciechanowski: GPS, an interactive explanation", "https://ciechanow.ski/gps/"]],
    },
    {
      id: "forecast", title: "Why a weather forecast needs a supercomputer", field: "earth", uses: ["odes", "floating"],
      tags: "numerical weather prediction model grid cfl courant condition time step runge kutta stability atmosphere ecmwf",
      sum: "Halving the grid spacing of a weather model also halves the time step, so it costs 16 times as much.",
      what: [
        R`A forecast model divides the air into boxes and stores wind, temperature, pressure and moisture in each. Physical laws give the rate of change of every number, which makes one huge system of differential equations, stepped forward in time.`,
        R`The simplest part is wind of speed $c$ carrying something along: $u_t + cu_x = 0$. On a grid with spacing $\Delta x$, use $u_j' = -c\,\dfrac{u_{j+1} - u_{j-1}}{2\Delta x}$. Waves on the grid give eigenvalues $i\lambda$ with $$|\lambda|\le\frac{c}{\Delta x}.$$`,
        R`The classical Runge-Kutta method is stable on the imaginary axis up to $h|\lambda| = 2\sqrt2\approx 2.83$. So the step must satisfy $h\le 2.83\,\Delta x/c$. Beyond that, rounding errors double again and again until the forecast is nonsense.`,
        R`Finer grids therefore cost more in two ways: more boxes **and** more steps. Centres such as ECMWF use cleverer methods, partly implicit, to allow longer steps. How far ahead a forecast is useful is another matter. It is limited by small errors in the starting data, which grow.`,
      ],
      fig: () => fig.plot({ x: [0, 3.25], y: [0, 1.7], step: [0.5, 0.5], fns: [{ f: (y) => Math.hypot(1 - (y * y) / 2 + y ** 4 / 24, y - y ** 3 / 6), c: 1 }, { f: () => 1, c: 0, dash: true }], segs: [[2.828, 0, 2.828, 1, { c: 2, dash: true }]], pts: [[2.828, 1, "", { c: 2, r: 5 }]], labels: [[1.1, 1.2, "growth per step"], [2.3, 0.22, "limit 2.83", { c: 2 }]], alt: "Growth factor of the fourth-order Runge-Kutta method crossing 1 at 2.83" }),
      cap: R`How much one Runge-Kutta step multiplies a wave, against $h|\lambda|$. Above 1 the error grows.`,
      ex: {
        q: R`A model has boxes $10$ km across. How long may a step be for winds of $100$ m/s, and for sound waves at $340$ m/s? How many steps is a 10-day forecast in each case? What does halving the spacing in all three directions do to the cost?`,
        s: [R`Wind: $h\le\dfrac{2.83(10\,000)}{100} = 283$ s. Sound: $h\le\dfrac{2.83(10\,000)}{340}\approx 83$ s.`, R`Ten days is $864\,000$ s, so about $3050$ steps for wind alone and $10\,400$ if sound must be followed. This is why sound is treated implicitly or filtered out.`, R`Halving the spacing gives $2^3 = 8$ times as many boxes and twice as many steps, so $16$ times the work.`],
        a: R`$283$ s and $83$ s, so about $3050$ or $10\,400$ steps. Halving the spacing costs $16$ times as much.`,
        v: () => { const G = (y) => Math.hypot(1 - (y * y) / 2 + y ** 4 / 24, y - y ** 3 / 6) - 1, L = rootOf(G, 2, 3.2); return [[L, 2.83], [(L * 1e4) / 100, 283], [(L * 1e4) / 340, 83], [864000 / (L * 100), 3050], [864000 / ((L * 1e4) / 340), 10400], [2 ** 3 * 2, 16]]; },
      },
      src: [["Stull, Practical Meteorology, ch. 20: Numerical Weather Prediction", "https://www.eoas.ubc.ca/books/Practical_Meteorology/prmet102/Ch20-nwp-v102.pdf"], ["ECMWF: documentation of the forecasting system", "https://www.ecmwf.int/en/publications/ifs-documentation"]],
    },
  ]);
})();
