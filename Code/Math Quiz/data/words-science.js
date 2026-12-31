/* Words used on the science pages. Format: see "Words and people" in AUTHORING.md. */
MQ.words(String.raw`
electron; electrons :: sci :: A tiny particle with negative charge. Electrons surround the nucleus of an atom, and their movement is electric current. :: atomf
proton; protons :: sci :: A particle with positive charge in the nucleus of an atom. The number of protons decides which element it is. :: atomf
neutron; neutrons :: sci :: A particle with no charge in the nucleus of an atom. :: atomf
nucleus; nuclei :: sci :: The tiny, heavy center of an atom, made of protons and neutrons. In biology, the part of a cell that holds its DNA.
photon; photons :: :: A single packet of light. Its energy is $hf$, so bluer light has more energetic photons.
ion; ions :: sci :: An atom or molecule with an electric charge, because it has gained or lost electrons.
isotope; isotopes :: :: Versions of an element with the same number of protons but different numbers of neutrons.
molecule; molecules :: sci :: Two or more atoms bonded together, like water, $\mathrm{H_2O}$.
half-life :: :: The time for half of something to disappear. After two half-lives a quarter is left. :: halfl
radioactive; radioactive decay; radioactivity :: :: Having nuclei that break down at random times while giving off radiation. :: halfl
quantum; quanta :: sci :: The smallest possible amount of something. Quantum physics describes nature on the scale of atoms, where energy can come in steps and outcomes are random.
wavefunction; wave function; wavefunctions :: :: The description of a quantum state, $\psi$. The squared size $|\psi|^2$ gives the probability of finding a particle at each place. :: psi
superposition; superpositions :: :: A combination of several states or waves at once. A quantum state can be a mix of different outcomes until it is measured.
entanglement; entangled :: :: A link between quantum particles that leaves them with no separate states of their own. Their measured results are correlated however far apart they are.
qubit; qubits :: :: The quantum version of a bit. Its state can be any combination of 0 and 1, drawn as a point on a sphere. :: bloch
uncertainty principle :: :: You can't know both the position and momentum of a particle exactly: $\Delta x\,\Delta p\ge\frac\hbar2$.
!spin; for spin; electron's spin; electron spin; spin up; spin down; spins :: sci :: A built-in rotation-like property of particles. For an electron, measuring it along any direction gives one of just two values.
observable; observables :: sci :: Something you can measure. In quantum physics it is a self-adjoint operator whose eigenvalues are the possible results.
energy level; energy levels :: :: One of the separate energies an atom or other bound system can have. Moving between levels absorbs or gives off a photon. :: levels
ground state :: :: The lowest-energy state of a system.
tunneling; tunnelling; quantum tunneling :: :: A particle passing through a barrier it doesn't have the energy to climb. Its wavefunction leaks through. :: tunnel
Hamiltonian; Hamiltonians :: :: The total energy of a system as a function or operator. It decides how the system changes with time.
Lagrangian :: :: Kinetic energy minus potential energy. The path nature takes makes its total over time stationary.
interference; interference pattern; interfere :: sci :: Waves adding where crests meet and cancelling where a crest meets a trough. :: interf
diffraction; diffraction pattern :: sci :: Waves spreading after passing through a gap or around an edge, often making a pattern of bright and dark.
wavelength; wavelengths :: :: The distance from one crest of a wave to the next. :: wavel
frequency; frequencies :: sci diffeq :: How many times something repeats each second, in hertz.
refraction; refractive index :: :: Light bending as it changes speed on entering another material. The refractive index says how many times slower it goes than in a vacuum. :: refr
polarization; polarized; polarizer; polarizers :: sci :: The direction in which a light wave vibrates. A polarizer lets through only one direction.
spectrum; spectra; spectral line; spectral lines :: sci :: Light spread out by wavelength. Each element leaves its own pattern of bright or dark lines.
!absorption; attenuation; absorption at; unknown absorption :: sci :: The weakening of light or other radiation as it passes through matter.
kinetic energy :: :: The energy of movement, $\frac12mv^2$.
potential energy :: :: Stored energy that depends on position, such as a raised weight or a stretched spring.
potential :: sci :: Energy per unit of charge or mass at each point. Forces push from high potential to low. :: pot
momentum :: sci :: Mass times velocity. The total stays the same unless something pushes from outside.
angular momentum :: :: The rotating version of momentum. It is conserved, so a skater spins faster with arms pulled in.
acceleration :: sci calc1 :: How quickly velocity changes.
velocity :: sci calc1 calc3 :: Speed in a given direction.
torque :: :: A twisting push: force times its distance from the axis.
oscillation; oscillations; oscillator; oscillators :: sci diffeq :: A repeated back-and-forth motion. :: damp
conservation law; conservation laws; conserved :: sci pde gradnum :: A statement that the total amount of something never changes, only moves around.
orbital; orbitals :: sci :: The cloud-like region where an electron in an atom is likely to be found.
orbit; orbits :: sci :: The path of one body around another under gravity. Planets follow ellipses with the Sun at one focus. :: orbitf
perihelion; aphelion :: :: The points of an orbit nearest to the Sun (perihelion) and farthest from it (aphelion). :: orbitf
redshift :: :: Light stretched to longer wavelengths, because its source is moving away or space itself has expanded.
escape velocity; escape speed :: :: The speed needed to coast away from a planet or star forever without more thrust.
black hole; black holes :: :: A region where gravity is so strong that not even light can get out.
event horizon :: :: The edge of a black hole, from inside which nothing can return.
spacetime :: :: Space and time treated as one four-dimensional whole. Gravity is its curvature.
special relativity; general relativity; relativity :: sci :: Einstein's theories. Special: the speed of light is the same for everyone, so moving clocks run slow. General: gravity is the bending of space and time.
time dilation :: :: A moving clock, or one deeper in gravity, ticks slower than yours.
Lorentz factor :: :: $\gamma=1/\sqrt{1-v^2/c^2}$, how much moving clocks slow down and moving lengths shrink.
parallax :: :: The small apparent shift of a nearby star as the Earth moves around the Sun. It gives the star's distance. :: parallax
parsec; parsecs :: :: A distance of about 3.26 light years: how far a star is if its parallax is one arcsecond.
light year; light years; light-year :: :: How far light travels in a year, about 9.5 trillion km.
blackbody; black body; blackbody radiation :: :: An ideal glowing object whose color depends only on its temperature. :: bbody
thermal equilibrium :: :: No net flow of heat, because everything is at the same temperature.
temperature :: sci :: A measure of how energetic the random motion of particles is. Absolute zero is the lowest possible.
kelvin; kelvins :: :: A temperature scale that starts at absolute zero. One kelvin is the same size as one degree Celsius, and $0\,°\mathrm C=273.15\,\mathrm K$.
entropy :: sci :: A measure of how many microscopic arrangements look the same from outside. It tends to grow. In information theory, the average surprise of a message.
partition function :: :: The sum of $e^{-E/kT}$ over all states of a system. Average energy, entropy and more can be read off from it.
phase transition; phase transitions; phase change; critical temperature :: :: A sudden change in a material's behavior, like ice melting or a magnet losing its magnetism, at a critical temperature.
diffusion; diffuses; diffuse :: sci :: Spreading out through random motion, like ink in still water. :: heat
viscosity; viscous :: :: A fluid's resistance to flowing: its thickness. Honey has a lot, water little.
streamline; streamlines :: :: A line that follows the direction of flow at every point. :: streaml
incompressible :: :: Keeping the same volume as it flows, so the divergence of its velocity is 0.
airfoil :: :: The cross-section of a wing, shaped so that air flowing past pushes it up.
!lift; lift needs; lift force; lift on :: sci :: The upward force on a wing from the air flowing around it.
turbulence; turbulent :: :: Chaotic, swirling flow.
electric field; electric fields :: :: The force that would act on each unit of charge placed at a point. :: charge
magnetic field; magnetic fields :: :: The influence around magnets and currents that pushes on moving charges.
voltage; voltages :: :: The electrical push between two points: energy per unit of charge.
electric current; current :: sci :: The flow of electric charge, in amperes.
electrical resistance; resistor; resistors :: :: How hard it is for current to flow. Voltage equals current times resistance.
capacitor; capacitors; capacitance :: :: A device that stores electric charge. Its capacitance is how much charge it holds per volt.
inductor; inductors; inductance :: :: A coil that resists changes in current.
impedance :: :: Resistance for alternating current. As a complex number, it records both how much the current is limited and how far it is shifted in time.
phasor; phasors :: :: A rotating arrow in the complex plane that stands for a sine wave, holding its size and its timing. :: phasor
semiconductor; semiconductors :: :: A material, such as silicon, that conducts more than glass but less than copper, and can be controlled. Chips are made of it.
superconductor; superconductors; superconductivity :: :: A material that carries current with no resistance at all when cold enough.
crystal; crystals; crystal lattice :: sci :: A solid whose atoms repeat in a regular pattern. :: lattice
lattice; lattices :: sci ant gradalgebra alggeom :: A regular grid of points that repeats in every direction. :: lattice
unit cell :: :: The small block that builds a whole crystal when it is repeated. :: lattice
quasicrystal; quasicrystals :: :: A solid with orderly atoms that never repeat exactly, so it can have symmetries ordinary crystals can't.
liquid crystal; liquid crystals; nematic :: :: A fluid whose rod-like molecules tend to point the same way. Used in displays.
topological insulator; topological insulators :: :: A material that insulates inside but conducts along its edge, protected by a whole number that small changes can't alter.
Higgs boson; Higgs field; Higgs :: sci :: A field that fills space and gives many particles their mass. The boson is a ripple in it, found in 2012.
quark; quarks :: :: The particles that make up protons and neutrons, three in each.
gauge theory; gauge :: sci :: A description with built-in freedom to change some labels from point to point without changing anything measurable.
Standard Model :: sci :: The theory of the known particles and all the forces between them except gravity.
half wave; standing wave; standing waves :: :: A wave that vibrates in place, with points that never move. A guitar string has them. :: standw
!harmonic; harmonics; overtone; overtones; fundamental frequency :: sci :: Whole-number multiples of the lowest frequency of a string or pipe. :: standw
decibel; decibels :: :: A scale for loudness based on logarithms. Adding 10 means ten times the power.
Doppler effect :: :: The change in pitch or color when a source moves toward or away from you.
solar eclipse; eclipse :: :: The Moon passing in front of the Sun.
greenhouse gas; greenhouse effect; greenhouse gases :: :: A gas, such as carbon dioxide, that lets sunlight in but holds back some of the heat going out.
parts per million; ppm :: :: How many out of every million. 420 ppm is 0.042%.
Coriolis effect; Coriolis force :: :: The sideways drift of moving air or water caused by the Earth turning beneath it.
tectonic plates; tectonic plate; plate tectonics :: :: The slowly moving slabs that make up the Earth's outer shell.
epicenter :: :: The point on the surface right above where an earthquake starts.
seismograph; seismic waves; seismic :: :: Waves from earthquakes traveling through the Earth. A seismograph records them.
mole; moles :: sci :: A count of about $6.022\times10^{23}$ particles, used because atoms are so small.
pH :: sci :: How acidic something is: $-\log_{10}$ of the hydrogen ion concentration. Each step down is ten times more acidic, and 7 is neutral.
concentration; concentrations :: sci diffeq :: How much of a substance there is in a given volume.
catalyst; catalysts :: :: Something that speeds up a reaction without being used up.
enzyme; enzymes :: :: A protein that speeds up a chemical reaction in living things. :: satur
substrate :: sci :: The molecule that an enzyme works on.
reaction rate; rate constant :: :: How fast a reaction goes. The rate constant is the number that links that speed to the concentrations.
stoichiometry; balanced equation :: :: Counting atoms so that a chemical equation has the same number of each kind on both sides.
isomer; isomers :: :: Molecules made of the same atoms connected or arranged differently.
combustion :: :: Burning: a fast reaction with oxygen that gives off heat.
DNA :: sci :: The molecule that stores genetic instructions, as a long sequence of four chemical letters on a double helix. :: helix
RNA; mRNA :: sci :: A single-stranded relative of DNA. Messenger RNA carries a gene's instructions to where proteins are made.
gene; genes :: sci :: A stretch of DNA with instructions, often for one protein.
allele; alleles :: :: One of the different versions of a gene.
genome; genomes :: :: All of an organism's DNA.
chromosome; chromosomes :: :: One long, packed piece of DNA. Humans have 23 pairs.
codon; codons :: :: Three DNA or RNA letters in a row that stand for one amino acid, or for "stop".
amino acid; amino acids :: :: The building blocks of proteins. Twenty kinds are used in the standard code.
protein; proteins :: sci :: A chain of amino acids folded into a shape that does a job in a cell.
mutation; mutations; mutant; mutants :: sci :: A change in a DNA sequence.
dominant; recessive :: sci :: A dominant version of a gene shows even with one copy. A recessive one shows only with two. :: punnett
Punnett square; Punnett :: :: A small table of the gene combinations that two parents can pass on. :: punnett
natural selection :: :: Traits that help survival and breeding become more common over generations.
genetic drift :: :: Random changes in how common a gene is, strongest in small populations. :: rwalk
species :: sci :: A group of living things that can breed with one another and have fertile young.
predator; prey; predators :: sci :: A predator hunts, and the prey is what it hunts. Their numbers often rise and fall in turn. :: lotka
ecosystem; ecosystems :: :: All the living things in a place together with their surroundings.
carrying capacity :: :: The largest population an environment can support for long. :: logis
neuron; neurons :: :: A nerve cell. It sends signals as brief spikes of voltage.
action potential; spike; spikes :: sci :: A brief, sharp jump in a nerve cell's voltage that travels along it as a signal. :: spikef
membrane :: sci :: The thin skin around a cell, which controls what goes in and out.
antibiotic; antibiotics :: :: A drug that kills bacteria or stops them growing. It doesn't work on viruses.
placebo :: :: A dummy treatment given for comparison, so that the real effect of a drug can be seen.
clinical trial; clinical trials :: :: A careful test of a treatment on people, usually against a placebo or the usual care.
vaccine efficacy; efficacy :: :: How much a vaccine lowers the risk compared with a placebo. At 95%, there were 95% fewer cases per person.
herd immunity :: :: Enough people are immune that an infection dies out, which also protects those who aren't.
reproduction number :: sci :: How many people one infected person passes the disease on to, on average. Above 1 it spreads. Below 1 it fades.
sensitivity :: sci :: The share of people with a condition whom a test correctly flags.
specificity; false positive; false positives :: sci stats probability :: A false positive is a healthy person flagged as ill. Specificity is the share of healthy people correctly cleared.
pharmacokinetics; clearance :: sci :: How a drug moves through the body and leaves it. Clearance is the volume of blood cleaned of it per unit time. :: halfl
tomography; CT scan; CT scanner; CT scanning :: sci :: Building a picture of a slice through a body from many X-ray measurements taken at different angles.
MRI :: sci :: A scan that uses strong magnets and radio waves to see soft parts of the body.
X-ray; X-rays; x-ray; x-rays :: sci :: Light with a very short wavelength that passes through soft tissue but is blocked by bone.
ultrasound :: :: Sound too high to hear. Its echoes make pictures of the inside of the body.
chemotherapy :: :: Treating cancer with drugs that attack fast-growing cells.
algorithm; algorithms :: :: A step-by-step recipe that a computer could follow.
bit; bits :: sci :: The smallest unit of information: a 0 or a 1. Eight of them make a byte.
encryption; encrypted; cryptography; encrypt :: :: Scrambling a message so that only someone with the key can read it.
public key; private key; RSA :: :: A pair of keys: anyone can lock a message with the public one, but only the private one opens it. RSA relies on how hard big numbers are to factor.
neural network; neural networks :: :: A computer model of many simple linked units whose strengths are tuned from examples. :: nn
machine learning :: :: Getting a computer to find patterns from examples instead of following rules written by hand.
gradient descent :: :: Finding a low point by taking repeated small steps downhill. :: gdesc
error correction; error-correcting code; error-correcting codes :: :: Adding extra information so that mistakes can be spotted and fixed.
stabilizer code; stabilizer codes; stabilizers; syndrome :: sci :: A way to protect quantum information by checking certain combinations of qubits. The pattern of failed checks is the syndrome.
signal; signals :: sci :: A quantity that carries information as it changes, such as sound or a radio wave.
noise :: sci :: Random disturbance mixed in with what you want to measure.
sampling rate; sampling :: sci :: Measuring a signal at regular times. To catch a frequency you must sample more than twice as fast. :: samplef
simulation; simulations :: sci :: Imitating a real process on a computer by following its rules step by step.
control theory; feedback :: sci dynamics :: Feedback means using the result to adjust the input, as a thermostat does. Control theory studies how to do it well.
PageRank :: :: A way to rank web pages by how often a random clicker would land on them.
astronomical unit; AU :: sci :: The average distance from the Earth to the Sun, about 150 million km.
wind shear; geostrophic wind :: :: Wind that blows along lines of equal pressure because the push toward low pressure is balanced by the Earth's rotation.
isobar; isobars :: :: A line on a weather map joining places with the same air pressure.
dimensionless :: :: Having no units: a pure number, such as a ratio of two lengths.
inverse square law; inverse-square law :: :: Falling off with the square of the distance: twice as far means a quarter as strong. :: invsq
exponential growth; exponential decay; exponentially :: :: Changing by the same factor in equal times, such as doubling every hour or halving every day. :: expo
`);
