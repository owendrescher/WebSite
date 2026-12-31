/* "In science" pages for the foundation and high school classes. Format: AUTHORING.md. */
(function () {
  const MQ = window.MQ, { fig, num } = MQ, P = fig.P, R = String.raw, OS = "https://openstax.org/books/";
  const rad = (d) => (d * Math.PI) / 180;

  /* ---------------- Foundations ---------------- */
  MQ.sci("arithmetic", [
    {
      id: "light-year", title: "How long is a light-year?", field: "space", uses: ["multiply", "place"],
      tags: "speed of light stars distance trillion proxima centauri galaxy seconds in a year big numbers",
      sum: "Four multiplications turn the speed of light into the unit used for distances to stars.",
      what: [
        R`Light is the fastest thing there is. In empty space it covers about $300{,}000$ km every second. Even so, light from the nearest star after the Sun takes more than four years to reach us.`,
        R`A **light-year** is the distance light travels in one year. It is a distance, not a time. To find it, multiply the distance for one second by the number of seconds in a year: $$300{,}000\times60\times60\times24\times365.$$`,
        R`The answer has 13 digits, so place value matters. One slipped zero makes a star ten times too near. Astronomers count in light-years to keep the numbers small.`,
      ],
      ex: {
        q: R`Light travels $300{,}000$ km each second. How many kilometers are in a light-year? Round to the nearest hundred billion.`,
        s: [R`In a minute: $300{,}000\times60 = 18{,}000{,}000$ km.`, R`In an hour: $18{,}000{,}000\times60 = 1{,}080{,}000{,}000$ km.`, R`In a day: $1{,}080{,}000{,}000\times24 = 25{,}920{,}000{,}000$ km.`, R`In a year: $25{,}920{,}000{,}000\times365 = 9{,}460{,}800{,}000{,}000$ km.`, R`The hundred billions digit is $4$ and the next digit is $6$, so round up to $9{,}500{,}000{,}000{,}000$.`],
        a: R`About $9{,}500{,}000{,}000{,}000$ km, or nine and a half trillion`,
        v: () => { const day = 86400, c = 300000; return [[c * 60, 18e6], [c * 3600, 1.08e9], [c * day, 2.592e10], [c * day * 365, 9460800000000, 1e-9], [Math.round((c * day * 365) / 1e11) * 1e11, 9.5e12, 1e-9]]; },
      },
      src: [["NASA Space Place: What Is a Light-Year?", "https://spaceplace.nasa.gov/light-year/en/"]],
    },
    {
      id: "shells", title: "Room for electrons in an atom", field: "quantum", uses: ["order", "addsub"],
      tags: "electron shells orbitals periodic table sodium neon chemistry quantum numbers pauli exclusion energy levels",
      sum: "Quantum rules give each electron shell a fixed number of places: 2, then 8, then 18.",
      what: [
        R`An atom has a tiny center, the nucleus, with electrons around it. Electrons can't sit just anywhere. Quantum physics, the rules for very small things, sorts them into **shells**, and each shell has a fixed number of places.`,
        R`Shell number $n$ has room for $$2\times n^2$$ electrons. By the order of operations you square first and double after. The $n^2$ counts the different patterns an electron can have in that shell. The $2$ is there because each pattern can hold two electrons.`,
        R`In the first 18 elements the electrons fill shells from the inside out, 8 at most in the third. The number left in the outer shell largely decides how the atom behaves. (Heavier atoms fill in a more tangled order.)`,
      ],
      fig: () => fig.draw(340, 220, [
        P.circle(170, 110, 13, { c: 2, fill: true }), P.text(170, 111, "11+", { size: 12 }),
        ...[[38, 2], [66, 8], [94, 1]].flatMap(([r, n]) => [P.circle(170, 110, r, { w: 1.2 }), ...Array.from({ length: n }, (_, i) => { const a = rad(90 + (360 * i) / n); return P.dot(170 + r * Math.cos(a), 110 - r * Math.sin(a), "", { c: 1, r: 5 }); })]),
        P.text(300, 40, "2 + 8 + 1", { c: 1 }),
      ], "A sodium atom with two, eight and one electrons in its first three shells"),
      cap: "Sodium: 2 electrons, then 8, then 1 on its own. Real electrons are spread out, not dots on rings.",
      ex: {
        q: R`Find how many places the first three shells have. A sodium atom has $11$ electrons. How many are in its outer shell?`,
        s: [R`Shell 1: $2\times1^2 = 2\times1 = 2$.`, R`Shell 2: $2\times2^2 = 2\times4 = 8$. Shell 3: $2\times3^2 = 2\times9 = 18$.`, R`Sodium fills shells 1 and 2 with $2 + 8 = 10$ electrons.`, R`That leaves $11 - 10 = 1$ electron in shell 3. Sodium gives it away easily, which is why the metal reacts so fast with water.`],
        a: R`$2$, $8$ and $18$ places. Sodium has $1$ outer electron`,
        v: () => { const cap = (n) => { let k = 0; for (let l = 0; l < n; l++) for (let m = -l; m <= l; m++) k += 2; return k; }; return [[cap(1), 2], [cap(2), 8], [cap(3), 18], [11 - cap(1) - cap(2), 1]]; },
      },
      src: [["OpenStax Chemistry 2e, 6.4: Electron Configurations", OS + "chemistry-2e/pages/6-4-electronic-structure-of-atoms-electron-configurations"], ["OpenStax Chemistry 2e, 6.3: Development of Quantum Theory", OS + "chemistry-2e/pages/6-3-development-of-quantum-theory"]],
    },
    {
      id: "codons", title: "Reading a gene three letters at a time", field: "genetics", uses: ["divide", "multiply"],
      tags: "dna codon amino acid protein hemoglobin mutation frameshift genetic code bases insertion deletion",
      sum: "Cells read DNA in groups of three, so the remainder after dividing by 3 matters.",
      what: [
        R`A gene is a long message written in DNA with four letters: A, C, G and T. A cell uses it to build a protein, which is a chain of small parts called **amino acids**.`,
        R`The cell reads the message three letters at a time. Each group of three is a **codon**. A codon names one amino acid or says "stop". So $$\text{number of codons} = \text{number of letters}\div3.$$`,
        R`If one letter is lost, every group after that point shifts and the rest is misread. This is a **frameshift**. If three letters in a row are lost, the division still comes out even, and the groups after the gap are read correctly.`,
      ],
      fig: () => {
        const row = (y, s, c) => s.split(" ").flatMap((g, i) => [P.rect(22 + i * 76, y, 66, 34, { c, fill: true, w: 1.4 }), P.text(55 + i * 76, y + 18, g.split("").join(" "), {})]);
        return fig.draw(340, 170, [P.text(22, 18, "Whole message", { anchor: "start", size: 12.5 }), ...row(30, "ATG GTG CAT CTG", 1), P.text(22, 100, "First C lost: later groups shift", { anchor: "start", size: 12.5 }), ...row(112, "ATG GTG ATC TGA", 2)], "Letters in groups of three, before and after one letter is lost");
      },
      cap: "Losing one letter changes every group after it. Here the new fourth group, TGA, means stop.",
      ex: {
        q: R`The part of a gene that codes for one half of hemoglobin, the red protein in blood, has $444$ letters. The last codon means "stop". How many amino acids does it name? What if one letter is lost?`,
        s: [R`Divide: $444\div3 = 148$ codons, with no remainder.`, R`One of them is the stop codon, so $148 - 1 = 147$ name amino acids.`, R`With one letter lost, $443\div3 = 147$ remainder $2$. The letters no longer fit into whole groups.`],
        a: R`$147$ amino acids. With a letter lost, two letters are left over`,
        v: () => [[444 / 3, 148], [444 / 3 - 1, 147], [Math.floor(443 / 3), 147], [443 % 3, 2]],
      },
      src: [["MedlinePlus Genetics: Kinds of gene variants", "https://medlineplus.gov/genetics/understanding/mutationsanddisorders/possiblemutations/"], ["NCBI: the beta-globin coding sequence", "https://www.ncbi.nlm.nih.gov/CCDS/CcdsBrowse.cgi?REQUEST=CCDS&DATA=CCDS7753"]],
    },
    {
      id: "heart", title: "How much blood a heart pumps in a day", field: "medicine", uses: ["multiply", "word"],
      tags: "heartbeat pulse cardiac output stroke volume circulation body liters per minute",
      sum: "Beats per minute times blood per beat gives a number doctors use to check a heart.",
      what: [
        R`Each beat of your heart pushes out a small cupful of blood. For an adult at rest it is about $70$ mL, and a typical heart beats about $75$ times a minute.`,
        R`Every beat moves the same amount, so multiply: $$\text{blood per minute} = \text{beats per minute}\times\text{blood per beat}.$$ Doctors call the answer **cardiac output**. A low value can be a sign that the heart is failing.`,
        R`The same sum explains exercise. When you run, both numbers go up, and the product goes up even faster.`,
      ],
      ex: {
        q: R`A heart beats $75$ times a minute and pumps $70$ mL each time. How much blood does it pump in a minute, and in a day? ($1$ L is $1{,}000$ mL.)`,
        s: [R`In a minute: $75\times70 = 5{,}250$ mL, which is $5.25$ L. That is about all the blood in your body.`, R`A day has $24\times60 = 1{,}440$ minutes, so the heart beats $75\times1{,}440 = 108{,}000$ times.`, R`In a day: $5{,}250\times1{,}440 = 7{,}560{,}000$ mL, which is $7{,}560$ L.`],
        a: R`$5{,}250$ mL in a minute and $7{,}560$ L in a day`,
        v: () => [[75 * 70, 5250], [24 * 60, 1440], [75 * 1440, 108000], [(108000 * 70) / 1000, 7560]],
      },
      src: [["OpenStax Anatomy and Physiology 2e, 19.4: Cardiac Physiology", OS + "anatomy-and-physiology-2e/pages/19-4-cardiac-physiology"], ["NHLBI, NIH: How Blood Flows through the Heart", "https://www.nhlbi.nih.gov/health/heart/blood-flow"]],
    },
  ]);

  MQ.sci("fractions", [
    {
      id: "quarks", title: "Quarks have fractions of a charge", field: "particle", uses: ["addfrac"],
      tags: "quantum proton neutron up down quark electric charge gell-mann cern atom nucleus",
      sum: "Protons and neutrons are made of quarks, whose charges are thirds that add to 1 or 0.",
      what: [
        R`The center of an atom is made of protons and neutrons. A proton has electric charge $+1$ and a neutron has charge $0$. For years people thought charge only came in whole numbers.`,
        R`Protons and neutrons are made of smaller particles called **quarks**. An *up* quark has charge $+\frac23$ and a *down* quark has charge $-\frac13$. Charges add, so the charge of a particle is the sum of these fractions.`,
        R`A proton holds two ups and a down. A neutron holds one up and two downs. Nobody has ever caught a single quark alone. They stay in groups whose total charge is a whole number.`,
      ],
      fig: () => {
        const q = (x, y, t, n, c) => P.circle(x, y, 24, { c, fill: true }) + P.text(x, y - 5, t, { size: 13 }) + P.text(x, y + 10, n, { size: 12 });
        return fig.draw(340, 200, [P.circle(88, 90, 72, { w: 1.4 }), q(62, 68, "up", "+2/3", 1), q(114, 68, "up", "+2/3", 1), q(88, 116, "down", "-1/3", 2), P.text(88, 182, "proton: +1", {}), P.circle(252, 90, 72, { w: 1.4 }), q(226, 68, "down", "-1/3", 2), q(278, 68, "down", "-1/3", 2), q(252, 116, "up", "+2/3", 1), P.text(252, 182, "neutron: 0", {})], "Quarks in a proton and in a neutron with their charges");
      },
      cap: "Three quarks in each. Only the mix is different.",
      ex: {
        q: R`Add the quark charges in a proton (up, up, down) and in a neutron (up, down, down).`,
        s: [R`Proton: $\frac23 + \frac23 - \frac13$. The denominators match, so work with the tops: $\frac{2 + 2 - 1}{3} = \frac33 = 1$.`, R`Neutron: $\frac23 - \frac13 - \frac13 = \frac{2 - 1 - 1}{3} = \frac03 = 0$.`],
        a: R`Proton $+1$, neutron $0$`,
        v: () => [[2 / 3 + 2 / 3 - 1 / 3, 1], [Math.abs(2 / 3 - 1 / 3 - 1 / 3) < 1e-12 ? 0 : 1, 0]],
      },
      src: [["OpenStax College Physics 2e, 33.5: Quarks", OS + "college-physics-2e/pages/33-5-quarks-is-that-all-there-is"], ["CERN: The Standard Model", "https://home.cern/science/physics/standard-model"]],
    },
    {
      id: "punnett", title: "Punnett squares and pea plants", field: "genetics", uses: ["mulfrac", "addfrac"],
      tags: "mendel gene allele dominant recessive inherit heredity parents offspring probability cross biology",
      sum: "Half a chance from each parent: multiply the fractions to see what the offspring get.",
      what: [
        R`Pea plants can have purple or white flowers. Each plant carries two copies of the flower gene, one from each parent. A purple copy $P$ wins over a white copy $p$, so only $pp$ plants are white.`,
        R`Each parent passes on one of its two copies at random. If both parents are $Pp$, the chance of getting $p$ from one of them is $\frac12$. The two parents choose separately, so multiply: $$\tfrac12\times\tfrac12 = \tfrac14.$$`,
        R`A **Punnett square** is a picture of that product. Each parent splits the square in half, and the four small squares are each $\frac14$ of the whole. The same rule works for many human genes.`,
      ],
      fig: () => {
        const cell = (i, j, t, c) => P.rect(120 + i * 70, 50 + j * 70, 70, 70, { c, fill: true }) + P.text(155 + i * 70, 78 + j * 70, t, { size: 17 }) + P.text(155 + i * 70, 101 + j * 70, t === "pp" ? "white" : "purple", { size: 12 });
        return fig.draw(340, 205, [cell(0, 0, "PP", 1), cell(1, 0, "Pp", 1), cell(0, 1, "Pp", 1), cell(1, 1, "pp", 2), P.text(155, 34, "P", {}), P.text(225, 34, "p", {}), P.text(102, 86, "P", {}), P.text(102, 156, "p", {}), P.text(190, 13, "one parent", { size: 12.5 }), P.text(48, 120, "other parent", { size: 12.5 })], "Punnett square for two parents that each carry one purple and one white copy");
      },
      cap: "Three of the four equal squares are purple.",
      ex: {
        q: R`Both parents are $Pp$. What fraction of the young plants should be white, and what fraction purple? Out of $200$ plants, about how many are white?`,
        s: [R`White needs $p$ from both parents: $\frac12\times\frac12 = \frac14$.`, R`Everything else is purple: $1 - \frac14 = \frac34$.`, R`$\frac14\times200 = 50$. Chance is involved, so a real crop might give $45$ or $56$.`],
        a: R`$\frac14$ white and $\frac34$ purple, so about $50$ white plants`,
        v: () => { let w = 0; for (const a of "Pp") for (const b of "Pp") if (a + b === "pp") w++; return [[w / 4, 0.25], [1 - w / 4, 0.75], [(200 * w) / 4, 50]]; },
      },
      src: [["OpenStax Biology 2e, 12.2: Characteristics and Traits", OS + "biology-2e/pages/12-2-characteristics-and-traits"]],
    },
    {
      id: "red-hydrogen", title: "The red glow of hydrogen", field: "quantum", uses: ["addfrac", "mulfrac"],
      tags: "quantum jump energy level electron photon atom balmer bohr spectrum nebula light color rydberg",
      sum: "Take one unit fraction from another and you get the energy of the light a hydrogen atom gives out.",
      what: [
        R`Many gas clouds in space glow red. The gas is mostly hydrogen, the simplest atom, with one electron. Quantum physics lets the electron sit only on certain energy levels, numbered $1, 2, 3$ and so on.`,
        R`Freeing an electron from level $n$ takes $\frac{1}{n^2}$ of a fixed amount, $13.6$ eV. (An eV is a very small unit of energy.) So level 2 needs $\frac14$ of it and level 3 needs only $\frac19$.`,
        R`When the electron drops from level 3 to level 2, the atom gives out one packet of light, a **photon**. Its energy is the difference: $$13.6\times\left(\tfrac14 - \tfrac19\right)\text{ eV}.$$ That energy is always the same, so the color is always the same red.`,
      ],
      fig: () => fig.draw(340, 220, [
        ...[[1, 200], [2, 74], [3, 51]].flatMap(([n, y]) => [P.line(90, y, 250, y, { c: 1, w: 2.6 }), P.text(44, y, "level " + n, { size: 13 })]),
        P.text(294, 200, "1", { size: 13 }), P.text(294, 75, "1/4", { size: 13 }), P.text(294, 52, "1/9", { size: 13 }), P.text(286, 14, "needed to leave", { size: 12 }),
        P.line(90, 32, 250, 32, { dash: true, w: 1.4 }), P.text(50, 32, "free", { size: 13 }), P.arrow(170, 51, 170, 73, { c: 2, w: 2.4 }), P.text(206, 63, "red light", { c: 2, size: 12 }),
      ], "Energy levels one, two and three of hydrogen with a jump from three to two"),
      cap: R`The fraction of $13.6$ eV needed to leave each level.`,
      ex: {
        q: R`How much energy does the red photon carry when the electron drops from level 3 to level 2?`,
        s: [R`Use $36$ as the common denominator: $\frac14 - \frac19 = \frac{9}{36} - \frac{4}{36} = \frac{5}{36}$.`, R`Multiply: $13.6\times\frac{5}{36} = \frac{68}{36}\approx1.89$.`],
        a: R`$\frac{5}{36}$ of $13.6$ eV, which is about $1.89$ eV`,
        v: () => [[1 / 4 - 1 / 9, 5 / 36], [13.6 / 4 - 13.6 / 9, 1.89]],
      },
      src: [["OpenStax College Physics 2e, 30.3: Bohr's Theory of the Hydrogen Atom", OS + "college-physics-2e/pages/30-3-bohrs-theory-of-the-hydrogen-atom"]],
    },
    {
      id: "tracer", title: "A medical tracer that halves every 6 hours", field: "medicine", uses: ["mulfrac", "convert"],
      tags: "half-life radioactive decay technetium nuclear medicine scan isotope hospital imaging",
      sum: "Multiply by one half again and again to see how fast a hospital scan tracer fades.",
      what: [
        R`To see inside the body, doctors can inject a tiny amount of a radioactive material and watch where it goes with a special camera. A common choice is technetium-99m.`,
        R`Each radioactive atom changes just once, at a moment nobody can predict, and gives off radiation as it does. For technetium-99m, half of the atoms still there change every $6$ hours. That time is its **half-life**. After each half-life you multiply by $\frac12$: $$\tfrac12\times\tfrac12\times\tfrac12\times\cdots$$`,
        R`The fraction gets small quickly. Six hours is long enough to take the pictures and short enough that little is left the next day. The body also flushes some out, so the true amount is smaller still.`,
      ],
      fig: () => fig.bars(["0 h", "6 h", "12 h", "18 h", "24 h"], [16, 8, 4, 2, 1], { w: 330 }),
      cap: "Sixteenths of the tracer left. Each bar is half of the one before.",
      ex: {
        q: R`What fraction of the technetium-99m is left after $24$ hours? Write it as a decimal too.`,
        s: [R`$24\div6 = 4$ half-lives.`, R`$\frac12\times\frac12\times\frac12\times\frac12 = \frac{1}{16}$.`, R`$1\div16 = 0.0625$, a little over $6$ hundredths.`],
        a: R`$\frac{1}{16} = 0.0625$ of the starting amount`,
        v: () => { let x = 1; for (let h = 0; h < 24; h += 6) x /= 2; return [[24 / 6, 4], [x, 0.0625]]; },
      },
      src: [["OpenStax Chemistry 2e, 21.5: Uses of Radioisotopes", OS + "chemistry-2e/pages/21-5-uses-of-radioisotopes"], ["OpenStax Chemistry 2e, 21.3: Radioactive Decay", OS + "chemistry-2e/pages/21-3-radioactive-decay"]],
    },
    {
      id: "strings", title: "String lengths that sound in tune", field: "waves", uses: ["mulfrac", "equiv"],
      tags: "music guitar violin octave fifth fourth pythagoras harmony pitch frequency note sound vibration",
      sum: "Press a guitar string at simple fractions of its length and the notes sound good together.",
      what: [
        R`Pluck a guitar string and it shakes to and fro many times a second, often hundreds. That number is its **frequency**, measured in hertz (Hz). A higher frequency sounds like a higher note.`,
        R`Shorten the string and it shakes faster. If the tightness stays the same, the frequency is multiplied by the *reciprocal* of the fraction of string left. Half the string gives $2$ times the frequency, and $\frac23$ of the string gives $\frac32$ times.`,
        R`Simple fractions sound sweet together. $\frac12$ gives an **octave**, $\frac23$ a **fifth** and $\frac34$ a **fourth**. A fourth on top of a fifth makes an octave, because $$\tfrac23\times\tfrac34 = \tfrac12.$$ Modern guitars shift some notes very slightly from these fractions.`,
      ],
      fig: () => {
        const row = (y, k, t, n) => P.line(80, y, 80 + 200 * k, y, { c: 1, w: 4 }) + P.line(80 + 200 * k, y, 280, y, { dash: true, w: 1.4 }) + P.line(80, y - 9, 80, y + 9) + P.line(80 + 200 * k, y - 9, 80 + 200 * k, y + 9) + P.text(40, y, t, { size: 13 }) + P.text(310, y, n, { size: 13 });
        return fig.draw(340, 180, [row(25, 1, "open", "1"), row(68, 3 / 4, "fourth", "3/4"), row(111, 2 / 3, "fifth", "2/3"), row(154, 1 / 2, "octave", "1/2")], "A string and three shorter lengths of it");
      },
      cap: "The solid part is free to shake.",
      ex: {
        q: R`A $66$ cm string sounds $220$ Hz. Where must you press to leave $\frac23$ of it, and what frequency do you hear?`,
        s: [R`$\frac23\times66 = 44$ cm is left to shake.`, R`The reciprocal of $\frac23$ is $\frac32$.`, R`$\frac32\times220 = 330$ Hz, which is a fifth higher.`],
        a: R`Leave $44$ cm. The note is $330$ Hz`,
        v: () => { const speed = 2 * 0.66 * 220; return [[(66 * 2) / 3, 44], [speed / (2 * 0.44), 330], [(2 / 3) * (3 / 4), 0.5]]; },
      },
      src: [["OpenStax University Physics 1, 16.6: Standing Waves and Resonance", OS + "university-physics-volume-1/pages/16-6-standing-waves-and-resonance"]],
    },
  ]);

  MQ.sci("ratios", [
    {
      id: "dose", title: "Medicine doses by body mass", field: "medicine", uses: ["rates", "proportion"],
      tags: "drug dosage nurse pediatric child mg per kg syrup concentration pharmacy hospital",
      sum: "Milligrams per kilogram is a unit rate, and a proportion turns the dose into milliliters.",
      what: [
        R`The same spoonful of medicine is stronger in a small body than in a large one. So many doses, above all for children, are ordered as a **rate**: so many milligrams of the drug for each kilogram of body mass, written mg/kg.`,
        R`Two ratios do the work. The order gives milligrams per kilogram. The bottle gives milligrams per milliliter. First find the dose in milligrams, then solve $$\frac{\text{mg in the bottle's measure}}{\text{mL in that measure}} = \frac{\text{mg needed}}{\text{mL to give}}.$$`,
        R`Nurses write the units at every step, because a slip can give ten times too much. Real orders also have a top limit per day. This page shows the sums and is not dosing advice.`,
      ],
      ex: {
        q: R`A doctor orders $12$ mg/kg for a child of $20$ kg. The syrup has $160$ mg in every $5$ mL. How many milliliters is one dose?`,
        s: [R`Dose: $12$ mg for each kg, so $12\times20 = 240$ mg.`, R`Set up the proportion $\dfrac{160}{5} = \dfrac{240}{x}$.`, R`Cross multiply: $160x = 1200$, so $x = 7.5$ mL.`],
        a: R`$7.5$ mL`,
        v: () => [[12 * 20, 240], [240 / (160 / 5), 7.5]],
      },
      src: [["MedlinePlus: Acetaminophen dosing for children", "https://medlineplus.gov/ency/patientinstructions/000783.htm"]],
    },
    {
      id: "water-ratio", title: "The recipe for water", field: "chem", uses: ["ratio", "proportion"],
      tags: "hydrogen oxygen molecule h2o stoichiometry atoms mass formula",
      sum: "Every water molecule has 2 hydrogen atoms to 1 oxygen, which fixes the ratio of their masses.",
      what: [
        R`Water is made of tiny molecules, all alike. Each has two hydrogen atoms (H) and one oxygen atom (O), so its formula is $\text{H}_2\text{O}$. In any drop, hydrogen atoms and oxygen atoms are in the ratio $2:1$.`,
        R`An oxygen atom is about $16$ times as heavy as a hydrogen atom. So the *masses* are in a different ratio: $$2\times1 : 1\times16 = 2:16 = 1:8.$$`,
        R`Chemists mix by mass but molecules form by counting atoms. Changing between the two ratios tells them how much of each gas to use so that nothing is left over.`,
      ],
      fig: () => {
        const m = (x, y) => P.circle(x, y, 24, { c: 2, fill: true }) + P.circle(x - 27, y + 23, 13, { c: 1, fill: true }) + P.circle(x + 27, y + 23, 13, { c: 1, fill: true }) + P.text(x, y, "O", {}) + P.text(x - 27, y + 24, "H", { size: 12 }) + P.text(x + 27, y + 24, "H", { size: 12 });
        return fig.draw(340, 150, [m(60, 50), m(170, 50), m(280, 50), P.text(170, 125, "6 H to 3 O is the same as 2 to 1", { size: 13 })], "Three water molecules, each with two hydrogen atoms and one oxygen atom");
      },
      cap: R`However many molecules you take, the ratio stays $2:1$.`,
      ex: {
        q: R`How many grams of hydrogen and oxygen join to make $36$ g of water with nothing left over?`,
        s: [R`By mass the ratio is $1:8$, so there are $1 + 8 = 9$ equal parts.`, R`One part is $36\div9 = 4$ g.`, R`Hydrogen: $1\times4 = 4$ g. Oxygen: $8\times4 = 32$ g.`],
        a: R`$4$ g of hydrogen and $32$ g of oxygen`,
        v: () => [[36 * (2 * 1.008) / (2 * 1.008 + 15.999), 4, 0.02], [36 * 15.999 / (2 * 1.008 + 15.999), 32]],
      },
      src: [["OpenStax Chemistry 2e, 4.3: Reaction Stoichiometry", OS + "chemistry-2e/pages/4-3-reaction-stoichiometry"]],
    },
    {
      id: "uv", title: "Why ultraviolet light burns skin", field: "quantum", uses: ["ratio", "proportion"],
      tags: "photon energy planck sunburn uv wavelength dna damage visible red light ev",
      sum: "Light comes in packets. Halve the wavelength and each packet carries twice the energy.",
      what: [
        R`You can sit under a red lamp for hours and not get sunburn. Ultraviolet light from the Sun can burn you in minutes, even when it is much dimmer. The reason is quantum: light arrives in packets called **photons**.`,
        R`The energy of one photon depends only on the wavelength, the length of one ripple of the light. Shorter ripples mean more energy. The ratio turns over: $$\frac{\text{energy of A}}{\text{energy of B}} = \frac{\text{wavelength of B}}{\text{wavelength of A}}.$$`,
        R`To damage DNA in your skin, a single photon must carry enough energy to change a chemical bond. Ultraviolet photons can. Red ones can't, and sending more of them mostly just makes you warm.`,
      ],
      fig: () => fig.bars(["red 700", "green 525", "UV 300"], [1.77, 2.36, 4.13], { w: 320 }),
      cap: "Energy of one photon, in eV (a tiny unit of energy). The wavelengths are in nanometers.",
      ex: {
        q: R`A red photon has wavelength $700$ nm and energy $1.77$ eV. An ultraviolet photon has wavelength $300$ nm. Find the ratio of their energies, and the energy of the ultraviolet one.`,
        s: [R`Ultraviolet to red: $\dfrac{700}{300} = \dfrac73$, so the energies are in the ratio $7:3$.`, R`Solve $\dfrac{E}{1.77} = \dfrac73$: $E = 1.77\times7\div3 = 4.13$ eV.`],
        a: R`$7:3$, so the ultraviolet photon has about $4.13$ eV`,
        v: () => { const hc = 1239.84; return [[hc / 700, 1.77], [hc / 300, 4.13], [hc / 525, 2.36], [700 / 300, 7 / 3]]; },
      },
      src: [["OpenStax College Physics 2e, 29.3: Photon Energies", OS + "college-physics-2e/pages/29-3-photon-energies-and-the-electromagnetic-spectrum"], ["NASA: Ultraviolet Waves", "https://science.nasa.gov/ems/10_ultravioletwaves/"]],
    },
    {
      id: "food-chain", title: "Energy lost along a food chain", field: "bio", uses: ["percent", "change"],
      tags: "ecology ecosystem ten percent trophic level predator plant pyramid food web hawk grass",
      sum: "Only about a tenth of the energy passes to the next animal, so top hunters are rare.",
      what: [
        R`Grass catches energy from sunlight. A grasshopper eats the grass, a frog eats the grasshopper and a hawk eats the frog. At each step most of the energy is used for moving and keeping alive, or is left in parts that are not eaten.`,
        R`As a rough rule, about $10\%$ of the energy stored at one step is stored at the next: $$\text{next step} = 10\%\text{ of this step}.$$ Real values change a lot from place to place, often between about $5\%$ and $20\%$.`,
        R`Taking $10\%$ three times does not take away $30\%$. It leaves $10\%$ of $10\%$ of $10\%$, which is $0.1\%$. That is why a field has millions of blades of grass and only one or two hawks.`,
      ],
      fig: () => {
        const r = (y, w, t, e) => P.rect(120 - w / 2, y, w, 34, { c: 1, fill: true }) + P.text(286, y + 17, t + " " + e, { size: 12.5 });
        return fig.draw(340, 170, [r(8, 8, "hawk", "10"), r(46, 40, "frog", "100"), r(84, 110, "insect", "1,000"), r(122, 220, "grass", "10,000")], "Energy pyramid from grass up to a hawk");
      },
      cap: "Energy at each step in kilojoules. The widths are not to scale.",
      ex: {
        q: R`Grass in a small field stores $10{,}000$ kJ. How much reaches the hawk after three steps at $10\%$? What if each step passed on $20\%$?`,
        s: [R`$10\%$ of $10{,}000$ is $1{,}000$, then $10\%$ of that is $100$, then $10$ kJ.`, R`At $20\%$: $10{,}000\times0.2 = 2{,}000$, then $400$, then $80$ kJ.`, R`Doubling the percent at each of three steps gives $2\times2\times2 = 8$ times as much.`],
        a: R`$10$ kJ, or $80$ kJ at $20\%$`,
        v: () => [[10000 * 0.1 ** 3, 10], [10000 * 0.2 ** 3, 80], [0.2 ** 3 / 0.1 ** 3, 8]],
      },
      src: [["OpenStax Biology 2e, 46.2: Energy Flow through Ecosystems", OS + "biology-2e/pages/46-2-energy-flow-through-ecosystems"]],
    },
    {
      id: "ppm", title: "Carbon dioxide since the 1800s", field: "earth", uses: ["change", "percent"],
      tags: "climate change global warming greenhouse gas ppm parts per million co2 atmosphere fossil fuels air",
      sum: "A tiny part of the air has grown by about half, and percents keep both facts straight.",
      what: [
        R`Carbon dioxide is a gas that traps some of the Earth's heat. It is a tiny part of the air, so scientists count it in **parts per million** (ppm). That is like a percent, but out of $1{,}000{,}000$ instead of $100$.`,
        R`Before factories and engines, the air held about $280$ ppm. The world average for 2024 was about $423$ ppm. Percent increase compares the rise with the start: $$\frac{\text{new} - \text{old}}{\text{old}}\times100\%.$$`,
        R`Two percents describe the same gas. It is only about $0.04\%$ of the air, and it has gone up by about $51\%$. Both are true. They are percents of different things, so always ask "percent of what?"`,
      ],
      ex: {
        q: R`Find the percent increase from $280$ ppm to $423$ ppm. What percent of the air is $423$ ppm?`,
        s: [R`The rise is $423 - 280 = 143$ ppm.`, R`Compare with the start: $\dfrac{143}{280}\approx0.51$, which is a $51\%$ increase.`, R`As part of the air: $\dfrac{423}{1{,}000{,}000} = 0.000423 = 0.0423\%$.`],
        a: R`Up about $51\%$, to about $0.0423\%$ of the air`,
        v: () => [[423 - 280, 143], [(423 / 280 - 1) * 100, 51], [(423 / 1e6) * 100, 0.0423]],
      },
      src: [["NOAA Climate.gov: Atmospheric Carbon Dioxide", "https://www.climate.gov/news-features/understanding-climate/climate-change-atmospheric-carbon-dioxide"], ["NOAA: Trends in CO2", "https://gml.noaa.gov/ccgg/trends/"]],
    },
  ]);

  MQ.sci("measurement", [
    {
      id: "cell-size", title: "Why cells stay small", field: "bio", uses: ["volume", "area"],
      tags: "surface area to volume ratio cell membrane bacteria diffusion oxygen nutrients elephant size microscope",
      sum: "A bigger cell has less surface for each bit of its inside, so it can't feed itself fast enough.",
      what: [
        R`Living things are built from cells, and almost all cells are too small to see. A large animal has more cells, not larger ones.`,
        R`Food and oxygen get into a cell through its skin, so the **surface area** sets how much can enter. The **volume** sets how much is needed. For a cube-shaped cell of side $s$, $$\text{surface} = 6s^2,\qquad \text{volume} = s^3.$$`,
        R`Double the side and the surface becomes $4$ times as large, but the volume becomes $8$ times as large. Each bit of the inside now has half as much surface to feed it. Splitting into small cells gives the surface back. Real cells aren't cubes, but the rule is the same for any shape that keeps its proportions.`,
      ],
      fig: () => {
        const cube = (x, y, s, c) => P.rect(x, y, s, s, { c, fill: true }) + P.poly([[x, y], [x + s * 0.35, y - s * 0.3], [x + s * 1.35, y - s * 0.3], [x + s, y]], { c, fill: true }) + P.poly([[x + s, y], [x + s * 1.35, y - s * 0.3], [x + s * 1.35, y + s * 0.7], [x + s, y + s]], { c, fill: true });
        const small = [];
        for (const [i, j] of [[1, 0], [0, 0], [1, 1], [0, 1]]) for (const k of [1, 0]) small.push(cube(180 + i * 72 + k * 20, 44 + (1 - j) * 68 - k * 17 + 14, 40, 2));
        return fig.draw(340, 200, [cube(20, 68, 80, 1), P.text(74, 190, "surface 2,400", { size: 13 }), ...small, P.text(248, 190, "surface 4,800", { size: 13 })], "One large cube beside the same volume cut into eight small cubes");
      },
      cap: "The same volume, cut into 8 small cubes, has twice the surface.",
      ex: {
        q: R`A cube-shaped cell has side $20$ µm (a µm is a thousandth of a millimeter). It divides into $8$ cubes of side $10$ µm. Compare volume and surface before and after.`,
        s: [R`Before: volume $20^3 = 8{,}000$ µm³, surface $6\times20^2 = 2{,}400$ µm².`, R`After, volume: $8\times10^3 = 8{,}000$ µm³, the same.`, R`After, surface: $8\times6\times10^2 = 4{,}800$ µm², twice as much.`],
        a: R`The volume is still $8{,}000$ µm³, but the surface doubles to $4{,}800$ µm²`,
        v: () => [[20 * 20 * 20, 8000], [8 * 10 * 10 * 10, 8000], [6 * 20 * 20, 2400], [48 * 10 * 10, 4800]],
      },
      src: [["OpenStax Biology 2e, 4.2: Prokaryotic Cells (cell size)", OS + "biology-2e/pages/4-2-prokaryotic-cells"]],
    },
    {
      id: "eratosthenes", title: "Measuring the Earth with a stick", field: "earth", uses: ["angles", "circles"],
      tags: "eratosthenes circumference shadow alexandria syene egypt globe round planet radius geodesy",
      sum: "One shadow angle and one walk between two cities gave the distance around the world.",
      what: [
        R`About 2,200 years ago, Eratosthenes knew that at noon on midsummer day the Sun stood straight overhead in Syene, in the south of Egypt. In Alexandria, to the north, an upright stick still cast a shadow at that moment.`,
        R`The Sun is so far away that its rays arrive parallel. So the angle between the stick and the rays equals the angle at the Earth's center between the two cities. He measured it as $7.2^\circ$.`,
        R`A whole turn is $360^\circ$, so the distance between the cities is the same part of the way round the Earth: $$\frac{\text{distance between cities}}{\text{circumference}} = \frac{7.2^\circ}{360^\circ}.$$ The method assumes one city is due north of the other, which is only roughly true.`,
      ],
      fig: () => {
        const cx = 70, cy = 175, r = 120, at = (a, k) => [cx + k * Math.cos(rad(a)), cy - k * Math.sin(rad(a))], A = at(34, r), T = at(34, r + 36), S = at(0, r);
        return fig.draw(340, 220, [P.arc(cx, cy, r, -18, 84, { c: 1, w: 2.4 }), P.line(cx, cy, ...S, { dash: true, w: 1.4 }), P.line(cx, cy, ...A, { dash: true, w: 1.4 }), P.line(...A, ...T, { c: 0, w: 4 }), P.arrow(330, cy, S[0] + 3, cy, { c: 2 }), P.arrow(330, T[1], cx + Math.sqrt(r * r - (cy - T[1]) ** 2) + 2, T[1], { c: 2 }), P.arc(cx, cy, 34, 0, 34, { c: 3 }), P.text(116, 161, "7.2°", { c: 3, size: 12 }), P.text(300, 136, "sunlight", { c: 2, size: 13 }), P.text(218, 192, "Syene", { size: 13 }), P.text(208, 116, "Alexandria", { size: 13 }), P.text(216, 78, "stick", { size: 12.5 }), P.dot(cx, cy, "", { r: 3 }), P.text(58, 196, "center", { size: 12 })], "Parallel sun rays meeting the curved Earth at Syene and at a stick in Alexandria");
      },
      cap: "The angle is drawn much larger than it really is.",
      ex: {
        q: R`The shadow angle is $7.2^\circ$ and the cities are $800$ km apart. Find the circumference of the Earth, and its diameter.`,
        s: [R`$360\div7.2 = 50$, so the two cities are $\frac{1}{50}$ of the way round.`, R`Circumference: $50\times800 = 40{,}000$ km.`, R`Diameter: $40{,}000\div\pi\approx12{,}700$ km. Modern values are about $40{,}008$ km around through the poles and $12{,}714$ km across.`],
        a: R`About $40{,}000$ km around and $12{,}700$ km across`,
        v: () => [[360 / 7.2, 50], [(800 * 360) / 7.2, 40000], [40000 / Math.PI, 12700], [40008 / Math.PI, 12714, 0.003]],
      },
      src: [["American Physical Society: Eratosthenes Measures Earth", "https://www.aps.org/apsnews/2006/06/eratosthenes-measures-earth"]],
    },
    {
      id: "telescope", title: "How much light a telescope catches", field: "space", uses: ["circles", "units"],
      tags: "mirror area pupil eye faint stars galaxy astronomy diameter night sky",
      sum: "A mirror is a bucket for light, and the area of a circle says how big the bucket is.",
      what: [
        R`Faint stars are hard to see because too little of their light gets into your eye. The way in is your pupil, a round hole that opens to about $7$ mm in the dark.`,
        R`A telescope collects light over a much larger circle and squeezes it into your eye. The amount it catches depends on the **area** of its mirror: $$A = \pi r^2.$$`,
        R`Area grows with the *square* of the width. A mirror twice as wide catches four times as much light. This is why astronomers keep asking for wider telescopes.`,
      ],
      fig: () => fig.draw(340, 210, [P.circle(190, 105, 94, { c: 1, fill: true }), P.text(190, 105, "mirror, 200 mm", {}), P.circle(48, 105, 3.3, { c: 2, fill: true }), P.text(48, 126, "pupil, 7 mm", { size: 13 })], "A large circle for the mirror beside a tiny circle for the pupil of an eye"),
      cap: "A small garden telescope and your pupil, drawn to the same scale.",
      ex: {
        q: R`A garden telescope has a mirror $200$ mm wide. A pupil is $7$ mm wide. How many times as much light does the mirror catch?`,
        s: [R`Mirror: $r = 100$ mm, so $A = \pi\times100^2\approx31{,}416$ mm².`, R`Pupil: $r = 3.5$ mm, so $A = \pi\times3.5^2\approx38.5$ mm².`, R`Divide: $31{,}416\div38.5\approx816$.`],
        a: R`About $816$ times as much`,
        v: () => [[Math.PI * 1e4, 31416], [Math.PI * 12.25, 38.5], [(200 / 7) ** 2, 816]],
      },
      src: [["OpenStax Astronomy 2e, 6.1: Telescopes", OS + "astronomy-2e/pages/6-1-telescopes"]],
    },
    {
      id: "moon-mirror", title: "Mirrors on the Moon", field: "waves", uses: ["angles", "units"],
      tags: "reflection laser apollo retroreflector corner cube bicycle reflector light distance lunar ranging",
      sum: "Two mirrors at a right angle send light straight back to where it came from.",
      what: [
        R`Astronauts left sets of small mirrors on the Moon. Scientists still fire lasers at them and time the flash that returns. How can a mirror that nobody aims send light straight back?`,
        R`When light hits a flat mirror, it leaves at the same angle to the mirror as it came in. So if it comes in at an angle $a$, it turns through $2a$.`,
        R`Put two mirrors at a right angle. The light, the two mirrors and the corner make a triangle, so if the first angle is $a$ the second is $90^\circ - a$. The total turn is $$2a + 2(90^\circ - a) = 180^\circ,$$ straight back, whatever $a$ is. The Moon mirrors use three faces, to cover every direction. Bicycle reflectors do the same.`,
      ],
      fig: () => fig.draw(340, 210, [P.line(60, 20, 60, 180, { c: 0, w: 4 }), P.line(60, 180, 320, 180, { c: 0, w: 4 }), P.arrow(310, 75, 160, 180, { c: 1 }), P.arrow(160, 180, 60, 110, { c: 3 }), P.arrow(60, 110, 189, 20, { c: 2 }), P.arc(160, 180, 28, 0, 35, { c: 1, label: "35°" }), P.arc(160, 180, 28, 145, 180, { c: 1, label: "35°" }), P.arc(60, 110, 28, 270, 325, { c: 2, label: "55°" }), P.arc(60, 110, 28, 35, 90, { c: 2, label: "55°" }), P.text(272, 80, "in", { c: 1 }), P.text(150, 30, "out", { c: 2 })], "A light ray bouncing off two mirrors at a right angle and returning parallel to its first path"),
      cap: "The ray leaves parallel to the way it came in.",
      ex: {
        q: R`Light meets the first mirror at $35^\circ$. At what angle does it meet the second, and how far does it turn in all? A laser flash takes $2.56$ s to go to the Moon and back at $300{,}000$ km/s. How far is the Moon?`,
        s: [R`Angles in a triangle add to $180^\circ$: $180^\circ - 90^\circ - 35^\circ = 55^\circ$.`, R`Total turn: $2\times35^\circ + 2\times55^\circ = 70^\circ + 110^\circ = 180^\circ$.`, R`There and back is $300{,}000\times2.56 = 768{,}000$ km, so one way is $384{,}000$ km.`],
        a: R`$55^\circ$, a turn of $180^\circ$, and $384{,}000$ km`,
        v: () => { const s = [-Math.cos(rad(35)), -Math.sin(rad(35))], m = [s[0], -s[1]], o = [-m[0], m[1]], deg = 180 / Math.PI; return [[Math.atan2(-m[0], m[1]) * deg, 55], [Math.acos(o[0] * s[0] + o[1] * s[1]) * deg, 180], [300000 * 2.56, 768000], [(300000 * 2.56) / 2, 384000]]; },
      },
      src: [["NASA: Laser Beams Reflected Between Earth and Moon", "https://www.nasa.gov/missions/lro/laser-beams-reflected-between-earth-and-moon-boost-science/"], ["OpenStax College Physics 2e, 25.2: The Law of Reflection", OS + "college-physics-2e/pages/25-2-the-law-of-reflection"]],
    },
    {
      id: "nanocubes", title: "Quantum dots that are tiny cubes", field: "quantum", uses: ["volume", "units"],
      tags: "nanocrystal nanometer atoms perovskite display screen color glow nanotechnology semiconductor",
      sum: "In a crystal a few nanometers wide, changing the size changes the color, so volume is worth counting.",
      what: [
        R`A **quantum dot** is a crystal only a few nanometers wide. A nanometer (nm) is a millionth of a millimeter. The crystal glows when light shines on it, and it is used in some lamps and screens.`,
        R`In a dot this small, an electron is squeezed, and quantum physics says that squeezing raises its energy. So two dots of the same material can glow in different colors. The smaller one glows nearer to blue.`,
        R`One kind, made of cesium, lead and bromine, grows as neat cubes. Inside, the same small box of $5$ atoms repeats, with side about $0.59$ nm. Counting boxes is finding a volume: $$\text{boxes} = \text{along}\times\text{across}\times\text{up}.$$`,
      ],
      ex: {
        q: R`A cube-shaped dot has side $5.9$ nm. Its repeating box has side $0.59$ nm and holds $5$ atoms. About how many atoms are in the dot? How many such dots fit side by side across a hair $0.08$ mm wide?`,
        s: [R`Boxes along each edge: $5.9\div0.59 = 10$.`, R`Boxes in the cube: $10\times10\times10 = 1{,}000$, so about $1{,}000\times5 = 5{,}000$ atoms.`, R`Change units: $0.08$ mm is $0.08\times1{,}000{,}000 = 80{,}000$ nm.`, R`$80{,}000\div5.9\approx13{,}600$ dots.`],
        a: R`About $5{,}000$ atoms, and about $13{,}600$ dots across a hair`,
        v: () => [[5.9 / 0.59, 10], [((5.9 ** 3) / (0.59 ** 3)) * 5, 5000], [0.08 * 1e6, 80000], [80000 / 5.9, 13600]],
      },
      src: [["Nobel Prize in Chemistry 2023: Popular information on quantum dots", "https://www.nobelprize.org/prizes/chemistry/2023/popular-information/"], ["Protesescu et al.: Cesium lead halide nanocrystals", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4462997/"]],
    },
  ]);

  MQ.sci("prealgebra", [
    {
      id: "ions", title: "Charged atoms and their formulas", field: "chem", uses: ["integers", "factors"],
      tags: "ion ionic compound aluminum oxide salt protons electrons positive negative charge",
      sum: "Adding signed charges to zero tells you how many of each atom a compound has.",
      what: [
        R`An atom has protons, each with charge $+1$, and electrons, each with charge $-1$. With equal numbers of both, the total is $0$. If it loses or gains electrons it becomes an **ion**, with $$\text{charge} = \text{protons} - \text{electrons}.$$`,
        R`Metals tend to lose electrons and become positive. Atoms such as oxygen and chlorine tend to gain them and become negative. Opposite charges attract, and the ions pack together into a solid, such as table salt.`,
        R`The whole solid has charge $0$. So the positive and negative charges must cancel, and the smallest amount that works is the least common multiple of the two charges.`,
      ],
      ex: {
        q: R`An aluminum atom has $13$ protons and loses $3$ electrons. An oxygen atom has $8$ protons and gains $2$. Find each charge, and the smallest mix of the two ions with total charge $0$.`,
        s: [R`Aluminum: $13 - 10 = +3$. Oxygen: $8 - 10 = -2$.`, R`The least common multiple of $3$ and $2$ is $6$.`, R`$2$ aluminum ions give $2\times3 = 6$, and $3$ oxygen ions give $3\times(-2) = -6$.`, R`$6 + (-6) = 0$, so the formula is $\text{Al}_2\text{O}_3$.`],
        a: R`Charges $+3$ and $-2$, and the formula $\text{Al}_2\text{O}_3$`,
        v: () => { let a = 1, b; for (; ; a++) { b = (3 * a) / 2; if (Number.isInteger(b)) break; } return [[13 - (13 - 3), 3], [8 - (8 + 2), -2], [a, 2], [b, 3], [3 * a, 6]]; },
      },
      src: [["OpenStax Chemistry 2e, 2.6: Ionic and Molecular Compounds", OS + "chemistry-2e/pages/2-6-ionic-and-molecular-compounds"]],
    },
    {
      id: "qubits", title: "Why quantum computers are hard to imitate", field: "quantum", uses: ["exponents"],
      tags: "qubit quantum computing simulation memory powers of two doubling supercomputer bits bytes",
      sum: "Describing n quantum bits takes 2 to the power n numbers, and that outgrows any computer.",
      what: [
        R`An ordinary computer stores **bits**. Each is $0$ or $1$. A quantum computer uses **qubits**, small quantum objects such as single atoms. Until you look at it, a qubit can be in a **superposition**, a special blend of $0$ and $1$.`,
        R`Two qubits can be found as $00$, $01$, $10$ or $11$, and you need one number for each of the four to describe the blend. Three qubits need eight. In general, $n$ qubits need $$2^n$$ numbers. Each extra qubit *doubles* the list.`,
        R`So an ordinary computer soon runs out of memory when it stores the whole list for a quantum one. This doesn't make quantum computers faster at everything. Looking at $n$ qubits gives you only $n$ bits back.`,
      ],
      fig: () => fig.bars(["1", "2", "3", "4", "5", "6"], [2, 4, 8, 16, 32, 64], { w: 320 }),
      cap: "Numbers needed to describe 1 to 6 qubits.",
      ex: {
        q: R`How many numbers describe $30$ qubits? If each number takes $16$ bytes of memory, about how many gigabytes is that? (A gigabyte is $10^9$ bytes.) What about $40$ qubits?`,
        s: [R`$2^{10} = 1{,}024$, so $2^{30} = 1{,}024\times1{,}024\times1{,}024 = 1{,}073{,}741{,}824$, about $1.07\times10^9$.`, R`Memory: $16\times1.07\times10^9\approx17\times10^9$ bytes, or $17$ gigabytes. A good laptop can hold that.`, R`Ten more qubits multiply it by $2^{10} = 1{,}024$: about $17{,}600$ gigabytes, far more than a laptop has.`],
        a: R`About $1.07$ billion numbers and $17$ GB. For $40$ qubits, about $17{,}600$ GB`,
        v: () => { let x = 1; for (let i = 0; i < 30; i++) x *= 2; return [[x, 1073741824, 1e-12], [(16 * x) / 1e9, 17, 0.02], [(16 * x * 1024) / 1e9, 17600]]; },
      },
      src: [["Häner and Steiger: Simulation of a 45-Qubit Quantum Circuit", "https://arxiv.org/abs/1704.01127"], ["IBM Quantum Learning: Quantum information", "https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information"]],
    },
    {
      id: "absolute-zero", title: "The coldest possible temperature", field: "thermo", uses: ["twostep", "integers"],
      tags: "absolute zero kelvin celsius fahrenheit thermometer helium convert scale cold",
      sum: "Temperature scales are linked by two-step equations, and one of them starts at true zero.",
      what: [
        R`The atoms in everything jiggle, and the hotter it is the more they jiggle. Cool something and the jiggling dies down. There is a point where no more heat can be taken out, called **absolute zero**. It is $-273.15$ on the Celsius scale.`,
        R`The Kelvin scale starts counting there. Its steps are the same size as Celsius steps, so $K = C + 273.15$. The Fahrenheit scale has smaller steps and a different zero: $$F = 1.8\,C + 32.$$`,
        R`To go from Fahrenheit back to Celsius, undo the two steps in reverse order: first subtract $32$, then divide by $1.8$. Zero on the Celsius and Fahrenheit scales was just a choice, so negative values are normal. A normal object never goes below $0$ kelvin.`,
      ],
      fig: () => {
        const row = (y, t, v) => P.line(60, y, 310, y, { w: 2 }) + P.text(28, y, t, { size: 13 }) + v.map((s, i) => { const x = [70, 244, 300][i]; return P.line(x, y - 6, x, y + 6, { c: i ? 1 : 2 }) + P.text(x + (i === 1 ? -4 : i === 2 ? 6 : 8), y + 19, s, { size: 12, c: i ? undefined : 2 }); }).join("");
        return fig.draw(340, 190, [P.text(84, 12, "absolute zero", { size: 12, c: 2 }), P.text(222, 12, "ice melts", { size: 12 }), P.text(302, 12, "body", { size: 12 }), row(38, "K", ["0", "273", "310"]), row(94, "C", ["-273", "0", "37"]), row(150, "F", ["-460", "32", "99"])], "Kelvin, Celsius and Fahrenheit scales lined up");
      },
      cap: "Three names for the same temperatures, rounded. The spacing is not to scale.",
      ex: {
        q: R`Helium turns from gas to liquid at about $-269\,{}^\circ$C. Write that in Fahrenheit. Then find the Celsius temperature that is $-40\,{}^\circ$F.`,
        s: [R`$F = 1.8\times(-269) + 32 = -484.2 + 32 = -452.2$.`, R`For the second, solve $1.8\,C + 32 = -40$. Subtract $32$: $1.8\,C = -72$.`, R`Divide by $1.8$: $C = -40$. The two scales agree at this one temperature.`],
        a: R`$-452.2\,{}^\circ$F, and $-40\,{}^\circ$C`,
        v: () => [[(-269 * 9) / 5 + 32, -452.2, 1e-6], [((-40 - 32) * 5) / 9, -40], [(-273.15 * 9) / 5 + 32, -460, 0.002]],
      },
      src: [["NIST: Kelvin introduction", "https://www.nist.gov/si-redefinition/kelvin-introduction"], ["OpenStax College Physics 2e, 13.1: Temperature", OS + "college-physics-2e/pages/13-1-temperature"]],
    },
    {
      id: "deep-dive", title: "Pressure on a deep dive", field: "fluids", uses: ["twostep", "coordplane"],
      tags: "ocean sea scuba diver atmosphere depth submarine mariana trench water weight",
      sum: "Start with the air, then add one atmosphere for every 10 m of water.",
      what: [
        R`The air above us has weight, and it presses on everything. That push is called one **atmosphere** (1 atm). Under water you also carry the weight of the water above you.`,
        R`About $10$ m of sea water presses as hard as all the air does. So at depth $d$ meters the pressure is about $$P = 1 + \frac{d}{10}\ \text{atm}.$$ The $1$ is the air. The $\frac{d}{10}$ is the water.`,
        R`Plot depth across and pressure up, and the points lie on a straight line. It starts at $(0, 1)$, not at the origin, because the pressure at the surface isn't zero. Water hardly squashes, which is why the line stays straight for ordinary dives.`,
      ],
      fig: () => fig.plot({ x: [0, 44], y: [0, 6], step: [10, 1], fns: [{ f: (x) => 1 + x / 10, c: 1 }], pts: [[0, 1, "", {}], [10, 2, "", {}], [30, 4, "(30, 4)", { dx: -26 }]], labels: [[35, 0.7, "depth in meters", { size: 12 }], [7, 5.7, "pressure in atm", { size: 12 }]], alt: "Straight line of pressure against depth starting at one atmosphere" }),
      cap: "Each 10 m to the right goes up by 1 atm.",
      ex: {
        q: R`A diver's gauge reads a total pressure of $4$ atm. How deep is she? Estimate the pressure in the deepest part of the ocean, about $10{,}900$ m down.`,
        s: [R`Solve $1 + \dfrac{d}{10} = 4$. Subtract $1$: $\dfrac{d}{10} = 3$.`, R`Multiply by $10$: $d = 30$ m.`, R`At the bottom: $P = 1 + \dfrac{10{,}900}{10} = 1 + 1{,}090 = 1{,}091$ atm. At that depth the rule is a little rough, since the water is slightly squashed.`],
        a: R`$30$ m, and about $1{,}091$ atm`,
        v: () => { const rho = 1025, g = 9.81, atm = 101325; return [[((4 - 1) * atm) / (rho * g), 30, 0.02], [1 + (rho * g * 10900) / atm, 1091, 0.02], [1 + 10900 / 10, 1091]]; },
      },
      src: [["NOAA: How does pressure change with ocean depth?", "https://oceanservice.noaa.gov/facts/pressure.html"], ["OpenStax College Physics 2e, 11.4: Pressure with Depth", OS + "college-physics-2e/pages/11-4-variation-of-pressure-with-depth-in-a-fluid"]],
    },
    {
      id: "cicadas", title: "Cicadas that count to 13 and 17", field: "bio", uses: ["factors"], research: true,
      tags: "insect prime numbers periodical cicada life cycle lcm evolution brood emergence predator",
      sum: "Some insects come out every 13 or 17 years. Prime numbers may help them avoid meeting.",
      what: [
        R`In the eastern United States, some cicadas live underground for $13$ years and others for $17$. Then millions come out in the same few weeks, sing, lay eggs and die. Both numbers are **prime**.`,
        R`Two groups that come out every $a$ and $b$ years come out together once every $\operatorname{lcm}(a, b)$ years. If $a$ and $b$ share no factor, that is the whole product: $$\operatorname{lcm}(13, 17) = 13\times17.$$ Numbers with common factors meet far sooner.`,
        R`One idea is that groups that met often interbred, lost their timing and died out, so cycles that rarely meet are the ones left. Another idea says primes dodge enemies with short cycles. The lcm is certain, but biologists still debate whether it is the reason.`,
      ],
      ex: {
        q: R`Groups with $13$- and $17$-year cycles come out in the same year. How long until it happens again? Compare cycles of $12$ and $18$ years.`,
        s: [R`$13$ and $17$ are primes with no common factor, so the lcm is $13\times17 = 221$ years.`, R`$12 = 2^2\times3$ and $18 = 2\times3^2$, so the lcm is $2^2\times3^2 = 36$ years.`, R`In $221$ years the $12$ and $18$ groups would meet $6$ times.`],
        a: R`$221$ years, against only $36$ years for $12$ and $18$`,
        v: () => { const first = (a, b) => { let y = a; while (y % b) y += a; return y; }; return [[first(13, 17), 221], [first(12, 18), 36], [Math.floor(221 / first(12, 18)), 6]]; },
      },
      src: [["Tanaka et al.: Allee effect and prime-numbered cicada cycles", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2690011/"], ["University of Connecticut: Periodical Cicada Information", "https://cicadas.uconn.edu/"]],
    },
  ]);

  /* ---------------- High school ---------------- */
  MQ.sci("algebra1", [
    {
      id: "photoelectric", title: "The photoelectric effect", field: "quantum", uses: ["slope", "linear", "inequalities"],
      tags: "einstein photon planck constant work function electrons metal light frequency threshold",
      sum: "Light knocks electrons out of metal, and the slope of a straight line gives Planck's constant.",
      what: [
        R`Shine light on a clean metal and electrons can fly out. Brighter light of the same color frees more electrons, but none of them leaves any faster. Below a certain frequency none come out at all. A smooth wave of light would not do this.`,
        R`Einstein's answer was that light comes in packets, **photons**, each with energy $hf$. Here $f$ is the frequency and $h$ is Planck's constant. An electron gets its energy from one photon. Getting out costs at least an energy $W$ that depends on the metal. The rest is energy of motion, so the fastest electrons have $$K = hf - W.$$`,
        R`This is $y = mx + b$. The slope $h$ is the same for every metal. The intercept is $-W$. Electrons come out only when $hf - W > 0$, so the $x$-intercept is the lowest frequency that works.`,
      ],
      fig: () => fig.plot({ x: [0, 12], y: [-3, 3], step: [2, 1], fns: [{ f: (x) => 0.4136 * x - 2.28, c: 1, from: 5.513 }, { f: (x) => 0.4136 * x - 2.28, c: 1, dash: true, to: 5.513 }], pts: [[5.513, 0, "5.5", { dx: -4, dy: -13 }], [0, -2.28, "-W", { dx: 20, dy: 6 }]], labels: [[9.6, 2.5, "slope h", { c: 1, anchor: "end" }], [8.2, -1.2, "frequency, in 10^{14} Hz", { size: 12 }], [2.2, 2.6, "energy K, in eV", { size: 12 }]], alt: "Line of electron energy against light frequency for sodium" }),
      cap: "Sodium metal. Only the solid part of the line can happen.",
      ex: {
        q: R`For sodium, $W = 2.28$ eV. Take $h = 4.136\times10^{-15}$ eV s. Find $K$ for violet light with $f = 7.5\times10^{14}$ Hz, and the lowest frequency that frees electrons.`,
        s: [R`$hf = (4.136\times10^{-15})(7.5\times10^{14}) = 3.10$ eV.`, R`$K = 3.10 - 2.28 = 0.82$ eV.`, R`For the limit solve $hf > W$: $f > \dfrac{2.28}{4.136\times10^{-15}}\approx5.5\times10^{14}$ Hz.`, R`Red light is near $4.5\times10^{14}$ Hz, so no red lamp works, however bright.`],
        a: R`$K\approx0.82$ eV, and $f$ must be above about $5.5\times10^{14}$ Hz`,
        v: () => { const h = 6.626e-34 / 1.602e-19; return [[h * 7.5e14, 3.1], [h * 7.5e14 - 2.28, 0.82], [2.28 / h, 5.5e14]]; },
      },
      src: [["OpenStax College Physics 2e, 29.2: The Photoelectric Effect", OS + "college-physics-2e/pages/29-2-the-photoelectric-effect"]],
    },
    {
      id: "balancing", title: "Balancing a chemical equation", field: "chem", uses: ["systems", "linear"],
      tags: "reaction combustion propane atoms conserved coefficients stoichiometry burning gas",
      sum: "Atoms are never lost, so each element gives one equation in the unknown numbers of molecules.",
      what: [
        R`When propane burns in a gas grill, propane and oxygen become carbon dioxide and water. The atoms regroup, but none are made or destroyed. The question is how many molecules of each kind take part.`,
        R`Call the unknown numbers $a$, $b$, $c$: $$\text{C}_3\text{H}_8 + a\,\text{O}_2 \to b\,\text{CO}_2 + c\,\text{H}_2\text{O}.$$ Each element must have as many atoms on the left as on the right. That gives one linear equation per element, so this is a system of equations.`,
        R`Only the *ratio* of the numbers is fixed, so we are free to start from one propane molecule. The balanced equation tells an engineer how much air a burner needs. Too little, and it makes poisonous carbon monoxide.`,
      ],
      ex: {
        q: R`Find $a$, $b$ and $c$ so that $\text{C}_3\text{H}_8 + a\,\text{O}_2 \to b\,\text{CO}_2 + c\,\text{H}_2\text{O}$ balances.`,
        s: [R`Carbon: $3 = b$.`, R`Hydrogen: $8 = 2c$, so $c = 4$.`, R`Oxygen: $2a = 2b + c = 6 + 4 = 10$, so $a = 5$.`, R`Check: $3$ carbon, $8$ hydrogen and $10$ oxygen atoms on each side.`],
        a: R`$a = 5$, $b = 3$, $c = 4$`,
        v: () => { for (let a = 1; a < 12; a++) for (let b = 1; b < 12; b++) for (let c = 1; c < 12; c++) if (b === 3 && 2 * c === 8 && 2 * a === 2 * b + c) return [[a, 5], [b, 3], [c, 4], [2 * a, 10]]; return [[0, 1]]; },
      },
      src: [["OpenStax Chemistry 2e, 4.1: Balancing Chemical Equations", OS + "chemistry-2e/pages/4-1-writing-and-balancing-chemical-equations"]],
    },
    {
      id: "moon-throw", title: "Throwing a ball on the Moon", field: "mechanics", uses: ["quadratics", "factoring"],
      tags: "gravity projectile free fall height time apollo astronaut acceleration parabola physics",
      sum: "Height is a quadratic in time, and factoring it says when the ball lands.",
      what: [
        R`Throw a ball straight up. Gravity takes the same amount off its speed every second. On Earth that is about $9.8$ m/s each second. On the Moon it is only about $1.6$.`,
        R`With starting speed $v$ and gravity $g$, the height after $t$ seconds is $$h = vt - \tfrac12gt^2.$$ The first term is how far the ball would go with no gravity. The second is how far gravity has pulled it back. Air is ignored, which is right on the Moon, where there is almost none.`,
        R`The ball is on the ground when $h = 0$. Factor: $t\left(v - \frac12gt\right) = 0$. One root, $t = 0$, is the throw. The other, $t = \dfrac{2v}{g}$, is the landing. The graph is symmetric, so the top comes halfway between.`,
      ],
      fig: () => fig.plot({ x: [0, 11], y: [0, 24], step: [2, 5], fns: [{ f: (t) => 8 * t - 0.8 * t * t, c: 1, to: 10 }, { f: (t) => 8 * t - 4.9 * t * t, c: 2, to: 1.633 }], pts: [[5, 20, "(5, 20)", { dx: 0, dy: -12 }]], labels: [[2.3, 2.6, "Earth", { c: 2 }], [9.3, 12, "Moon", { c: 1 }], [7, 1.6, "time (s)", { size: 12 }], [1.5, 22.8, "height (m)", { size: 12 }]], alt: "Height of the ball against time on the Moon and on Earth" }),
      cap: "The same throw, at 8 m/s, in two places.",
      ex: {
        q: R`A ball is thrown up at $8$ m/s. On the Moon ($g = 1.6$ m/s²), when does it land and how high does it go? When would it land on Earth ($g = 9.8$ m/s²)?`,
        s: [R`Moon: $h = 8t - 0.8t^2 = 0.8t(10 - t)$, which is zero at $t = 0$ and $t = 10$ s.`, R`The top is at $t = 5$: $h = 40 - 20 = 20$ m.`, R`Earth: $8t - 4.9t^2 = t(8 - 4.9t)$, so it lands at $t = 8\div4.9\approx1.6$ s.`],
        a: R`Moon: $10$ s in the air and $20$ m high. Earth: about $1.6$ s`,
        v: () => { const fly = (g) => { let t = 0, y = 0, v = 8, top = 0; const k = 1e-4; do { v -= g * k / 2; y += v * k; v -= g * k / 2; t += k; top = Math.max(top, y); } while (y > 0); return [t, top]; }; return [[fly(1.6)[0], 10], [fly(1.6)[1], 20], [fly(9.8)[0], 1.63]]; },
      },
      src: [["OpenStax College Physics 2e, 2.7: Falling Objects", OS + "college-physics-2e/pages/2-7-falling-objects"]],
    },
    {
      id: "hubble", title: "Galaxies racing away", field: "space", uses: ["slope", "expolaws"],
      tags: "hubble constant expanding universe big bang age cosmology redshift lemaitre distance speed",
      sum: "The speed of a galaxy is proportional to its distance, and the slope gives a rough age of the universe.",
      what: [
        R`Almost every distant galaxy is moving away from us. The shift in the color of its light tells us how fast. In the 1920s, Georges Lemaître and Edwin Hubble found that galaxies twice as far away move away twice as fast.`,
        R`Plot speed $v$ against distance $d$ and the points lie near a line through the origin: $$v = H_0\,d.$$ The slope $H_0$ is the **Hubble constant**, about $70$ km/s for every megaparsec. A megaparsec is about $3.09\times10^{19}$ km.`,
        R`Run the motion backward at constant speed. A galaxy at distance $d$ was here a time $\dfrac dv = \dfrac{1}{H_0}$ ago. The distance cancels, so this time is the same for *every* galaxy. That points to a beginning. In fact the rate has changed over time, but $\dfrac{1}{H_0}$ still comes out close to the measured age.`,
      ],
      fig: () => fig.plot({ x: [0, 110], y: [0, 8], step: [20, 2], fns: [{ f: (x) => 0.07 * x, c: 1 }], pts: [[18, 1.1], [32, 2.5], [45, 2.9], [60, 4.4], [76, 5.1], [92, 6.6]].map((p) => [...p, "", { r: 3.5 }]), labels: [[68, 0.6, "distance (megaparsecs)", { size: 12 }], [25, 7.6, "speed (1,000 km/s)", { size: 12 }]], alt: "Speed against distance for galaxies, close to a straight line through the origin" }),
      cap: "Sketch, not real data. Galaxies also have small motions of their own, so points scatter about the line.",
      ex: {
        q: R`Take $H_0 = 70$ km/s per megaparsec. How fast does a galaxy $60$ megaparsecs away recede? Estimate the age of the universe as $\frac{1}{H_0}$. A year is about $3.16\times10^7$ s.`,
        s: [R`$v = 70\times60 = 4{,}200$ km/s.`, R`$\dfrac{1}{H_0} = \dfrac{3.09\times10^{19}}{70}\approx4.41\times10^{17}$ s.`, R`In years: $\dfrac{4.41\times10^{17}}{3.16\times10^7}\approx1.40\times10^{10}$. Subtract exponents to divide the powers of ten.`],
        a: R`$4{,}200$ km/s, and about $14$ billion years`,
        v: () => { const mpc = 3.0857e19; return [[70 * 60, 4200], [mpc / 70, 4.41e17], [mpc / 70 / (365.25 * 86400), 1.4e10]]; },
      },
      src: [["OpenStax Astronomy 2e, 26.5: The Expanding Universe", OS + "astronomy-2e/pages/26-5-the-expanding-universe"]],
    },
    {
      id: "hardy-weinberg", title: "How many people carry a hidden gene", field: "genetics", uses: ["polynomials", "quadratics"],
      tags: "hardy weinberg carrier recessive allele frequency cystic fibrosis population inheritance evolution disease",
      sum: "Expanding (p + q) squared tells how many healthy people carry one copy of a rare gene.",
      what: [
        R`Some illnesses, such as cystic fibrosis, appear only when a person gets the changed copy of a gene from *both* parents. People with one changed copy are healthy **carriers**, and they are hard to count directly.`,
        R`Let $q$ be the fraction of all gene copies that are changed, and $p = 1 - q$ the rest. If people pair up without regard to this gene, a child gets two independent draws: $$(p + q)^2 = p^2 + 2pq + q^2.$$ Here $p^2$ is the fraction with no changed copy, $2pq$ carriers and $q^2$ affected.`,
        R`The middle term is the surprise. When $q$ is small, $2pq$ is far bigger than $q^2$. This is the Hardy-Weinberg rule. It assumes a large population with no selection or migration, so it is a good first estimate and not exact.`,
      ],
      fig: () => { const p = 150, q = 45, x = 110, y = 18; return fig.draw(340, 225, [P.rect(x, y, p, p, { c: 1, fill: true }), P.rect(x + p, y, q, p, { c: 3, fill: true }), P.rect(x, y + p, p, q, { c: 3, fill: true }), P.rect(x + p, y + p, q, q, { c: 2, fill: true }), P.text(x + p / 2, y + p / 2, "p^2", { size: 16 }), P.text(x + p + q / 2, y + p / 2, "pq", { size: 15 }), P.text(x + p / 2, y + p + q / 2, "pq", { size: 15 }), P.text(x + p + q / 2, y + p + q / 2, "q^2", { size: 15 }), P.text(x - 16, y + p / 2, "p", {}), P.text(x - 16, y + p + q / 2, "q", {}), P.text(x + p / 2, y - 9, "p", {}), P.text(x + p + q / 2, y - 9, "q", {})], "Square of side p plus q split into p squared, two pq rectangles and q squared"); },
      cap: "Carriers are the two rectangles. (Drawn with a large q so the pieces can be seen.)",
      ex: {
        q: R`In a population, $1$ baby in $2{,}500$ is born with cystic fibrosis. What fraction of people are carriers?`,
        s: [R`Affected means two changed copies: $q^2 = \dfrac{1}{2500}$. The positive root is $q = \dfrac{1}{50} = 0.02$.`, R`Then $p = 1 - 0.02 = 0.98$.`, R`Carriers: $2pq = 2(0.98)(0.02) = 0.0392$, about $1$ person in $26$.`],
        a: R`About $3.9\%$, or $1$ in $26$`,
        v: () => { const q = Math.sqrt(1 / 2500), p = 1 - q; return [[q, 0.02], [1 - p * p - q * q, 0.0392], [1 / (2 * p * q), 26, 0.02]]; },
      },
      src: [["OpenStax Biology 2e, 19.1: Population Evolution", OS + "biology-2e/pages/19-1-population-evolution"], ["MedlinePlus Genetics: Cystic fibrosis", "https://medlineplus.gov/genetics/condition/cystic-fibrosis/"]],
    },
  ]);

  MQ.sci("geometry", [
    {
      id: "epicenter", title: "Finding an earthquake with three circles", field: "earth", uses: ["coord", "circleg"],
      tags: "seismology seismograph p wave s wave epicenter triangulation trilateration seismic station geology",
      sum: "Each station knows only its distance to the quake. Three circles meet at one point.",
      what: [
        R`An earthquake sends out two kinds of wave. The P wave is faster, and the slower S wave follows it. The gap between them grows with distance, like the gap between lightning and thunder.`,
        R`If the waves travel at $6$ and $3.5$ km/s, the gap in seconds at distance $d$ is $\dfrac{d}{3.5} - \dfrac{d}{6}$, so $d\approx8.4\times\text{gap}$. The station now knows a distance but not a direction. The quake lies somewhere on a **circle** with the station at its center: $$(x - a)^2 + (y - b)^2 = d^2.$$`,
        R`Two circles cross at two points at most, and a third picks the right one. Real readings have errors, so the circles nearly meet, and a computer finds the best point. This flat picture also assumes a shallow quake.`,
      ],
      fig: () => fig.plot({ x: [-108, 228], y: [-108, 124], equal: true, step: [60, 60], par: [[0, 0, 100, 1], [120, 0, 100, 2], [0, 35, 75, 3]].map(([a, b, r, c]) => ({ x: (t) => a + r * Math.cos(t), y: (t) => b + r * Math.sin(t), t: [0, 2 * Math.PI], c })), pts: [[0, 0, "A", { c: 1, dx: -11, dy: 11 }], [120, 0, "B", { c: 2, dy: -12 }], [0, 35, "C", { c: 3, dx: -12, dy: -9 }], [60, 80, "quake", { c: 0, dx: 14, dy: -27 }]], nonum: true, alt: "Three circles around stations A, B and C meeting at one point" }),
      cap: "Circles A and B cross twice. Circle C settles it.",
      ex: {
        q: R`On a map in km, stations are at $A(0,0)$, $B(120,0)$ and $C(0,35)$. The quake is $100$ km from $A$, $100$ km from $B$ and $75$ km from $C$. Where is it?`,
        s: [R`It is equally far from $A$ and $B$, so it lies on their perpendicular bisector: $x = 60$.`, R`From $A$: $60^2 + y^2 = 100^2$, so $y^2 = 6400$ and $y = \pm80$.`, R`Distance from $C$ to $(60, 80)$: $\sqrt{60^2 + 45^2} = \sqrt{5625} = 75$. That matches.`, R`To $(60, -80)$ it would be $\sqrt{60^2 + 115^2}\approx130$, so that point is out.`],
        a: R`At $(60, 80)$`,
        v: () => [[Math.hypot(60, 80), 100], [Math.hypot(60 - 120, 80), 100], [Math.hypot(60, 80 - 35), 75], [Math.hypot(60, -80 - 35), 130], [1 / (1 / 3.5 - 1 / 6), 8.4]],
      },
      src: [["Michigan Tech: How Can I Locate the Earthquake Epicenter?", "https://www.mtu.edu/geo/community/seismology/learn/earthquake-epicenter/"]],
    },
    {
      id: "crystal-angles", title: "Why crystals have no five-sided symmetry", field: "materials", uses: ["quads", "anglesl"],
      tags: "quasicrystal tiling pentagon hexagon lattice shechtman solid atoms rotation unit cell",
      sum: "Regular pentagons leave a gap when they meet at a point, and repeating crystals can't have one.",
      what: [
        R`In a crystal, such as salt or quartz, the atoms repeat in a regular pattern. Copies of one block fill space with no gaps. Turn the pattern about certain points and it looks the same. Which turns are possible?`,
        R`Try tiles that are equal regular polygons with $n$ sides, meeting at corners. Each corner has angle $$\frac{(n - 2)180^\circ}{n}.$$ With no gaps, a whole number of corners must make $360^\circ$. That works only for triangles, squares and hexagons.`,
        R`A similar argument about any repeating pattern allows only half, third, quarter and sixth turns. In 1982 Dan Shechtman found a metal that scattered electrons in a ten-pointed pattern. It was a **quasicrystal**: ordered, but never exactly repeating. He won a Nobel Prize for it.`,
      ],
      fig: () => {
        const O = [170, 112], s = 62, pent = (a0) => { const pts = []; let x = O[0], y = O[1], a = a0; for (let i = 0; i < 5; i++) { pts.push([x, y]); x += s * Math.cos(rad(a)); y -= s * Math.sin(rad(a)); a += 72; } return pts; };
        return fig.draw(340, 226, [P.poly(pent(18), { c: 1, fill: true }), P.poly(pent(126), { c: 3, fill: true }), P.poly(pent(234), { c: 1, fill: true }), P.arc(O[0], O[1], 42, -18, 18, { c: 2 }), P.text(234, 113, "36°", { c: 2 }), P.text(170, 84, "108°", { size: 12 }), P.text(146, 125, "108°", { size: 12 }), P.text(184, 139, "108°", { size: 12 })], "Three regular pentagons around a point leave a gap of 36 degrees");
      },
      cap: "Three pentagons leave a gap, and a fourth won't fit.",
      ex: {
        q: R`Show that regular pentagons leave a gap around a point and find its angle. Then check hexagons.`,
        s: [R`Pentagon corner: $\dfrac{3\times180^\circ}{5} = 108^\circ$.`, R`$360\div108\approx3.33$, not a whole number. Three of them use $324^\circ$ and leave $36^\circ$.`, R`Hexagon corner: $\dfrac{4\times180^\circ}{6} = 120^\circ$, and $360\div120 = 3$ exactly. The atoms in a sheet of graphite use this pattern.`],
        a: R`The gap is $36^\circ$. Three hexagons fit exactly`,
        v: () => { const c = (n) => 180 - 360 / n; return [[c(5), 108], [360 / c(5), 3.33], [360 - 3 * c(5), 36], [c(6), 120], [360 / c(6), 3]]; },
      },
      src: [["Nobel Prize in Chemistry 2011: Popular information", "https://www.nobelprize.org/prizes/chemistry/2011/popular-information/"], ["OpenStax Chemistry 2e, 10.6: Lattice Structures", OS + "chemistry-2e/pages/10-6-lattice-structures-in-crystalline-solids"]],
    },
    {
      id: "eclipse", title: "Why the Moon can just cover the Sun", field: "space", uses: ["similarity"],
      tags: "solar eclipse total annular similar triangles angular size corona shadow astronomy",
      sum: "The Sun is far wider than the Moon but farther by the same factor: two similar triangles.",
      what: [
        R`In a total eclipse of the Sun, the Moon slides in front and fits almost perfectly. For a few minutes you can see the Sun's faint outer glow. The Moon is far smaller, so why does it fit?`,
        R`Draw lines from your eye to the two edges of the Moon and carry them on to the Sun. They make two triangles with the same angle at your eye, so the triangles are **similar**: $$\frac{\text{width of Sun}}{\text{distance to Sun}} = \frac{\text{width of Moon}}{\text{distance to Moon}}.$$`,
        R`The Sun is about $400$ times as wide as the Moon and, by luck, about $400$ times as far away. The Moon's distance changes by several percent each month. When it is far, it looks too small and leaves a bright ring. That is an annular eclipse.`,
      ],
      fig: () => { const a = Math.asin(0.2), e = [18, 92], t = (d) => [e[0] + d * Math.cos(a) * Math.cos(a), d * Math.cos(a) * Math.sin(a)], T = t(255); return fig.draw(340, 190, [P.circle(273, 92, 51, { c: 2, fill: true }), P.circle(128, 92, 22, { c: 1, fill: true }), P.line(...e, T[0], 92 - T[1], { dash: true, w: 1.4 }), P.line(...e, T[0], 92 + T[1], { dash: true, w: 1.4 }), P.dot(e[0], e[1], "", { r: 3.5 }), P.text(20, 112, "eye", { size: 13 }), P.text(128, 134, "Moon", { size: 13 }), P.text(273, 160, "Sun", { size: 13 })], "Lines from an eye that touch the edges of the Moon and of the Sun"); },
      cap: "Both fill the same angle at the eye. (Not to scale: the real Sun is 400 times as far as the Moon.)",
      ex: {
        q: R`The Moon is $3{,}474$ km wide and $384{,}400$ km away. The Sun is $149.6$ million km away and looks about the same size. Estimate how wide the Sun is.`,
        s: [R`By similar triangles, $\dfrac{w}{149{,}600{,}000} = \dfrac{3474}{384{,}400}$.`, R`The Sun is $149{,}600{,}000\div384{,}400\approx389$ times as far away.`, R`So $w\approx389\times3474\approx1{,}350{,}000$ km. The measured width is $1{,}392{,}000$ km, within $3\%$.`],
        a: R`About $1.35$ million km`,
        v: () => [[149.6e6 / 384400, 389], [(3474 * 149.6e6) / 384400, 1.35e6], [1.392e6 / 1.352e6, 1.03]],
      },
      src: [["OpenStax Astronomy 2e, 4.7: Eclipses of the Sun and Moon", OS + "astronomy-2e/pages/4-7-eclipses-of-the-sun-and-moon"]],
    },
    {
      id: "light-clock", title: "Moving clocks run slow", field: "relativity", uses: ["pythag"],
      tags: "einstein special relativity time dilation light clock spaceship muon speed of light gamma",
      sum: "A light clock on a moving ship draws a right triangle, and Pythagoras gives time dilation.",
      what: [
        R`Every careful measurement gives the same speed of light, $c$, however the observer moves. Einstein saw that this changes how time works.`,
        R`Imagine a clock that ticks when a flash of light crosses from one mirror to another. On board a ship, the flash goes straight across, a distance $c\,t_0$. From outside, the ship moves along by $vt$ while the light crosses, so the light takes a longer, slanted path of length $ct$. These are the sides of a right triangle: $$(ct)^2 = (vt)^2 + (ct_0)^2.$$`,
        R`The speed of light is the same for both, so the longer path takes more time: $t > t_0$. Solving gives $$t = \frac{t_0}{\sqrt{1 - v^2/c^2}}.$$ Fast particles called muons last longer by just this factor.`,
      ],
      fig: () => fig.draw(340, 205, [P.line(30, 30, 310, 30, { w: 3 }), P.line(30, 166, 310, 166, { w: 3 }), P.line(80, 166, 262, 166, { c: 2, w: 3 }), P.line(262, 166, 262, 30, { c: 3 }), P.arrow(80, 166, 262, 30, { c: 1, w: 2.6 }), P.poly([[250, 166], [250, 154], [262, 154]], { open: true, w: 1.4 }), P.text(152, 88, "ct", { c: 1, size: 16 }), P.text(171, 186, "vt", { c: 2, size: 16 }), P.text(284, 100, "ct_0", { c: 3, size: 16 })], "Right triangle with legs vt and c t zero and hypotenuse ct between two mirrors"),
      cap: "The path of the flash as seen from outside the ship.",
      ex: {
        q: R`A ship passes at $0.8$ of the speed of light for $10$ years by our clocks. How much time passes on board?`,
        s: [R`Put $v = 0.8c$ and divide the triangle equation by $c^2$: $t^2 = (0.8t)^2 + t_0^2$.`, R`So $t_0^2 = t^2 - 0.64t^2 = 0.36t^2$, and $t_0 = 0.6t$. It is a $3$-$4$-$5$ triangle.`, R`$t_0 = 0.6\times10 = 6$ years.`],
        a: R`$6$ years`,
        v: () => [[Math.sqrt(1 - 0.64), 0.6], [10 * Math.sqrt(1 - 0.8 ** 2), 6], [Math.hypot(0.8 * 10, 6), 10]],
      },
      src: [["OpenStax College Physics 2e, 28.2: Simultaneity and Time Dilation", OS + "college-physics-2e/pages/28-2-simultaneity-and-time-dilation"]],
    },
    {
      id: "electron-stripes", title: "How far apart electron stripes land", field: "quantum", uses: ["similarity", "pythag"],
      tags: "double slit experiment electrons wave particle duality de broglie wavelength interference young diffraction",
      sum: "Electrons sent through two slits land in stripes, and similar triangles give the spacing.",
      what: [
        R`Fire electrons one at a time at a wall with two narrow slits. Each lands as a single dot, but after thousands the dots form stripes. In quantum physics each electron has a **wavelength** $\lambda$ and acts like a wave passing both slits.`,
        R`The path from one slit to a spot on the screen is longer than from the other. If the extra length is a whole number of wavelengths, the waves are in step and many electrons land there.`,
        R`The slits are a distance $d$ apart and the screen is $L$ away, much farther than in the picture. A small right triangle at the slits has hypotenuse $d$ and shortest side equal to the extra path. The large triangle to a spot $y$ from the middle has nearly the same angles, so $\dfrac{\text{extra}}{d}\approx\dfrac yL$.`, R`The first stripe from the middle has extra $= \lambda$: $$y\approx\frac{\lambda L}{d}.$$`,
      ],
      fig: () => { const th = Math.atan(70 / 245), F = [55 + 96 * Math.sin(th) * Math.cos(th), 172 - 96 * Math.sin(th) * Math.sin(th)]; return fig.draw(340, 205, [P.line(55, 8, 55, 72, { w: 4 }), P.line(55, 80, 55, 168, { w: 4 }), P.line(55, 176, 55, 198, { w: 4 }), P.line(300, 20, 300, 180, { w: 3 }), P.line(55, 124, 300, 124, { c: 1, dash: true, w: 1.6 }), P.line(55, 124, 300, 54, { c: 1 }), P.line(300, 124, 300, 54, { c: 1, w: 3.4 }), P.line(55, 76, ...F, { c: 2, w: 1.8 }), P.line(55, 172, ...F, { c: 2, w: 4 }), P.line(F[0], F[1], 190, F[1] - (190 - F[0]) * Math.tan(th), { c: 2, dash: true, w: 1.4 }), P.text(37, 124, "d", { size: 16 }), P.text(205, 137, "L", { c: 1, size: 16 }), P.text(317, 90, "y", { c: 1, size: 16 }), P.text(88, 185, "extra", { c: 2, size: 13 }), P.dot(300, 54, "", { c: 1 })], "Small triangle at the two slits similar to the large triangle reaching the screen"); },
      cap: "The small triangle at the slits and the large one to the screen are similar.",
      ex: {
        q: R`Electrons of wavelength $50$ pm ($5\times10^{-11}$ m) meet slits $272$ nm ($2.72\times10^{-7}$ m) apart. The screen is $0.24$ m away. How far apart are the stripes?`,
        s: [R`Similar triangles: $\dfrac{y}{0.24} = \dfrac{5\times10^{-11}}{2.72\times10^{-7}}\approx1.84\times10^{-4}$.`, R`$y = 0.24\times1.84\times10^{-4}\approx4.4\times10^{-5}$ m, which is $44$ µm, about half the width of a hair.`, R`This wavelength and slit spacing were used in a 2013 experiment that recorded the electrons one by one.`],
        a: R`About $44$ µm`,
        v: () => { const d = 2.72e-7, L = 0.24, lam = 6.626e-34 / Math.sqrt(2 * 9.109e-31 * 600 * 1.602e-19); return [[lam, 5e-11], [5e-11 / d, 1.84e-4], [L * Math.tan(Math.asin(5e-11 / d)), 4.4e-5]]; },
      },
      src: [["Bach et al.: Controlled double-slit electron diffraction", "https://iopscience.iop.org/article/10.1088/1367-2630/15/3/033018"], ["OpenStax College Physics 2e, 27.3: Young's Double Slit Experiment", OS + "college-physics-2e/pages/27-3-youngs-double-slit-experiment"]],
    },
  ]);

  MQ.sci("algebra2", [
    {
      id: "balmer", title: "Identifying hydrogen's spectral lines", field: "quantum", uses: ["rational", "radicals"],
      tags: "quantum number bohr rydberg balmer energy level photon emission spectrum star nebula electron jump atom",
      sum: "Solve a rational equation to find which quantum jump made a color in the light of a glowing gas.",
      what: [
        R`Split the light of a hot gas with a prism and you see a few sharp colored lines. Each element has its own set. This is how we know what stars and gas clouds are made of. (In most starlight the lines are dark: cooler gas has absorbed those colors.)`,
        R`The electron in a hydrogen atom can only have energies $-\dfrac{13.6}{n^2}$ eV, where the **quantum number** $n$ is $1, 2, 3, \dots$. When it drops from level $n$ to level $m$, one photon carries off the difference: $$E = 13.6\left(\frac{1}{m^2} - \frac{1}{n^2}\right)\text{ eV}.$$`,
        R`A photon of wavelength $\lambda$ nanometers has energy $\dfrac{1240}{\lambda}$ eV. Visible hydrogen lines all end at $m = 2$. So measure $\lambda$, solve for $n$, and it must come out a whole number.`,
      ],
      fig: () => {
        const X = (l) => 24 + ((l - 380) / 310) * 292, ls = [[656.3, "3", 2], [486.1, "4", 1], [434.0, "5", 1], [410.2, "6", 1]];
        return fig.draw(340, 140, [P.rect(16, 30, 308, 56, { w: 1.4 }), P.text(204, 17, "fell from level", { size: 12 }), ...ls.flatMap(([l, n, c]) => [P.line(X(l), 30, X(l), 86, { c, w: 3.4 }), P.text(X(l), 17, n, { size: 12.5 }), P.text(X(l), 101, Math.round(l), { size: 11.5 })]), P.text(170, 126, "wavelength in nanometers", { size: 12.5 })], "Four visible hydrogen lines at 410, 434, 486 and 656 nanometers");
      },
      cap: "The four visible lines of hydrogen and the level each electron fell from.",
      ex: {
        q: R`A glowing gas cloud in space has a blue-green hydrogen line at $486.1$ nm. Which level did the electron fall from to reach level 2?`,
        s: [R`Photon energy: $E = \dfrac{1240}{486.1}\approx2.551$ eV.`, R`Solve $2.551 = 13.6\left(\dfrac14 - \dfrac{1}{n^2}\right)$. Divide: $\dfrac14 - \dfrac{1}{n^2} = 0.1876$.`, R`So $\dfrac{1}{n^2} = 0.0624$ and $n^2\approx16.0$.`, R`Only the positive root makes sense, so $n = 4$.`],
        a: R`Level $n = 4$`,
        v: () => { const E = 1239.84 / 486.1, k = 13.6057, lam = (n) => 1 / (1.09678e7 * (0.25 - 1 / n ** 2)) / 1e-9; return [[E, 2.551], [E / k, 0.1876], [1 / (0.25 - E / k), 16], [lam(3), 656.3], [lam(4), 486.1], [lam(5), 434], [lam(6), 410.2]]; },
      },
      src: [["OpenStax College Physics 2e, 30.3: Bohr's Theory of the Hydrogen Atom", OS + "college-physics-2e/pages/30-3-bohrs-theory-of-the-hydrogen-atom"], ["OpenStax Chemistry 2e, 6.2: The Bohr Model", OS + "chemistry-2e/pages/6-2-the-bohr-model"]],
    },
    {
      id: "ph", title: "The pH scale", field: "chem", uses: ["explog", "functions"],
      tags: "acid base alkaline hydrogen ion concentration logarithm lemon milk neutral",
      sum: "pH is a logarithm, so one step down the scale means ten times as many hydrogen ions.",
      what: [
        R`Acids release hydrogen ions into water, and the more there are, the more acidic it is. The amounts run from about $1$ mole per liter in strong acid to $10^{-14}$ in strong alkali. (A mole is a fixed, very large number of particles.) No ordinary scale shows such a range well.`,
        R`So chemists take a logarithm. With $[\text{H}^+]$ the hydrogen ion amount in moles per liter, $$\text{pH} = -\log_{10}[\text{H}^+].$$ The minus sign makes most values positive. The inverse function is $[\text{H}^+] = 10^{-\text{pH}}$.`,
        R`Logs turn ratios into differences. A gap of $k$ in pH is a factor of $10^k$ in hydrogen ions. Pure water at $25\,{}^\circ$C has pH $7$. (In strong solutions, ions get in each other's way and the formula needs a small correction.)`,
      ],
      fig: () => fig.numline(0, 14, [], [[2.3, "lemon"], [6.6, "milk", { dx: -10 }], [8.1, "sea", { dx: 8 }], [12.5, "bleach"]], { step: 1 }),
      cap: "Typical pH values. Each step to the left is ten times as acidic.",
      ex: {
        q: R`Lemon juice has $[\text{H}^+] = 0.005$ moles per liter. Find its pH. Milk has pH $6.6$. How many times as many hydrogen ions does lemon juice have?`,
        s: [R`$\text{pH} = -\log_{10}0.005 = 3 - \log_{10}5\approx3 - 0.70 = 2.30$.`, R`The gap is $6.6 - 2.3 = 4.3$.`, R`The ratio is $10^{4.3}\approx20{,}000$.`],
        a: R`pH about $2.3$, with about $20{,}000$ times as many ions as milk`,
        v: () => [[-Math.log(0.005) / Math.LN10, 2.3], [0.005 / 10 ** -6.6, 20000]],
      },
      src: [["OpenStax Chemistry 2e, 14.2: pH and pOH", OS + "chemistry-2e/pages/14-2-ph-and-poh"]],
    },
    {
      id: "kepler", title: "The length of a year on other planets", field: "space", uses: ["radicals", "functions"],
      tags: "kepler third law orbit period mars jupiter solar system planet distance sun exoplanet rational exponent",
      sum: "A planet's year is its distance from the Sun to the power three halves.",
      what: [
        R`Planets farther from the Sun take longer to go round, and not only because the trip is longer. They also move more slowly. In 1619 Johannes Kepler published the rule.`,
        R`Measure the year $T$ in Earth years and the average distance $a$ (half the long axis of the orbit) in astronomical units (AU), where the Earth is at $1$ AU. Then for everything that orbits the Sun, $$T^2 = a^3,\qquad\text{so}\qquad T = a^{3/2} = \sqrt{a^3}.$$ Newton later showed that this follows from gravity weakening with the square of the distance.`,
        R`The inverse function is $a = T^{2/3}$. Time how long something takes to go round, and you know how far out it is. Astronomers use the same rule, adjusted for the star's mass, for planets around other stars.`,
      ],
      fig: () => fig.plot({ x: [0, 6], y: [0, 14], step: [1, 2], fns: [{ f: (x) => x ** 1.5, c: 1 }], pts: [[1, 1, "Earth", { dx: 24, dy: 6 }], [1.524, 1.881, "Mars", { dx: 26, dy: 2 }], [5.203, 11.87, "Jupiter", { dx: -32 }]], labels: [[3.6, 0.9, "distance a (AU)", { size: 12 }], [1.1, 13.2, "T (years)", { size: 12 }]], alt: "Graph of year length against distance with Earth, Mars and Jupiter on it" }),
      cap: R`The curve $T = a^{3/2}$ passes through every planet.`,
      ex: {
        q: R`Mars is $1.524$ AU from the Sun. How long is its year? An asteroid goes round every $8$ years. What is its average distance?`,
        s: [R`$T = 1.524^{3/2} = \sqrt{1.524^3} = \sqrt{3.540}\approx1.88$ years.`, R`For the asteroid, $a = 8^{2/3} = \left(\sqrt[3]{8}\right)^2 = 4$ AU.`],
        a: R`About $1.88$ Earth years, and $4$ AU`,
        v: () => { const G = 6.6743e-11, M = 1.9885e30, AU = 1.495979e11, yr = 365.25 * 86400, T = (a) => (2 * Math.PI * Math.sqrt((a * AU) ** 3 / (G * M))) / yr; return [[1.524 ** 3, 3.54], [T(1.524), 1.88], [T(4), 8], [T(5.203), 11.87]]; },
      },
      src: [["OpenStax Astronomy 2e, 3.1: The Laws of Planetary Motion", OS + "astronomy-2e/pages/3-1-the-laws-of-planetary-motion"]],
    },
    {
      id: "lens", title: "Where a lens forms its image", field: "waves", uses: ["rational"],
      tags: "camera focus focal length thin lens equation optics glasses eye magnifying projector image distance",
      sum: "A camera focuses by solving an equation with three reciprocals in it.",
      what: [
        R`A lens bends light so that rays from one point of an object meet again at one point behind it. Put a screen or a camera sensor there and you get a sharp picture. Anywhere else it is blurred.`,
        R`Let the object be at distance $p$ in front of the lens and the image at distance $q$ behind it. For a thin lens with **focal length** $f$, $$\frac1p + \frac1q = \frac1f.$$ The focal length is where very distant objects come to focus: when $p$ is huge, $\frac1p$ is nearly $0$ and $q$ is nearly $f$.`,
        R`Solving gives the rational function $q = \dfrac{fp}{p - f}$. It has a vertical asymptote at $p = f$. Rays from an object there leave the lens parallel and never meet. The rule holds for thin lenses and rays near the middle.`,
      ],
      fig: () => fig.draw(340, 198, [P.line(8, 90, 332, 90, { w: 1.3 }), P.ellipse(170, 90, 9, 70, { c: 3, fill: true }), P.arrow(38, 90, 38, 36, { c: 1, w: 3 }), P.line(38, 36, 170, 36, { c: 2, w: 1.5 }), P.line(170, 36, 290, 146.5, { c: 2, w: 1.5 }), P.line(38, 36, 290, 139.1, { c: 2, w: 1.5 }), P.arrow(275.6, 90, 275.6, 133.2, { c: 1, w: 3 }), P.dot(228.7, 90, "", { r: 3 }), P.text(242, 76, "focus", { size: 12 }), P.line(38, 172, 168, 172, { w: 1.3 }), P.line(38, 167, 38, 177), P.line(170, 167, 170, 177), P.line(275.6, 167, 275.6, 177), P.line(172, 172, 275.6, 172, { w: 1.3 }), P.text(104, 184, "p", { size: 16 }), P.text(222, 184, "q", { size: 16 }), P.text(38, 24, "object", { size: 12.5 }), P.text(304, 112, "image", { size: 12.5 })], "Two rays from the top of an object crossing behind a lens to form an upside-down image"),
      cap: "Two rays from the tip of the object meet at the tip of the image, which is upside down.",
      ex: {
        q: R`A camera lens has $f = 50$ mm. Where is the image of a person $2$ m away? How far must the lens move from its setting for very distant objects?`,
        s: [R`In millimeters, $\dfrac1q = \dfrac{1}{50} - \dfrac{1}{2000} = \dfrac{40 - 1}{2000} = \dfrac{39}{2000}$.`, R`$q = \dfrac{2000}{39}\approx51.3$ mm.`, R`For very distant objects $q = 50$ mm, so the lens moves about $1.3$ mm outward.`],
        a: R`$51.3$ mm behind the lens, so it moves about $1.3$ mm`,
        v: () => { const q = (50 * 2000) / (2000 - 50); return [[q, 51.3], [1 / 2000 + 1 / 51.282, 1 / 50], [q - 50, 1.3, 0.02]]; },
      },
      src: [["OpenStax College Physics 2e, 25.6: Image Formation by Lenses", OS + "college-physics-2e/pages/25-6-image-formation-by-lenses"]],
    },
    {
      id: "steady-state", title: "How repeated doses of a drug build up", field: "medicine", uses: ["sequences", "explog"],
      tags: "pharmacology half-life steady state geometric series pills dosage accumulation blood concentration pharmacokinetics",
      sum: "The amount of a drug in the body is a geometric series, and its sum is the level it settles at.",
      what: [
        R`Take a tablet every eight hours and some of the last one is still in you when you take the next. The level builds up. It doesn't grow forever, and doctors need to know where it stops.`,
        R`Many drugs leave the body at a rate proportional to the amount present, so the same fraction $r$ is left after each gap between doses. If the half-life is $h$ and the gap is $g$, then $r = \left(\frac12\right)^{g/h}$. Just after dose $n$, the doses of size $D$ add to $$D + Dr + Dr^2 + \cdots + Dr^{n-1} = D\,\frac{1 - r^n}{1 - r}.$$`,
        R`Since $r < 1$, this approaches $\dfrac{D}{1 - r}$, called the **steady state**. Doctors choose $D$ and the gap to keep the highs safe and the lows still useful. The model treats each dose as absorbed at once.`,
      ],
      fig: () => fig.plot({ x: [0, 42], y: [0, 800], step: [8, 200], fns: [{ f: (t) => { let s = 0; for (let k = 0; k <= t / 8 + 1e-9; k++) s += 500 * 0.5 ** ((t - 8 * k) / 4); return s; }, c: 1 }, { f: () => 2000 / 3, c: 2, dash: true, w: 1.6 }], labels: [[27, 730, "667 mg", { c: 2, size: 12.5 }], [30, 60, "hours", { size: 12 }]], alt: "Drug amount rising at each dose and falling between, settling to a steady pattern" }),
      cap: "Amount in the body, in mg. The peaks close in on the sum of the infinite series.",
      ex: {
        q: R`A drug has a half-life of $4$ hours. A patient takes $500$ mg every $8$ hours. How much is in the body just after the third dose, and in the long run?`,
        s: [R`Each gap is two half-lives, so $r = \left(\frac12\right)^2 = \frac14$.`, R`After the third dose: $500\left(1 + \frac14 + \frac{1}{16}\right) = 500\times1.3125 = 656$ mg.`, R`In the long run: $\dfrac{500}{1 - \frac14} = \dfrac{500}{0.75}\approx667$ mg just after a dose, falling to $667 - 500 = 167$ mg just before the next.`],
        a: R`About $656$ mg, settling at peaks of about $667$ mg`,
        v: () => { let x = 0, third; for (let k = 1; k <= 40; k++) { x = x * 0.25 + 500; if (k === 3) third = x; } return [[third, 656], [x, 667], [x / 4, 167]]; },
      },
      src: [["University of Lausanne: Repeated Administration", "https://sepia2.unil.ch/pharmacology/profiles/repeated-administration/"], ["StatPearls: Elimination Half-Life of Drugs", "https://www.ncbi.nlm.nih.gov/books/NBK554498/"]],
    },
  ]);

  MQ.sci("trig", [
    {
      id: "parallax", title: "Distances to the nearest stars", field: "space", uses: ["righttri", "radians"],
      tags: "parallax parsec arcsecond proxima centauri gaia hipparcos astronomical unit earth orbit astronomy",
      sum: "Nearby stars shift as the Earth moves, and one thin right triangle gives their distance.",
      what: [
        R`Hold up a finger and look at it with one eye and then the other. It jumps against the background. Nearby stars do the same against far ones when we look in January and again in July, from opposite sides of the Earth's orbit.`,
        R`Half of that shift is the **parallax** angle $p$. The Sun, the Earth and the star make a right triangle. The short leg is the Earth-Sun distance, $1$ AU (about $150$ million km), and $p$ is the angle at the star: $$\tan p = \frac{1\text{ AU}}{d}.$$`,
        R`The angles are tiny, less than one arcsecond, which is $\frac{1}{3600}$ of a degree. For such small angles $\tan p$ is almost exactly $p$ in radians, so $d\approx\dfrac1p$ AU. Astronomers name the distance with $p = 1$ arcsecond a **parsec**, and then $d = \dfrac1p$ in parsecs.`,
      ],
      fig: () => fig.draw(340, 190, [P.ellipse(58, 95, 18, 62, { w: 1.4, dash: true }), P.line(58, 33, 310, 95, { c: 1 }), P.line(58, 157, 310, 95, { c: 1, dash: true, w: 1.5 }), P.line(58, 95, 310, 95, { c: 0, w: 1.6 }), P.line(58, 95, 58, 33, { c: 2, w: 3 }), P.arc(310, 95, 72, 166, 180, { c: 3 }), P.text(224, 84, "p", { c: 3, size: 15 }), P.text(184, 111, "d", { size: 16 }), P.text(92, 68, "1 AU", { c: 2, size: 12.5 }), P.dot(58, 95, "", { c: 2, r: 7 }), P.text(26, 96, "Sun", { size: 12.5 }), P.dot(58, 33, "", { c: 1 }), P.text(58, 17, "Earth, January", { size: 12.5 }), P.dot(58, 157, "", { c: 1 }), P.text(58, 175, "Earth, July", { size: 12.5 }), P.dot(310, 95, "", { c: 2, r: 5 }), P.text(312, 114, "star", { size: 12.5 })], "Right triangle joining the Earth, the Sun and a star"),
      cap: "The real triangle is far thinner: for the nearest star, over 268,000 times as long as it is wide.",
      ex: {
        q: R`Proxima Centauri has $p = 0.768$ arcseconds. Find its distance in AU and in light-years. A light-year is about $63{,}240$ AU.`,
        s: [R`In radians: $p = \dfrac{0.768}{3600}\cdot\dfrac{\pi}{180}\approx3.723\times10^{-6}$.`, R`$d = \dfrac{1}{\tan p}\approx\dfrac{1}{3.723\times10^{-6}}\approx268{,}600$ AU.`, R`$268{,}600\div63{,}240\approx4.25$ light-years. The shortcut agrees: $\dfrac{1}{0.768} = 1.30$ parsecs.`],
        a: R`About $268{,}600$ AU, or $4.25$ light-years`,
        v: () => { const p = rad(0.768 / 3600); return [[p, 3.723e-6, 0.001], [1 / Math.tan(p), 268600, 0.001], [1 / Math.tan(p) / 63240, 4.25], [1 / Math.tan(p) / 206265, 1.3]]; },
      },
      src: [["OpenStax Astronomy 2e, 19.2: Surveying the Stars", OS + "astronomy-2e/pages/19-2-surveying-the-stars"]],
    },
    {
      id: "polarizer", title: "Photons at a polarizing filter", field: "quantum", uses: ["unitcircle", "identities"],
      tags: "quantum polarization malus law probability photon sunglasses three polarizers measurement cosine squared",
      sum: "The chance that a photon gets through a filter is the squared cosine of an angle.",
      what: [
        R`Light has a direction of vibration across its path, called its **polarization**. A filter like those in some sunglasses passes light along one direction. A single photon can't be split, so it either gets through or it doesn't, at random.`,
        R`Describe the photon by a point on the unit circle at the angle $\theta$ between its direction and the filter's: $(\cos\theta, \sin\theta)$. Quantum mechanics says that the chance of passing is the first coordinate squared: $$P = \cos^2\theta.$$ The chance of being stopped is $\sin^2\theta$, and the Pythagorean identity makes them add to $1$.`,
        R`A photon that passes comes out with the *filter's* direction. So crossed filters, at $90^\circ$, stop everything, yet slipping a third one between them at a slant lets some light through. (Real filters also absorb a little.)`,
      ],
      fig: () => { const t = rad(35), c = Math.cos(t), s = Math.sin(t); return fig.plot({ x: [-0.35, 1.45], y: [-0.22, 1.15], equal: true, nonum: true, step: [0.5, 0.5], par: [{ x: (u) => Math.cos(u), y: (u) => Math.sin(u), t: [-0.22, 1.9], c: 0 }], segs: [[0, 0, c, 0, { c: 1, w: 4 }], [c, 0, c, s, { c: 3, w: 2 }], [0, 0, c, s, { c: 2, arrow: true, w: 2.4 }]], labels: [[0.42, -0.1, "cos θ", { c: 1 }], [0.7, 0.2, "sin θ", { c: 3 }], [0.25, 0.08, "θ", { c: 2 }], [1.06, 0.68, "photon", { c: 2, size: 12.5 }], [1.22, -0.1, "filter", { size: 12.5 }]], alt: "Unit vector for the photon with its cosine along the filter direction" }); },
      cap: R`The bold part, squared, is the chance of getting through.`,
      ex: {
        q: R`A photon has just passed a vertical filter. Find its chance of passing a horizontal one. Then find the chance when a filter at $45^\circ$ is put between them.`,
        s: [R`Directly: $\cos^2 90^\circ = 0$. No photon gets through.`, R`With the middle filter, the first step is $\cos^2 45^\circ = \left(\frac{\sqrt2}{2}\right)^2 = \frac12$. The photon now points at $45^\circ$.`, R`It is $45^\circ$ from horizontal, so the last step is $\frac12$ again.`, R`Together: $\frac12\cdot\frac12 = \frac14$.`],
        a: R`$0$ without the middle filter, and $\frac14$ with it`,
        v: () => { const c2 = (d) => (1 + Math.cos(rad(2 * d))) / 2; return [[c2(45), 0.5], [c2(45) * c2(45), 0.25], [1 + c2(90), 1]]; },
      },
      src: [["OpenStax College Physics 2e, 27.8: Polarization", OS + "college-physics-2e/pages/27-8-polarization"], ["University of Illinois: Two-State Systems (PDF)", "https://courses.grainger.illinois.edu/PHYS214/su2022/unit12.pdf"]],
    },
    {
      id: "fiber", title: "Light trapped in a glass fiber", field: "waves", uses: ["equations", "righttri"],
      tags: "snell law refraction total internal reflection critical angle fiber optic cable internet index",
      sum: "When Snell's law asks for a sine above 1, light can't escape, and that carries the internet.",
      what: [
        R`Light slows down in glass and water. The **index** $n$ says by how much: in glass with $n = 1.5$ it goes $1.5$ times slower than in empty space. Crossing from one material to another, it bends.`,
        R`Measure the angles from the line at right angles to the surface. **Snell's law** says $$n_1\sin\theta_1 = n_2\sin\theta_2.$$ Going from a larger $n$ to a smaller one, $\sin\theta_2 = \dfrac{n_1}{n_2}\sin\theta_1$ is larger than $\sin\theta_1$, so the ray bends away from that line.`,
        R`But a sine can't be more than $1$. If $\sin\theta_1 > \dfrac{n_2}{n_1}$, the equation has no solution. No ray gets out and all the light reflects. An optical fiber is a glass core inside glass of slightly smaller $n$, so light that enters nearly along it is trapped for many kilometers.`,
      ],
      fig: () => { const pts = [[14, 128], [66, 148], [170, 108], [274, 148], [326, 128]].map(([x, y]) => [x, y === 108 ? 52 : y === 148 ? 148 : 100]); return fig.draw(340, 200, [P.rect(14, 20, 312, 32, { c: 3, fill: true, w: 1.2 }), P.rect(14, 148, 312, 32, { c: 3, fill: true, w: 1.2 }), P.poly(pts, { open: true, c: 1, w: 2.6 }), P.head(274, 148, 326, 100, { c: 1 }), P.line(170, 52, 170, 116, { dash: true, w: 1.4 }), P.arc(170, 52, 30, 222.7, 270, { c: 2 }), P.text(155, 99, "θ", { c: 2, size: 15 }), P.text(170, 36, "outer glass, smaller n", { size: 12.5 }), P.text(250, 72, "core, larger n", { size: 12.5 })], "A ray bouncing along inside the core of an optical fiber"); },
      cap: "Every bounce is at the same angle, so if one is trapped they all are. Real angles are much nearer 90°.",
      ex: {
        q: R`Find the smallest angle of total reflection for a fiber with core $n_1 = 1.48$ and outer glass $n_2 = 1.46$, and for water ($1.33$) to air ($1.00$).`,
        s: [R`At the limit $\theta_2 = 90^\circ$ and $\sin\theta_2 = 1$, so $\sin\theta_1 = \dfrac{n_2}{n_1}$.`, R`Fiber: $\sin\theta_1 = \dfrac{1.46}{1.48}\approx0.9865$, so $\theta_1\approx80.6^\circ$. Light must run within about $9.4^\circ$ of the fiber's direction.`, R`Water: $\sin\theta_1 = \dfrac{1}{1.33}\approx0.752$, so $\theta_1\approx48.8^\circ$.`],
        a: R`$80.6^\circ$ for the fiber and $48.8^\circ$ for water`,
        v: () => { const c = (a, b) => (Math.atan2(b, Math.sqrt(a * a - b * b)) * 180) / Math.PI; return [[1.46 / 1.48, 0.9865], [c(1.48, 1.46), 80.6, 0.001], [90 - c(1.48, 1.46), 9.4], [1 / 1.33, 0.752], [c(1.33, 1), 48.8, 0.002]]; },
      },
      src: [["OpenStax College Physics 2e, 25.4: Total Internal Reflection", OS + "college-physics-2e/pages/25-4-total-internal-reflection"]],
    },
    {
      id: "tides", title: "Spring tides and neap tides", field: "earth", uses: ["identities", "graphs"],
      tags: "ocean moon sun beats tidal prediction harmonic constituents coast high tide sum of cosines lunar",
      sum: "Two cosine waves with slightly different periods drift in and out of step every two weeks.",
      what: [
        R`In the simplest picture, the Moon pulls the sea into bulges. As the Earth turns, the water at a coast rises and falls every $12.42$ hours. The Sun does the same with period $12.00$ hours and a weaker pull. The tide is roughly the sum: $$h = M\cos\frac{2\pi t}{12.42} + S\cos\frac{2\pi t}{12}.$$`,
        R`The two drift in and out of step. If the sizes were equal, an identity shows the result at once: $$\cos A + \cos B = 2\cos\tfrac{A - B}{2}\cos\tfrac{A + B}{2}.$$ The second factor is the ordinary tide. The first changes slowly and sets its size.`,
        R`In step, the tides are large: **spring tides**, near new and full moon. Out of step, they are small: **neap tides**. Real tide tables add dozens of such cosines, with sizes and shifts fitted to each harbor.`,
      ],
      fig: () => { const pts = []; for (let k = 0; k <= 900; k++) { const t = (k / 900) * 720; pts.push([20 + (k / 900) * 306, 88 - 42 * (Math.cos((2 * Math.PI * t) / 12.42) + 0.4 * Math.cos((2 * Math.PI * t) / 12))]); } return fig.draw(340, 190, [P.line(20, 88, 330, 88, { w: 1.2 }), P.poly(pts, { open: true, c: 1, w: 1.3 }), ...[[0, "0"], [10, "10"], [20, "20"], [30, "30 days"]].map(([d, s]) => P.line(20 + d * 10.2, 153, 20 + d * 10.2, 159, {}) + P.text(Math.min(20 + d * 10.2, 312), 172, s, { size: 12 })), P.line(20, 156, 330, 156, { w: 1.2 }), P.text(95, 22, "neap", { c: 2, size: 13 }), P.text(171, 12, "spring", { c: 2, size: 13 }), P.text(246, 22, "neap", { c: 2, size: 13 })], "A month of tides whose height swells and shrinks twice"); },
      cap: "Sum of a Moon tide and a Sun tide 0.4 times its size.",
      ex: {
        q: R`At a harbor the Moon tide has amplitude $1.0$ m and the Sun tide $0.4$ m. Find the amplitude at spring and at neap tide, and the number of days from one spring tide to the next.`,
        s: [R`In step the peaks add: $1.0 + 0.4 = 1.4$ m. Out of step they subtract: $1.0 - 0.4 = 0.6$ m.`, R`They are in step again when the angles differ by a full turn: $\dfrac{2\pi t}{12} - \dfrac{2\pi t}{12.42} = 2\pi$.`, R`So $t = \dfrac{1}{\frac{1}{12} - \frac{1}{12.42}} = \dfrac{12\times12.42}{0.42}\approx354.9$ hours, which is about $14.8$ days.`],
        a: R`$1.4$ m and $0.6$ m, with $14.8$ days between spring tides`,
        v: () => { const h = (t) => Math.cos((2 * Math.PI * t) / 12.42) + 0.4 * Math.cos((2 * Math.PI * t) / 12), top = (a) => { let m = 0; for (let t = a; t < a + 12.5; t += 0.01) m = Math.max(m, h(t)); return m; }; return [[top(348.6), 1.4], [top(171.2), 0.6], [(12 * 12.42) / 0.42, 354.9, 0.001], [354.857 / 24, 14.8]]; },
      },
      src: [["NOAA: Tidal Variations", "https://oceanservice.noaa.gov/education/tutorial_tides/tides06_variations.html"], ["NOAA Tides and Currents: Harmonic constituents at The Battery", "https://tidesandcurrents.noaa.gov/harcon.html?id=8518750"]],
    },
    {
      id: "water-shape", title: "The shape of a water molecule", field: "chem", uses: ["laws"],
      tags: "bond angle bond length law of cosines h2o hydrogen oxygen geometry polar molecular structure",
      sum: "Two bond lengths and an angle fix a molecule, and the law of cosines gives the last distance.",
      what: [
        R`A water molecule is one oxygen atom with two hydrogen atoms attached. It is bent, not straight. That gives it a negative end and a positive end, so it dissolves salt and its molecules stick together.`,
        R`Chemists describe a shape by **bond lengths** and **bond angles**. In water each O-H bond is about $0.958$ Å long. (An ångström, Å, is $10^{-10}$ m.) The angle between the bonds is about $104.5^\circ$.`,
        R`The two hydrogens aren't joined, but their distance $x$ shows up in experiments that scatter neutrons. Two sides and the angle between them are known, so use the law of cosines: $$x^2 = b^2 + b^2 - 2b^2\cos\theta.$$ Atoms in a real molecule vibrate, so these are lengths at the resting position.`,
      ],
      fig: () => { const t = rad(52.25), L = 118, H = [[170 - L * Math.sin(t), 46 + L * Math.cos(t)], [170 + L * Math.sin(t), 46 + L * Math.cos(t)]]; return fig.draw(340, 180, [...[-1, 1].map((s) => P.line(170 + s * 24 * Math.sin(t), 46 + 24 * Math.cos(t), 170 + s * (L - 16) * Math.sin(t), 46 + (L - 16) * Math.cos(t), { c: 1, w: 4 })), P.line(H[0][0] + 16, H[0][1], H[1][0] - 16, H[1][1], { c: 2, dash: true }), P.arc(170, 46, 42, 217.75, 322.25, {}), P.circle(170, 46, 24, { c: 2, fill: true }), P.circle(...H[0], 16, { c: 1, fill: true }), P.circle(...H[1], 16, { c: 1, fill: true }), P.text(170, 47, "O", {}), P.text(H[0][0], H[0][1] + 1, "H", {}), P.text(H[1][0], H[1][1] + 1, "H", {}), P.text(170, 101, "104.5°", { size: 13 }), P.text(94, 72, "0.958", { c: 1, size: 13 }), P.text(246, 72, "0.958", { c: 1, size: 13 }), P.text(170, 136, "x", { c: 2, size: 16 })], "Bent water molecule with bond lengths, bond angle and the distance between hydrogens"); },
      cap: "Lengths in ångströms.",
      ex: {
        q: R`Find the distance between the two hydrogen atoms. How far apart would they be if the molecule were straight?`,
        s: [R`$x^2 = 2(0.958)^2\left(1 - \cos104.5^\circ\right) = 1.8355\times(1 + 0.2504)\approx2.295$.`, R`$x\approx1.515$ Å.`, R`If straight, $\theta = 180^\circ$ and $x = 2\times0.958 = 1.916$ Å.`],
        a: R`About $1.515$ Å, against $1.916$ Å if straight`,
        v: () => [[2 * 0.958 ** 2, 1.8355, 0.001], [Math.cos(rad(104.5)), -0.2504, 0.001], [(2 * 0.958 * Math.sin(rad(52.25))) ** 2, 2.295, 0.001], [2 * 0.958 * Math.sin(rad(52.25)), 1.515, 0.001], [2 * 0.958, 1.916]],
      },
      src: [["NIST: Experimental data for water", "https://cccbdb.nist.gov/exp2x.asp?casno=7732185"], ["OpenStax Chemistry 2e, 7.6: Molecular Structure and Polarity", OS + "chemistry-2e/pages/7-6-molecular-structure-and-polarity"]],
    },
  ]);

  MQ.sci("precalc", [
    {
      id: "halley", title: "The orbit of Halley's comet", field: "space", uses: ["conics", "polar"],
      tags: "ellipse focus eccentricity kepler first law perihelion aphelion gravity newton planet comet solar system",
      sum: "Orbits are conic sections with the Sun at a focus, and one polar equation covers them all.",
      what: [
        R`Newton showed that anything moving under the gravity of one heavy body follows a conic section. Planets and many comets follow ellipses. A visitor moving too fast to be held follows a hyperbola and never returns.`,
        R`The Sun sits at a **focus**, not at the center. Put the origin there and the path in polar coordinates is $$r = \frac{a(1 - e^2)}{1 + e\cos\theta}.$$ For an ellipse, $a$ is half the long axis and $e$ is the **eccentricity**: $0$ for a circle, near $1$ for a long thin ellipse. The angle $\theta$ is measured from the nearest point.`,
        R`The Earth has $e = 0.017$, almost a circle. Halley's comet has $e = 0.967$. It dips inside the orbit of Venus and then goes out beyond Neptune. Small tugs from the planets, ignored here, shift each return a little.`,
      ],
      fig: () => { const a = 17.83, e = 0.967, b = a * Math.sqrt(1 - e * e); return fig.plot({ x: [-37, 4], y: [-8, 8], equal: true, nonum: true, step: [10, 10], noaxes: true, par: [{ x: (t) => -a * e + a * Math.cos(t), y: (t) => b * Math.sin(t), t: [0, 2 * Math.PI], c: 1 }, { x: (t) => Math.cos(t), y: (t) => Math.sin(t), t: [0, 2 * Math.PI], c: 3 }], pts: [[0, 0, "", { r: 3.2 }]], labels: [[1.4, 2.6, "Sun", { c: 2, size: 12.5 }], [-26, 1.2, "comet", { c: 1, size: 13 }], [1.5, -6.2, "Earth's orbit", { c: 3, size: 12, anchor: "end" }]], alt: "Long thin ellipse of Halley's comet with the Sun near one end" }); },
      cap: "To scale. The Sun is at one focus, and the small circle is the orbit of the Earth.",
      ex: {
        q: R`Halley's comet has $a = 17.83$ AU and $e = 0.967$. (The Earth is $1$ AU from the Sun.) Find its nearest and farthest distances from the Sun.`,
        s: [R`Nearest is $\theta = 0$: $r = \dfrac{a(1 - e^2)}{1 + e} = a(1 - e) = 17.83\times0.033\approx0.588$ AU.`, R`Farthest is $\theta = \pi$: $r = a(1 + e) = 17.83\times1.967\approx35.1$ AU.`, R`At $\theta = \frac\pi2$, $r = a(1 - e^2)\approx1.16$ AU, so it crosses near the Earth's distance about a quarter turn from its nearest point.`],
        a: R`$0.588$ AU and $35.1$ AU`,
        v: () => { const r = (t) => (17.83 * (1 - 0.967 ** 2)) / (1 + 0.967 * Math.cos(t)); return [[r(0), 0.588], [r(Math.PI), 35.1], [r(Math.PI / 2), 1.16]]; },
      },
      src: [["OpenStax Astronomy 2e, 3.4: Orbits in the Solar System", OS + "astronomy-2e/pages/3-4-orbits-in-the-solar-system"], ["NASA: 1P/Halley", "https://science.nasa.gov/solar-system/comets/1p-halley/"]],
    },
    {
      id: "hadamard", title: "Changing one qubit with a 2 by 2 matrix", field: "quantum", uses: ["matrices", "vectors"],
      tags: "quantum computing hadamard gate superposition unit vector measurement probability quantum computer state",
      sum: "A qubit is a unit vector, a quantum gate is a matrix, and squares of entries are chances.",
      what: [
        R`A **qubit** is the memory cell of a quantum computer, for example one trapped atom. Measure it and you get $0$ or $1$. Before that, its state can be written as a vector $\begin{pmatrix}a\\b\end{pmatrix}$ of length $1$. The chance of reading $0$ is $a^2$ and of reading $1$ is $b^2$.`,
        R`Length $1$ means $a^2 + b^2 = 1$, so the chances add up properly. A program step, or **gate**, is a matrix that keeps the length. The best known is the Hadamard gate $$H = \frac{1}{\sqrt2}\begin{pmatrix}1 & 1\\ 1 & -1\end{pmatrix}.$$`,
        R`$H$ turns a sure $0$ into an even chance of $0$ or $1$. The minus sign is what sets this apart from tossing coins: parts of a state can cancel, and quantum programs use that. In general $a$ and $b$ are complex numbers and the chances are $|a|^2$ and $|b|^2$. Real numbers are enough here.`,
      ],
      fig: () => { const k = Math.SQRT1_2; return fig.plot({ x: [-0.45, 1.5], y: [-0.25, 1.15], equal: true, nonum: true, step: [0.5, 0.5], par: [{ x: (t) => Math.cos(t), y: (t) => Math.sin(t), t: [-0.25, 2], c: 0 }], segs: [[0, 0, 1, 0, { c: 1, arrow: true, w: 2.6 }], [0, 0, k, k, { c: 2, arrow: true, w: 2.6 }]], labels: [[1.22, 0.1, "sure 0", { c: 1, size: 13 }], [0.17, 1.08, "sure 1", { size: 13, anchor: "start" }], [1.02, 0.8, "after H", { c: 2, size: 13 }]], alt: "State vector along the first axis moved to 45 degrees by the Hadamard gate" }); },
      cap: "One H takes the sure 0 to the vector halfway between 0 and 1.",
      ex: {
        q: R`Start from $\begin{pmatrix}1\\0\end{pmatrix}$. What are the chances after one $H$? What happens after a second $H$?`,
        s: [R`$H\begin{pmatrix}1\\0\end{pmatrix} = \dfrac{1}{\sqrt2}\begin{pmatrix}1\\1\end{pmatrix}$. Each chance is $\left(\frac{1}{\sqrt2}\right)^2 = \frac12$.`, R`Again: $\dfrac{1}{\sqrt2}\cdot\dfrac{1}{\sqrt2}\begin{pmatrix}1 + 1\\ 1 - 1\end{pmatrix} = \begin{pmatrix}1\\0\end{pmatrix}$.`, R`The second entry cancels and the qubit reads $0$ for certain. Two tosses of a coin could never undo each other like this.`],
        a: R`$\frac12$ each after one $H$. After two, it is certainly $0$`,
        v: () => { const H = ([a, b]) => [(a + b) / Math.SQRT2, (a - b) / Math.SQRT2], u = H([1, 0]), w = H(u); return [[u[0] ** 2, 0.5], [u[1] ** 2, 0.5], [w[0] ** 2, 1], [1 + w[1] ** 2, 1]]; },
      },
      src: [["IBM Quantum Learning: Quantum information (single systems)", "https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information"]],
    },
    {
      id: "enzyme", title: "Why enzymes have a top speed", field: "bio", uses: ["ratgraphs", "limitsintro"],
      tags: "michaelis menten kinetics saturation substrate km vmax asymptote biochemistry protein catalyst",
      sum: "An enzyme's rate is a rational function whose horizontal asymptote is its fastest speed.",
      what: [
        R`**Enzymes** are proteins that speed up reactions in living cells. Each one grabs a molecule, its *substrate*, changes it and lets it go. Add more substrate and the reaction speeds up, but less and less. Once every enzyme is busy, more can't help.`,
        R`With $s$ the amount of substrate, the rate is well described by the Michaelis-Menten formula $$v(s) = \frac{V s}{K + s}.$$ For large $s$ the $K$ hardly matters, so $v(s)\to V$. The horizontal asymptote $V$ is the top speed.`,
        R`Putting $s = K$ gives $v = \frac V2$, so $K$ is the amount of substrate that gives half speed. A small $K$ often means the enzyme grips well. Drug designers measure how a drug changes $V$ and $K$ for clues to where it attaches. The formula is for steady conditions with one substrate.`,
      ],
      fig: () => fig.plot({ x: [0, 22], y: [0, 120], step: [4, 20], fns: [{ f: (s) => (100 * s) / (2 + s), c: 1 }, { f: () => 100, c: 2, dash: true, w: 1.7 }], segs: [[2, 0, 2, 50, { c: 3, dash: true, w: 1.5 }]], pts: [[2, 50, "half speed at s = K", { c: 3, dx: 74, dy: 4 }]], labels: [[15, 109, "top speed V", { c: 2, size: 13 }], [15, 8, "substrate s", { size: 12.5 }]], alt: "Enzyme rate rising and flattening toward its top speed" }),
      cap: R`$V = 100$ and $K = 2$, as in the example.`,
      ex: {
        q: R`An enzyme has $V = 100$ units per second and $K = 2$ millimoles per liter. How much substrate gives $90\%$ of top speed? And $99\%$?`,
        s: [R`Solve $\dfrac{100s}{2 + s} = 90$: $100s = 180 + 90s$, so $s = 18$.`, R`For $99$: $100s = 198 + 99s$, so $s = 198$.`, R`The last few percent cost a lot: going from $90\%$ to $99\%$ takes $11$ times as much substrate.`],
        a: R`$18$ and $198$ millimoles per liter`,
        v: () => { const v = (s) => (100 * s) / (2 + s); return [[v(18), 90, 1e-9], [v(198), 99, 1e-9], [198 / 18, 11], [v(2), 50]]; },
      },
      src: [["OpenStax Biology 2e, 6.5: Enzymes", OS + "biology-2e/pages/6-5-enzymes"], ["LibreTexts Chemistry: Michaelis-Menten Kinetics", "https://chem.libretexts.org/Bookshelves/Biological_Chemistry/Supplemental_Modules_(Biological_Chemistry)/Enzymes/Enzymatic_Kinetics/Michaelis-Menten_Kinetics"]],
    },
    {
      id: "decibels", title: "Loudness in decibels", field: "waves", uses: ["explogeq", "transform"],
      tags: "sound level intensity hearing noise logarithm db acoustics ear inverse square",
      sum: "A log scale squeezes the ear's range into 0 to 120, and turns multiplying into shifting.",
      what: [
        R`Sound carries power through the air. The power through each square meter is its **intensity** $I$. The faintest sound most people hear has $I_0 = 10^{-12}$ watts per square meter. A painful one has about $1$. That is a factor of a trillion.`,
        R`The sound level in decibels (dB) is $$L = 10\log_{10}\frac{I}{I_0}.$$ Multiply $I$ by $k$ and the log rule adds $10\log_{10}k$ to $L$. So scaling the input of this function only *shifts* its graph up or down.`,
        R`In open air, sound spreads over a sphere, so $I$ is proportional to $\dfrac{1}{r^2}$ at distance $r$. Every doubling of distance divides $I$ by $4$ and takes off the same $6$ dB, however loud the source. Indoors, echoes make the drop smaller.`,
      ],
      fig: () => fig.plot({ x: [0, 17], y: [50, 96], step: [2, 10], fns: [{ f: (r) => 90 - 20 * Math.log10(r), c: 1, from: 0.6 }], pts: [[1, 90, "90", { dx: 15, dy: -6 }], [2, 84, "84", { dx: 14, dy: -7 }], [4, 78, "78", { dx: 10 }], [8, 72, "72", { dx: 8 }], [16, 66, "66", { dx: 0 }]].map(([x, y, l, o]) => [x, +(90 - 20 * Math.log10(x)).toFixed(2), l, o]), labels: [[10, 53.5, "distance (m)", { size: 12.5 }]], alt: "Sound level falling by six decibels at each doubling of distance" }),
      cap: "Level in dB of a saw that gives 90 dB at 1 m.",
      ex: {
        q: R`A saw gives $90$ dB at $1$ m. What is the level at $4$ m? At what distance does it drop to $60$ dB? What do two such saws together give at $1$ m?`,
        s: [R`At $4$ m, $I$ is divided by $16$, and $10\log_{10}16\approx12$. So $L\approx90 - 12 = 78$ dB.`, R`For $60$ dB we lose $30$: $10\log_{10}r^2 = 30$, so $r^2 = 1000$ and $r\approx31.6$ m.`, R`Two saws double $I$: $90 + 10\log_{10}2\approx93$ dB, not $180$.`],
        a: R`$78$ dB, $31.6$ m, and $93$ dB`,
        v: () => { const I = 1e-12 * 10 ** 9, L = (i) => (10 * Math.log(i / 1e-12)) / Math.LN10; return [[L(I / 16), 78, 0.002], [L(I / 31.6 ** 2), 60, 0.002], [L(2 * I), 93, 0.002], [L(I / 4), 84, 0.002]]; },
      },
      src: [["OpenStax College Physics 2e, 17.3: Sound Intensity and Sound Level", OS + "college-physics-2e/pages/17-3-sound-intensity-and-sound-level"]],
    },
    {
      id: "carbon14", title: "Dating old wood with carbon-14", field: "chem", uses: ["explogeq"],
      tags: "radiocarbon dating archaeology half-life exponential decay isotope radioactive age",
      sum: "Solve an exponential equation for time and you learn when a piece of wood stopped growing.",
      what: [
        R`A small share of the carbon in the air is carbon-14, which is radioactive. Living things keep taking in carbon, so they hold the same share as the air. When they die, the supply stops and the carbon-14 slowly decays.`,
        R`Half of it is gone every $5{,}730$ years. If $N_0$ is the share in living wood, then after $t$ years the share is $$N = N_0\left(\tfrac12\right)^{t/5730}.$$ Measure $\dfrac{N}{N_0}$ and solve for the exponent with a logarithm: $$t = 5730\,\frac{\ln(N/N_0)}{\ln(1/2)}.$$`,
        R`This works back to about $50{,}000$ years. Beyond that, too little is left to measure. The share in the air has also changed a little over time, so laboratories correct the result using tree rings of known age. Dinosaur bones are far too old for this method.`,
      ],
      fig: () => fig.plot({ x: [0, 24], y: [0, 115], step: [5, 25], fns: [{ f: (t) => 100 * 0.5 ** (t / 5.73), c: 1 }], segs: [[2, 52, 5.406, 52, { c: 2, dash: true, w: 1.5 }], [5.406, 0, 5.406, 52, { c: 2, dash: true, w: 1.5 }]], pts: [[5.406, 52, "(5.4, 52)", { dx: 36, dy: -5 }]], labels: [[10.4, 7, "thousands of years", { size: 12.5 }], [7.6, 108, "percent of carbon-14 left", { size: 12.5 }]], alt: "Carbon-14 share falling by half every 5730 years" }),
      cap: "Read across from 52% and down to the age.",
      ex: {
        q: R`A wooden tool has $52\%$ of the carbon-14 found in living wood. How old is it, before any correction?`,
        s: [R`Set $0.52 = \left(\frac12\right)^{t/5730}$.`, R`Take logs: $\ln0.52 = \dfrac{t}{5730}\ln\frac12$, so $t = 5730\cdot\dfrac{-0.6539}{-0.6931}$.`, R`$t\approx5{,}410$ years. It makes sense: slightly more than half is left, so slightly less than one half-life has passed.`],
        a: R`About $5{,}410$ years`,
        v: () => { let lo = 0, hi = 2e4; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (0.5 ** (m / 5730) > 0.52) lo = m; else hi = m; } return [[lo, 5410, 0.002], [Math.log(0.52), -0.6539, 0.001], [Math.log(0.5), -0.6931, 0.001]]; },
      },
      src: [["OpenStax College Physics 2e, 31.5: Half-Life and Activity", OS + "college-physics-2e/pages/31-5-half-life-and-activity"], ["OpenStax Chemistry 2e, 21.3: Radioactive Decay", OS + "chemistry-2e/pages/21-3-radioactive-decay"]],
    },
  ]);

  MQ.sci("stats", [
    {
      id: "vaccine-trial", title: "Testing a COVID-19 vaccine", field: "medicine", uses: ["inference", "binomial"],
      tags: "clinical trial placebo randomized efficacy pfizer biontech null hypothesis p-value drug epidemiology",
      sum: "If the vaccine did nothing, cases would split evenly between the groups. They did not.",
      what: [
        R`To find out whether a vaccine works, give it to one large group and a harmless **placebo** to another. Choose who gets which at random, so the groups are alike in every other way, and don't tell people which they got. Then wait and count cases.`,
        R`In the 2020 Pfizer-BioNTech trial the groups were almost equal, about $21{,}700$ people each. There were $170$ cases from a week after the second dose: $8$ with the vaccine and $162$ with the placebo. **Efficacy** compares the two: $$1 - \frac{\text{cases with vaccine}}{\text{cases with placebo}}.$$`,
        R`Could it be luck? Take as null hypothesis that the vaccine does nothing. Then each case is equally likely to be in either group, like a coin toss, and the number in the vaccine group is binomial with $n = 170$ and $p = \frac12$.`,
      ],
      fig: () => fig.bars(["vaccine", "placebo"], [8, 162], { w: 260 }),
      cap: "Cases in two groups of nearly equal size.",
      ex: {
        q: R`Of $170$ cases, $8$ were in the vaccine group and $162$ in the placebo group. Estimate the efficacy. How many standard deviations is $8$ from what the null hypothesis expects?`,
        s: [R`Efficacy: $1 - \dfrac{8}{162}\approx0.95$, or $95\%$.`, R`Under the null hypothesis, the mean is $170\times\frac12 = 85$ and the standard deviation is $\sqrt{170\cdot\frac12\cdot\frac12}\approx6.52$.`, R`$z = \dfrac{8 - 85}{6.52}\approx-11.8$. Chance alone practically never does that, so reject the null hypothesis.`],
        a: R`About $95\%$, with $z\approx-11.8$`,
        v: () => { let m = 0, s2 = 0, p = 0.5 ** 170; const pr = []; for (let k = 0; k <= 170; k++) { pr.push(p); m += k * p; p *= (170 - k) / (k + 1); } pr.forEach((q, k) => (s2 += q * (k - m) ** 2)); return [[1 - 8 / 162, 0.95], [m, 85], [Math.sqrt(s2), 6.52], [(8 - m) / Math.sqrt(s2), -11.8]]; },
      },
      src: [["Polack et al.: Safety and Efficacy of the BNT162b2 mRNA Covid-19 Vaccine", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7745181/"]],
    },
    {
      id: "mendel-test", title: "Checking Mendel's 3 to 1 ratio", field: "genetics", uses: ["inference", "binomial", "normal"],
      tags: "pea plants gregor mendel heredity round wrinkled seeds dominant recessive z score hypothesis test",
      sum: "Mendel counted 7,324 peas. A z-score says whether they fit a chance of one quarter.",
      what: [
        R`In the 1850s and 1860s Gregor Mendel crossed pea plants and counted their offspring. He explained the counts by saying that each plant has two copies of a gene and passes on one at random. For a cross of two mixed plants, a seed should be wrinkled with probability $\frac14$.`,
        R`Each seed is an independent trial, so the number of wrinkled seeds among $n$ is **binomial** with $p = \frac14$: $$\mu = np,\qquad\sigma = \sqrt{np(1 - p)}.$$ With thousands of seeds it is very close to normal.`,
        R`A count within about $2\sigma$ of $\mu$ fits the theory. That doesn't prove it, but a wrong ratio would show up quickly with so many seeds. Taken together, Mendel's results fit almost too well, and people have argued about why for a century.`,
      ],
      fig: () => fig.normal({ shade: [-0.02, 0.513], mu: 1831, sd: 37 }),
      cap: "Wrinkled seeds expected by chance. The shaded strip runs from the mean, 1,831, to Mendel's count, 1,850.",
      ex: {
        q: R`Mendel counted $5{,}474$ round and $1{,}850$ wrinkled seeds. Do they fit $p = \frac14$ for wrinkled?`,
        s: [R`$n = 5474 + 1850 = 7324$, so $\mu = 7324\times\frac14 = 1831$.`, R`$\sigma = \sqrt{7324\times\frac14\times\frac34} = \sqrt{1373.25}\approx37.1$.`, R`$z = \dfrac{1850 - 1831}{37.1}\approx0.51$. Being this far off or farther happens about $61\%$ of the time, so the data fit well.`],
        a: R`Yes: $z\approx0.51$`,
        v: () => { const n = 7324, sd = Math.sqrt((n * 3) / 16), z = (1850 - n / 4) / sd, tail = 2 * num.int((x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI), z, 8); return [[5474 + 1850, 7324], [n / 4, 1831], [sd, 37.1], [z, 0.51], [tail, 0.61]]; },
      },
      src: [["OpenStax Biology 2e, 12.1: Mendel's Experiments and Probability", OS + "biology-2e/pages/12-1-mendels-experiments-and-the-laws-of-probability"]],
    },
    {
      id: "shots", title: "Reading a quantum computer by polling it", field: "quantum", uses: ["inference", "binomial"],
      tags: "qubit shots measurement born rule standard error sampling shot noise confidence interval quantum computing",
      sum: "Reading a qubit gives 0 or 1, usually at random, so the answer comes from a confidence interval.",
      what: [
        R`A **qubit** is the quantum version of a bit. However well you prepare it, quantum mechanics in general fixes only the *probability* $p$ of reading $1$. A single reading gives $0$ or $1$ and wipes out the state that was there, so you can't look twice at the same one.`,
        R`So the same program is run many times. Each run is called a **shot**. The number of $1$s in $n$ shots is binomial, exactly like a poll, and $\hat p$, the fraction of $1$s, estimates $p$ with standard error $$\sqrt{\frac{\hat p(1 - \hat p)}{n}}.$$`,
        R`The square root sets the price of precision: ten times the accuracy needs a hundred times the shots. Algorithms that average over shots in this way all pay it. Real machines also make reading errors, which add a bias that more shots won't remove.`,
      ],
      fig: () => { const row = (y, n, s) => { const X = (v) => 170 + (v - 0.54) * 1000, e = 1.96 * Math.sqrt((0.54 * 0.46) / n); return P.line(X(0.54 - e), y, X(0.54 + e), y, { c: 1, w: 3 }) + P.line(X(0.54 - e), y - 6, X(0.54 - e), y + 6, { c: 1 }) + P.line(X(0.54 + e), y - 6, X(0.54 + e), y + 6, { c: 1 }) + P.dot(170, y, "", { c: 2 }) + P.text(170, y - 16, s, { size: 12.5 }); }; return fig.draw(340, 190, [row(32, 250, "250 shots"), row(78, 1000, "1,000 shots"), row(124, 4000, "4,000 shots"), P.line(60, 154, 280, 154, { w: 1.3 }), ...[0.45, 0.5, 0.55, 0.6].map((v) => { const x = 170 + (v - 0.54) * 1000; return P.line(x, 150, x, 158, {}) + P.text(x, 172, v.toFixed(2), { size: 12 }); })], "Confidence intervals for the same estimate with 250, 1000 and 4000 shots"); },
      cap: R`$95\%$ intervals around the same estimate. Four times the shots halves the width.`,
      ex: {
        q: R`A qubit is measured in $1{,}000$ shots and reads $1$ in $540$ of them. Find a $95\%$ confidence interval for $p$. How many shots would give a margin of $0.01$?`,
        s: [R`$\hat p = 0.54$, with standard error $\sqrt{\dfrac{0.54\times0.46}{1000}}\approx0.0158$.`, R`Margin: $1.96\times0.0158\approx0.031$, so the interval is $0.509$ to $0.571$. A fair $p = 0.5$ is just outside.`, R`For $0.01$: $n = \dfrac{1.96^2\times0.54\times0.46}{0.01^2}\approx9{,}540$ shots.`],
        a: R`$0.509$ to $0.571$. About $9{,}540$ shots for a margin of $0.01$`,
        v: () => { const se = Math.sqrt(540 * 460) / 1000 ** 1.5; return [[se, 0.0158], [1.96 * se, 0.031], [0.54 - 1.96 * se, 0.509, 0.001], [0.54 + 1.96 * se, 0.571, 0.001], [1000 * ((1.96 * se) / 0.01) ** 2, 9540, 0.002]]; },
      },
      src: [["IBM Quantum Learning: Bits, gates, and circuits (shots)", "https://quantum.cloud.ibm.com/learning/en/courses/utility-scale-quantum-computing/bits-gates-and-circuits"], ["IBM Quantum Learning: Quantum information (measurements)", "https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information"]],
    },
    {
      id: "five-sigma", title: "Five sigma and the Higgs boson", field: "particle", uses: ["normal", "inference"],
      tags: "discovery p-value standard deviation cern large hadron collider lhc atlas cms background significance",
      sum: "Physicists claimed a new particle only when chance had odds of about 1 in 3.5 million.",
      what: [
        R`The Large Hadron Collider smashes protons together. A Higgs boson breaks up at once, for example into two flashes of light, but ordinary collisions make the same flashes. A new particle shows up as a small *extra* number of events at one energy.`,
        R`Ordinary events, the **background**, vary by chance. If you expect $B$ of them and $B$ is large, the count is close to normal with mean $B$ and standard deviation $\sqrt B$. So an excess is judged by $$z = \frac{\text{count} - B}{\sqrt B}.$$`,
        R`The rule is to claim a discovery only at $z = 5$ or more. It is strict because physicists look at thousands of graphs, so a $3\sigma$ bump somewhere is no surprise. The p-value is the chance of a bump at least this big *if there is no new particle*. It isn't the chance that the particle is not real.`,
      ],
      fig: () => fig.plot({ x: [-4, 6.6], y: [-0.06, 0.46], nonum: true, step: [1, 0.1], fns: [{ f: (x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI), c: 1 }], segs: [[3, 0, 3, 0.16, { c: 3, dash: true, w: 1.6 }], [5, 0, 5, 0.16, { c: 2, dash: true, w: 2 }]], labels: [[3, 0.19, "3σ: hint", { c: 3, size: 12.5 }], [5.1, 0.24, "5σ: discovery", { c: 2, size: 12.5 }], [0, -0.035, "0", { size: 12 }], [3, -0.035, "3", { size: 12 }], [5, -0.035, "5", { size: 12 }]], alt: "Normal curve with marks at three and five standard deviations" }),
      cap: "Where the count would land with no new particle, in standard deviations.",
      ex: {
        q: R`In one energy range the background should give $10{,}000$ events. How many events are needed for $5\sigma$? Find the chance of that many or more from background alone.`,
        s: [R`$\sigma = \sqrt{10{,}000} = 100$.`, R`$5\sigma$ is $500$ extra events, so $10{,}500$ in all. That is only $5\%$ more than expected.`, R`The area of the normal curve beyond $z = 5$ is $2.87\times10^{-7}$, about $1$ in $3.5$ million. Beyond $z = 3$ it is $0.00135$, about $1$ in $740$.`],
        a: R`$10{,}500$ events, with a chance of about $1$ in $3.5$ million`,
        v: () => { const t = (z) => num.int((x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI), z, z + 6); return [[Math.sqrt(1e4), 100], [1e4 + 5 * 100, 10500], [t(5), 2.87e-7], [1 / t(5), 3.5e6], [t(3), 0.00135], [1 / t(3), 740]]; },
      },
      src: [["CERN Bulletin: How are discoveries made?", "https://cds.cern.ch/journal/CERNBulletin/2011/21/News%20Articles/1352092?ln=en"], ["ATLAS Collaboration: Observation of a new particle", "https://arxiv.org/abs/1207.7214"]],
    },
    {
      id: "keeling", title: "A regression line for the Keeling curve", field: "earth", uses: ["regression", "center"],
      tags: "climate change carbon dioxide co2 mauna loa least squares slope trend extrapolation residual ppm global warming",
      sum: "Fit a line to carbon dioxide readings from Mauna Loa, then see why it predicts too little.",
      what: [
        R`Since 1958, instruments on Mauna Loa in Hawaii have measured the carbon dioxide in clean air from the Pacific. The unit is parts per million (ppm). The graph is called the Keeling curve, after the chemist who began it.`,
        R`Yearly averages remove the up and down of the seasons. The **least-squares line** through the points $(x, y)$ passes through $(\bar x, \bar y)$ with slope $$b = \frac{\sum(x - \bar x)(y - \bar y)}{\sum(x - \bar x)^2}.$$ The slope has a plain meaning: how many ppm are added per year.`,
        R`A line is a fair summary of twenty years but a poor forecast. The readings bend upward, because more is added each year than before. The residuals, data minus line, show it: positive at both ends and negative in the middle.`,
      ],
      fig: () => fig.plot({ x: [-2, 27], y: [360, 434], step: [5, 10], nonum: true, fns: [{ f: (x) => 391.002 + 2.2006 * (x - 10), c: 1 }], pts: [[0, 369.71], [5, 379.98], [10, 390.1], [15, 401.01], [20, 414.21]].map((p) => [...p, "", {}]).concat([[25, 427.35, "2025", { c: 3, dx: -22, dy: -5 }]]), labels: [[0.6, 363, "2000", { size: 12, anchor: "start" }], [10, 363, "2010", { size: 12 }], [20, 363, "2020", { size: 12 }], [1.4, 371, "370", { size: 12, anchor: "start" }], [20.8, 410.5, "414", { size: 12, anchor: "start" }]], alt: "Carbon dioxide readings with a fitted line that runs below the reading for 2025" }),
      cap: "Line fitted to 2000 to 2020. The reading for 2025 lies above it.",
      ex: {
        q: R`Mauna Loa averages were $369.71$, $379.98$, $390.10$, $401.01$ and $414.21$ ppm in 2000, 2005, 2010, 2015 and 2020. Fit a line and predict 2025, when the true value was $427.35$.`,
        s: [R`$\bar x = 2010$ and $\bar y\approx391.00$. The values of $x - \bar x$ are $-10, -5, 0, 5, 10$, with squares adding to $250$.`, R`$b = \dfrac{10(414.21 - 369.71) + 5(401.01 - 379.98)}{250} = \dfrac{550.15}{250}\approx2.20$ ppm per year.`, R`For 2025: $391.00 + 15\times2.20\approx424.0$. The true value is $3.3$ ppm higher, since the growth is speeding up.`],
        a: R`$2.20$ ppm per year. The line predicts $424.0$, which is $3.3$ too low`,
        v: () => { const xs = [2000, 2005, 2010, 2015, 2020], ys = [369.71, 379.98, 390.1, 401.01, 414.21], n = 5, S = (g) => xs.reduce((t, x, i) => t + g(x, ys[i]), 0), b = (n * S((x, y) => x * y) - S((x) => x) * S((x, y) => y)) / (n * S((x) => x * x) - S((x) => x) ** 2), a = S((x, y) => y) / n - b * 2010; return [[S((x, y) => y) / n, 391, 1e-4], [b, 2.2], [b * 250, 550.15], [a + b * 2025, 424, 2e-4], [427.35 - (a + b * 2025), 3.3, 0.02]]; },
      },
      src: [["NOAA: Mauna Loa yearly averages (data file)", "https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_annmean_mlo.txt"], ["NOAA: Carbon dioxide measurements explained", "https://gml.noaa.gov/ccgg/about/co2_measurements.html"]],
    },
  ]);
})();
