/* Words from graduate classes. Format: see "Words and people" in AUTHORING.md. */
MQ.words(String.raw`
Sylow subgroup; Sylow subgroups; Sylow $p$-subgroup; Sylow $p$-subgroups :: :: A subgroup whose size is the largest power of the prime $p$ dividing the size of the group. One always exists, and for a given $p$ they are all conjugate.
$p$-group; $p$-groups; p-group :: :: A group whose size is a power of the prime $p$. It always has a center bigger than the identity (unless it is trivial).
simple group; simple groups :: :: A nontrivial group with no normal subgroups except the trivial one and itself. These are the atoms that finite groups are built from.
solvable; solvable group; solvable groups :: abstract gradalgebra reptheory ant :: A group that can be broken down, layer by layer, into abelian pieces. The name comes from solving equations by roots.
nilpotent; nilpotent group :: gradalgebra :: A group that is nearly abelian: dividing by the center again and again ends at the trivial group.
nilpotent :: commalg alggeom reptheory abstract linear :: Having some power equal to 0.
semidirect product; semidirect products; Semidirect products :: :: A group built from two subgroups where one acts on the other. The symmetries of a polygon are rotations combined this way with a flip.
free group; free groups :: :: Words in some letters and their inverses, with no rules except cancelling a letter next to its inverse.
conjugacy class; conjugacy classes :: :: All the elements $gxg^{-1}$ for a given $x$. In a matrix group, this is the same transformation seen in different coordinates.
!module; a module; modules; finite module; finitely generated module; free module; free modules :: gradalgebra commalg alggeom category ant reptheory :: A vector space whose scalars come from a ring instead of a field. Dividing may be impossible, so it needn't have a basis.
exact sequence; exact sequences; short exact sequence; short exact sequences; long exact sequence; exact :: gradalgebra commalg category algtop alggeom :: A chain of maps where what goes into each place from the left is exactly what gets killed on the right. :: exactf
tensor product; tensor products :: :: The space where products $v\otimes w$ live. A map that is linear in each of two inputs becomes one linear map from it.
flat; flat module :: commalg gradalgebra category alggeom :: Tensoring with it keeps injective maps injective.
flat :: riemannian manifolds :: Having zero curvature. A cylinder is flat, because it can be unrolled onto a plane without stretching.
splitting field; splitting fields :: :: The smallest field extension in which a polynomial breaks into linear factors.
separable extension; separable extensions; separable :: gradalgebra ant commalg :: An extension where every minimal polynomial has distinct roots. It is automatic in characteristic 0.
Galois group; Galois groups :: :: The symmetries of a field extension: ways to shuffle the roots of an equation without disturbing any relation between them.
Galois extension; Galois :: gradalgebra ant :: An extension with as many symmetries as its degree: it is normal and separable. Its subgroups match its intermediate fields.
!characteristic; characteristic $p$; of characteristic; in characteristic; characteristic zero; small characteristic :: gradalgebra commalg ant alggeom logic :: How many times you must add 1 to itself to reach 0, or 0 if that never happens.
$\sigma$-algebra; $\sigma$-algebras; sigma-algebra; $\sigma$-field :: :: The collection of sets you are allowed to measure. It contains the whole space and is closed under complements and countable unions.
!measure; a measure; measures; Lebesgue measure; probability measure; finite measure :: measure functional gradprob stochastic dynamics :: A way to give sets a size, so that the size of countably many separate pieces adds up. Lebesgue measure extends ordinary length and volume.
measurable; measurable set; measurable function; measurable functions :: measure functional gradprob stochastic dynamics :: For a set: having a well-defined size. For a function: the points with values in any interval form such a set, so it can be integrated.
almost everywhere; a.e.; almost every :: measure functional pde analysis :: Everywhere except on a set of measure zero.
almost surely; a.s. :: gradprob stochastic probability :: With probability 1. Exceptions may be possible, but together they have probability 0.
Lebesgue integral; Lebesgue integrals :: :: An integral that slices by height instead of by width. It handles far wilder functions and behaves well with limits. :: lebes
measure zero; null set; null sets :: :: So small that it can be covered by intervals of as little total length as you like. Every countable set is an example.
Cantor set :: :: What is left after removing the middle third of an interval, then of each piece, forever. It has no length but uncountably many points. :: cantor
monotone convergence; Monotone convergence; Monotone convergence (MCT); monotone convergence theorem :: measure gradprob functional :: If nonnegative functions increase to a limit, their integrals increase to the integral of the limit.
dominated convergence; Dominated convergence; dominated convergence theorem; DCT :: :: If $f_n\to f$ and all $|f_n|$ lie under one integrable function, then the integrals converge to that of $f$.
converges in measure; convergence in measure :: :: The set where $f_n$ is off by more than $\varepsilon$ shrinks to size 0. It is weaker than converging at almost every point, when the total measure is finite.
$L^p$ space; $L^p$ spaces :: :: The functions whose $p$th power has a finite integral, measured by $\|f\|_p=(\int|f|^p)^{1/p}$.
absolutely continuous; absolute continuity; Absolutely continuous (AC) :: :: For measures: $\nu\ll\mu$ if $\nu$ is 0 wherever $\mu$ is. For functions: it can be recovered by integrating its derivative.
bounded variation :: :: Having a finite total of ups and downs. Such a function is a difference of two increasing ones.
Banach space; Banach spaces :: :: A vector space with a length for every vector and no missing limits: every Cauchy sequence converges in it.
Hilbert space; Hilbert spaces :: :: A complete space with an inner product, so it has angles and right angles, possibly in infinitely many dimensions. Quantum states live in one.
norm; norms :: functional measure linear numerical gradnum analysis :: The length of a vector or function. It is 0 only for 0, scales with the vector, and obeys the triangle inequality.
norm :: ant gradalgebra :: The product of all the conjugates of a number. It sends an algebraic number to an ordinary one and respects multiplication.
bounded operator; bounded operators; bounded linear operator :: :: A linear map that stretches lengths by at most a fixed factor. For linear maps this is the same as being continuous.
dual space; dual spaces :: :: The space of all continuous linear maps from a space to its numbers: all the linear measurements you can make on it.
linear functional; linear functionals; functional :: functional linear pde :: A map from a space of vectors or functions to numbers, such as "integrate" or "evaluate at 0".
adjoint :: functional linear :: The operator $A^*$ with $\langle Ax,y\rangle=\langle x,A^*y\rangle$. For matrices it is the conjugate transpose.
self-adjoint :: :: Equal to its own adjoint. Its spectrum is real, as with real symmetric matrices.
weak convergence; converges weakly; weakly; weak topology :: functional pde :: Every continuous linear measurement converges, even if the vectors don't get close in length.
weak-star; weak-* :: :: Convergence of functionals when tested on each single vector. Bounded sets behave like compact ones in this sense.
compact operator; compact operators :: :: An operator that sends bounded sets to nearly compact ones. It is the closest infinite-dimensional thing to a matrix.
spectrum :: functional gradnum dynamics :: The numbers $\lambda$ for which $A-\lambda I$ has no bounded inverse. In finite dimensions these are the eigenvalues.
spectrum :: commalg alggeom :: The set of prime ideals of a ring, $\Spec R$, treated as the points of a space.
tempered distribution; tempered; Schwartz space :: functional pde :: Schwartz functions are smooth and die off very fast. A tempered distribution is a continuous linear map on them, and it always has a Fourier transform.
!distribution; distributions; delta function; Dirac delta :: functional pde :: A generalized function, known by what it does when integrated against smooth test functions. The Dirac delta picks out the value at 0. :: delta
fundamental solution; Green's function; Green's functions :: :: The response to a single point push. Adding up responses solves the equation for any push.
normal family; normal families :: gradcomplex :: A family of analytic functions where every sequence has a subsequence converging uniformly on compact sets.
conformal equivalence; biholomorphic; biholomorphism :: :: An analytic bijection with an analytic inverse. Regions related this way are the same for complex analysis.
infinite product; infinite products :: :: A product of infinitely many factors, defined as the limit of the partial products.
elliptic function; elliptic functions :: :: A meromorphic function that repeats in two independent directions of the plane.
meromorphic :: :: Analytic except for poles.
covering space; covering spaces; universal cover; covering map :: :: A space that lies over another like stacked copies of each small patch. The real line winding over the circle is one. :: coverf
homology; homology group; homology groups :: :: Algebra that counts holes: loops that bound nothing, then closed surfaces that bound nothing, and so on up. :: torus
cohomology :: :: A dual version of homology, where classes can also be multiplied.
CW complex; CW complexes; cell complex :: :: A space built by attaching points, then intervals, then discs, and so on, along their edges.
simplicial complex; simplex; simplices :: :: A simplex is a point, segment, triangle, tetrahedron or higher version. A complex is a space glued from them along whole faces. :: simplex
chain complex; chain complexes :: :: A row of groups or modules with maps between them where two in a row give 0. What goes to zero without coming from before is its homology. :: exactf
deformation retract; deformation retraction; retract; retraction :: :: Shrinking a space onto part of itself continuously. A ring shrinks onto its middle circle, so both have the same holes.
homotopy equivalence; homotopy equivalent :: :: The same up to squashing and fattening, even if not the same up to stretching. A disc is equivalent to a point.
contractible :: :: Able to be shrunk continuously to a point, like a disc or a tree.
Euler characteristic :: :: Vertices minus edges plus faces, and so on. It is 2 for a sphere and 0 for a torus, however you cut them up. :: eulerc
cup product :: :: The multiplication on cohomology. It can tell apart spaces with the same homology groups.
orientable; orientation; oriented :: algtop manifolds riemannian :: Having a consistent choice of handedness everywhere. A Möbius band has none. :: mobiusb
!manifold; a manifold; manifolds; smooth manifold; smooth manifolds :: manifolds riemannian algtop sci :: A space that looks like ordinary flat space when you zoom in, as the Earth does. It may curve or close up overall. :: chart
chart; charts; atlas :: manifolds riemannian :: A chart is a map giving coordinates on part of a manifold, like a page of an atlas. An atlas is enough charts to cover it. :: chart
tangent space; tangent spaces :: :: All the velocity vectors of curves through a point: the flat space that best fits a manifold there. :: tspace
tangent bundle :: :: All the tangent spaces of a manifold put together into one bigger manifold.
smooth map; smooth function; smooth functions; diffeomorphism; diffeomorphic :: manifolds riemannian :: Smooth means having derivatives of every order. A diffeomorphism is a smooth map with a smooth inverse.
immersion; immersions; Immersion :: manifolds :: A map whose derivative is injective everywhere. It may cross itself but has no kinks.
submersion; submersions :: :: A map whose derivative is surjective everywhere. Locally it looks like a projection.
embedding; embeddings :: manifolds algtop :: A copy of one space sitting inside another with no self-crossings and the right topology.
regular value; regular values :: :: A value where the derivative is surjective at every point that maps to it. Its preimage is then a smooth manifold.
transverse; transversality :: manifolds :: Crossing properly and not just touching: together the two tangent spaces fill up the whole space.
partition of unity; partitions of unity :: :: Smooth bump functions that add to 1 everywhere, used to glue local pieces into something global.
Lie bracket; Lie brackets :: :: How much two flows fail to commute: go along one, then the other, then undo both, and see where you end up.
Lie group; Lie groups :: :: A group that is also a smooth manifold, like the rotations of space.
Lie algebra; Lie algebras :: :: The tangent space of a Lie group at the identity, with the bracket $[X,Y]$. It records the group's infinitesimal motions.
differential form; differential forms; 1-form; 1-forms; 2-form; $k$-form; $k$-forms :: :: The thing you integrate over a curve, surface or higher-dimensional shape. It turns tangent vectors into numbers.
exterior derivative :: :: The operation $d$ on forms that covers gradient, curl and divergence at once. Doing it twice gives 0.
closed form; closed forms; exact form; exact forms :: manifolds :: A form is closed if $d\omega=0$ and exact if $\omega=d\eta$. Exact forms are closed. The converse fails only because of holes.
pullback; pullbacks :: manifolds riemannian :: Moving a function or form backwards along a map, by applying the map first.
Riemannian metric; Riemannian manifold; metric :: riemannian manifolds sci :: A smoothly varying inner product on the tangent spaces. It gives lengths, angles, areas and shortest paths.
geodesic; geodesics :: :: The straightest possible path in a curved space, with no sideways turning. Great circles are the geodesics of a sphere. :: geod
Christoffel symbols; Christoffel symbol :: :: The numbers that correct a derivative for the way the coordinates themselves bend.
covariant derivative; connection; Levi-Civita connection :: riemannian manifolds sci :: A way to differentiate vector fields on a curved space, comparing vectors at nearby points.
parallel transport :: :: Sliding a vector along a path without turning it. On a curved space it can come back from a loop pointing a different way. :: ptrans
Gaussian curvature :: :: The product of the greatest and least bending at a point of a surface. It can be found from distances within the surface alone. :: gcurv
sectional curvature; Sectional :: riemannian :: The Gaussian curvature of the surface formed by geodesics in a chosen plane of directions.
Ricci curvature; Ricci tensor :: :: An average of sectional curvatures. It says how the volume of a narrow cone of geodesics differs from flat space.
Jacobi field; Jacobi fields :: :: How fast nearby geodesics spread apart or come together.
Noetherian; Noetherian ring; Noetherian rings :: :: Every growing chain of ideals stops growing, which is the same as every ideal having finitely many generators.
Artinian :: :: Every shrinking chain of ideals stops shrinking.
localization; localize; localizing; local ring; local rings :: commalg alggeom ant :: Localizing means allowing division by chosen elements, to focus near one prime. A local ring has just one maximal ideal.
radical; nilradical; radical ideal :: commalg alggeom gradalgebra :: The radical of an ideal is everything with some power in it. The nilradical is the radical of 0: all the nilpotent elements.
primary ideal; primary decomposition; associated prime; associated primes; Associated primes :: commalg :: Writing an ideal as an intersection of primary ones, as a number is a product of prime powers. The primes involved are the associated primes.
integral; integral over; integral extension; integral element; integral closure :: commalg ant alggeom :: A root of a polynomial with leading coefficient 1 and coefficients in the smaller ring. The integral closure is all of these.
integrally closed :: :: Already containing every fraction that is integral over it, as $\Z$ does inside $\Q$.
Nullstellensatz; Weak Nullstellensatz :: :: Hilbert's "zero-point theorem": over an algebraically closed field, sets of solutions and radical ideals are two views of the same thing.
algebraically closed :: :: Every nonconstant polynomial has a root in the field. $\mathbb C$ is, $\R$ isn't.
discrete valuation ring; DVR; valuation; valuations :: :: A valuation counts how many times a special element divides something. A discrete valuation ring is a domain with just one prime to count by.
Dedekind domain; Dedekind domains :: :: A domain where every nonzero ideal is a unique product of prime ideals, even when numbers don't factor uniquely.
Krull dimension; height :: commalg alggeom :: The length of the longest chain of prime ideals. For a variety it matches the everyday dimension.
affine variety; variety; varieties; affine; algebraic set :: alggeom commalg :: The set of points where some polynomials are all zero. :: variety
Zariski topology :: :: A topology where the closed sets are the solution sets of polynomials. Open sets are huge: any two nonempty ones in an irreducible space meet.
projective space; projective plane; projective variety; projective varieties; projective :: alggeom algtop manifolds :: Lines through the origin, treated as points. It adds points at infinity, so that parallel lines meet. :: projs
homogeneous polynomial; homogeneous :: alggeom commalg calc3 :: All terms having the same total degree, like $x^2+3xy$.
coordinate ring :: :: The polynomial functions on a variety. It holds all the geometry of an affine variety in algebra.
rational map; rational maps; birational :: alggeom :: A map given by fractions of polynomials, defined on most points. Two varieties are birational if such maps go both ways and undo each other.
blow-up; blowup; blowing up :: alggeom :: Replacing a point with all the directions through it. It can pull apart a self-crossing.
smooth point; singular point; singular points; smooth :: alggeom :: A point is smooth if the tangent space there has the expected dimension. At a singular point, such as a cusp or crossing, it is too big. :: cusp
divisor; divisors; Weil divisor :: alggeom :: A whole-number combination of codimension-1 pieces, such as points on a curve. It records zeros and poles with their orders.
line bundle; line bundles; vector bundle; vector bundles :: alggeom manifolds algtop sci :: A vector space attached to every point in a continuously varying way. It is a line bundle when they are one-dimensional. :: mobiusb
genus :: :: The number of holes in a surface. A sphere has 0 and a torus 1. For algebraic curves it can be computed from equations. :: torus
sheaf; sheaves :: :: A way to keep track of local data, such as functions on each open set, where matching local pieces glue to a unique whole.
scheme; schemes :: alggeom commalg :: A space glued from spectra of rings. It is a variety that also remembers multiplicities and works over any ring.
representation; representations :: reptheory sci :: A group acting by matrices. It turns questions about symmetry into linear algebra. :: rep
irreducible representation; irreducible representations; irreducible; irreps :: reptheory :: A representation with no smaller one inside it, except 0 and itself.
irreducible :: alggeom topology :: Not a union of two smaller closed sets.
irreducible :: stochastic :: Every state can be reached from every other.
character; characters; character table; character tables :: reptheory gradalgebra ant :: The trace of each matrix in a representation. It is the same on each conjugacy class and, for finite groups over $\mathbb C$, pins the representation down.
induced representation; induced; induction :: reptheory :: A representation of a big group built from one of a subgroup, by letting it act on the cosets too.
semisimple; Semisimple :: reptheory gradalgebra :: Breaking up completely into simple pieces.
Young diagram; Young diagrams; Young tableau; Young tableaux :: :: Rows of boxes of decreasing length, one diagram for each partition of $n$. They label the irreducible representations of the symmetric group. :: young
root system; root systems; simple roots; Simple roots :: reptheory :: A symmetric star of vectors that encodes the structure of a semisimple Lie algebra. :: roots
weight; weights; highest weight :: reptheory :: A joint eigenvalue for the commuting (diagonal) part of a Lie algebra. The highest one identifies an irreducible representation.
number field; number fields :: :: A finite extension of $\Q$, such as $\Q(\sqrt{-5})$.
algebraic integer; algebraic integers; ring of integers :: :: A root of a polynomial with whole-number coefficients and leading coefficient 1. In a number field they play the part of $\Z$.
ramified; ramifies; unramified; totally ramified; inert; splits completely; split completely :: ant :: What happens to a prime in a bigger number field. It ramifies if a prime factor repeats, splits if it breaks up, and is inert if it stays prime.
class group; class number; ideal class group :: :: Measures how far unique factorization fails. The class number is its size, and 1 means factorization is unique.
cyclotomic field; cyclotomic fields; cyclotomic; root of unity; roots of unity :: :: A root of unity is a number with $z^n=1$. A cyclotomic field is $\Q$ with one of these added. :: rou
$p$-adic; $p$-adic numbers; p-adic; $p$-adics :: :: A number system where two numbers are close if their difference is divisible by a high power of $p$.
partial differential equation; partial differential equations; PDE; PDEs :: :: An equation for a function of several variables that involves its partial derivatives.
characteristics; characteristic curves; method of characteristics; Characteristics :: pde sci :: Curves along which a partial differential equation turns into an ordinary one, carrying information with them. :: chars
Laplacian; Laplace equation; Laplace's equation :: :: $\Delta u=u_{xx}+u_{yy}+\cdots$ compares a value with the average around it. Laplace's equation $\Delta u=0$ says they agree.
heat equation :: :: $u_t=k\,\Delta u$. Heat flows from hot to cold, so bumps spread out and fade. :: heat
wave equation :: :: $u_{tt}=c^2\Delta u$. Disturbances travel at speed $c$ without fading.
maximum principle; Maximum principle; maximum modulus principle :: :: The largest value is reached on the edge and never strictly inside, unless the function is constant.
boundary condition; boundary conditions; Dirichlet condition; Neumann condition; Dirichlet boundary conditions; Neumann conditions :: :: What is fixed at the edge. Dirichlet fixes the value, Neumann fixes the slope across the edge.
weak solution; weak solutions; Weak solution; weak derivative; weak derivatives :: :: A solution in an averaged sense, tested against smooth functions, so that it may have corners or jumps.
shock; shocks; shock wave; shock waves :: pde gradnum sci :: A jump in a solution that forms when faster parts catch up with slower ones. :: shock
Sobolev space; Sobolev spaces :: :: Functions whose weak derivatives, up to some order, have finite $L^p$ size. The natural home for solutions of many equations.
elliptic; uniformly elliptic; Uniform ellipticity; elliptic equation :: pde gradnum :: Like Laplace's equation: a steady balance in every direction, with very smooth solutions.
coercive; Coercive; coercivity :: pde gradnum functional :: Growing at least as fast as the size squared, so that solutions can't run off to infinity.
calculus of variations :: :: Finding the function or curve that makes some total as small as possible, such as the quickest path.
Euler-Lagrange; Euler-Lagrange equation; Euler-Lagrange equations :: :: The equation that a best curve or function must satisfy. It is "derivative equals zero" for functions of functions.
matrix exponential; Matrix exponential :: :: $e^{tA}=I+tA+\frac{t^2A^2}{2!}+\cdots$. It solves $x'=Ax$: the solution is $e^{tA}x(0)$.
asymptotically stable; stable; Lyapunov stable; unstable :: dynamics diffeq sci :: Stable: start close and you stay close. Asymptotically stable: you are also drawn in. Unstable: small nudges can grow. :: stablef
linearization; linearize; Linearization :: dynamics diffeq sci :: Replacing a system near a resting point by its best linear approximation.
hyperbolic :: dynamics :: An equilibrium where no eigenvalue has zero real part (or, for maps, size 1). The linear picture is then reliable nearby.
hyperbolic; hyperbolic plane; hyperbolic geometry :: riemannian complexvars gradcomplex algtop :: A world of constant negative curvature, where triangles have angles adding to less than 180°.
Lyapunov function; Lyapunov functions :: :: An energy-like quantity that never goes up along solutions, which proves stability without solving anything.
limit cycle; limit cycles :: :: An isolated closed loop that nearby solutions spiral toward or away from, like a steady heartbeat. :: limc
bifurcation; bifurcations; Bifurcations of maps :: :: A sudden change in behavior as a parameter passes a critical value, such as resting points appearing in pairs. :: bifur
chaos; chaotic :: :: Behavior that follows fixed rules but can't be predicted for long, because tiny differences grow fast. :: logmap
Lyapunov exponent; Lyapunov exponents :: :: The average rate at which nearby starting points separate. Positive usually means chaos.
martingale; martingales; Martingales :: :: A fair game: given everything so far, the expected next value is the present value.
stopping time; stopping times :: :: A rule for when to stop that uses only what has happened so far. "Sell at the peak" isn't one.
filtration; filtrations :: gradprob stochastic :: The information available as time goes on, as a growing family of $\sigma$-algebras.
conditional expectation; conditional expectations :: :: The best guess of a random quantity given certain information. It is itself random, because the information is.
characteristic function; characteristic functions :: gradprob :: $\varphi(t)=\E[e^{itX}]$. It always exists and determines the distribution.
characteristic function; characteristic functions; indicator function; indicator :: measure functional probability proofs :: The function that is 1 on a set and 0 off it.
converges in distribution; convergence in distribution; converges in law :: :: The distribution functions converge at every point where the limit is continuous. The random variables themselves needn't get close.
converges in probability; convergence in probability :: :: The chance of being off by more than $\varepsilon$ goes to 0, for every $\varepsilon>0$.
tight; tightness; Tightness :: gradprob :: No probability escapes to infinity: one bounded set holds nearly all the mass of every distribution in the family.
uniformly integrable; uniform integrability :: :: The contribution from very large values is small for the whole family at once.
Markov chain; Markov chains :: :: A random process where the next step depends only on where you are now, not on how you got there. :: markov
transition matrix; transition matrices :: :: The table of probabilities for moving from each state to each other state in one step. Rows add to 1.
stationary distribution; stationary distributions; steady state :: stochastic sci :: A distribution that stays the same after each step. In the long run the chain usually spends its time this way.
transient :: stochastic :: A state the chain may leave and never come back to.
reversible; detailed balance; Detailed balance :: stochastic sci :: Detailed balance: between any two states, the flow one way equals the flow back. The process then looks the same run backwards.
random walk; random walks :: :: A path made of independent random steps. :: rwalk
Poisson process; Poisson processes :: :: Events happening independently at a steady average rate, such as radioactive clicks. Waits between them are exponential. :: ppp
Brownian motion :: :: A continuous random path whose moves over separate times are independent and normal. It is nowhere smooth. :: rwalk
quadratic variation :: :: The limit of the sum of squared small steps. For Brownian motion up to time $t$ it is $t$, which is why Itô's formula has an extra term.
Itô integral; stochastic integral; stochastic integrals; Itô's formula :: :: An integral against Brownian motion, using values from the start of each small step. Itô's formula is its chain rule, with an extra second-derivative term.
stochastic differential equation; stochastic differential equations; SDE; SDEs :: :: A differential equation with random kicks: $dX=b\,dt+\sigma\,dB$.
Krylov space; Krylov spaces; Krylov subspace :: :: The span of $b,Ab,A^2b,\ldots$. Iterative methods look for the best answer inside it.
conjugate gradient; CG; conjugate gradients :: gradnum :: A fast iterative way to solve $Ax=b$ when $A$ is symmetric and positive definite.
finite difference; finite differences; finite difference method :: :: Replacing derivatives by differences of nearby grid values.
finite element method; finite elements; finite element :: :: Solving an equation with simple pieces on small triangles or intervals, choosing the best combination. :: femf
CFL condition; CFL :: :: A limit on the time step: numerical information must travel at least as fast as the real wave.
A-stable; $A$-stable :: :: A method whose answers decay whenever the true solution of $y'=\lambda y$ does, whatever the step size.
first-order logic; first-order :: logic :: Logic with "for all" and "there exists" ranging over elements, but not over sets of them.
sentence; sentences :: logic :: A formula with no free variables, so it is true or false in each structure.
!structure; a structure; structures :: logic :: A set together with meanings for the symbols of a language, such as the integers with $+$ and $\times$.
model; models :: logic :: A structure in which all the sentences of a theory are true.
theory; theories :: logic :: A set of sentences taken as axioms, or everything that follows from them.
Soundness; soundness :: logic :: Whatever can be proved is true in every model of the assumptions.
Completeness (Gödel); completeness theorem :: logic :: Whatever is true in every model of some axioms can be proved from them.
quantifier elimination :: :: Every formula is equivalent, in the theory, to one with no "for all" or "there exists".
computable; decidable; Decidable :: :: Some program always halts with the right answer.
undecidable :: :: No program can give the right yes-or-no answer in every case.
computably enumerable; c.e.; c.e :: logic :: A set whose members a program can list, one after another, perhaps forever.
halting problem; Halting problem :: :: Deciding whether a given program ever stops. No program can do this for all programs.
incompleteness theorem; First incompleteness theorem; incompleteness :: logic :: Any consistent theory with checkable axioms and enough arithmetic leaves some true statement unproved.
ordinal; ordinals :: :: A number for position in a well-ordered line that may go past infinity: $0,1,2,\ldots,\omega,\omega+1,\ldots$ :: ordin
cardinal; cardinals; cardinality :: :: A number for size. Two sets have the same cardinality if they can be paired off perfectly.
axiom of choice :: :: From any family of nonempty sets, you can pick one element of each, even with no rule for choosing.
Zorn's lemma; Zorn's Lemma :: :: If every chain in a partially ordered set has an upper bound, there is a maximal element. It is equivalent to the axiom of choice.
continuum hypothesis :: :: The claim that no set is bigger than the whole numbers and smaller than the reals. The usual axioms can neither prove nor refute it.
!category; a category; categories :: category algtop :: Objects and arrows between them that can be composed, such as sets and functions or groups and homomorphisms.
functor; functors :: :: A map between categories that sends objects to objects and arrows to arrows and respects composition.
natural transformation; natural transformations :: :: A way to pass from one functor to another, the same way for every object, so that every square of arrows commutes. :: natsq
universal property :: :: A description of something by the maps in or out of it. It pins the thing down up to a unique isomorphism.
colimit; colimits; coproduct; coproducts; pushout :: category algtop :: A universal way to put pieces together, such as a disjoint union or a gluing.
limit; limits; equalizer :: category :: A universal way to take compatible choices from several objects, such as a product.
adjoint; left adjoint; right adjoint; adjoint functors; adjunction :: category algtop sci:category :: Two functors where maps $FX\to Y$ match maps $X\to GY$. "Free" constructions are left adjoint to forgetting structure.
abelian category; abelian categories :: :: A category where kernels, cokernels and exact sequences work as they do for abelian groups.
projective module; projective modules; projective resolution; projective :: category commalg gradalgebra :: A direct summand of a free module. Maps out of it can be lifted through surjections. A projective resolution describes a module using only these.
injective module; injective modules; injective resolution :: :: A module to which maps from a submodule can always be extended.
representable :: category :: Of the form "maps from one fixed object".
commutative diagram; commutes; commutative diagrams :: category algtop gradalgebra commalg :: A diagram where every route between the same two places gives the same result. :: natsq
`);
