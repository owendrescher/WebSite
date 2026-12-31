/* Words from calculus to the end of a maths degree. Format: see "Words and people" in AUTHORING.md. */
MQ.words(String.raw`
continuous :: hs calc1 calc2 calc3 complexvars numerical sci :: Having no jumps or gaps: small changes in the input make small changes in the output. At each point the limit equals the value. :: contin
continuous :: analysis functional measure gradcomplex :: For every $\varepsilon>0$ there is a $\delta>0$ so that points within $\delta$ of $x$ are sent within $\varepsilon$ of $f(x)$.
continuous map; continuous maps; continuous :: topology algtop manifolds alggeom :: A map where the preimage of every open set is open. It can't tear a space apart.
derivative; derivatives :: :: The rate of change of a function at a point, which is the slope of its tangent line there. :: tang
differentiable :: calc1 calc2 calc3 analysis complexvars numerical diffeq :: Having a derivative. Zoomed in far enough, the graph looks like a straight line. A corner, as in $|x|$, is not differentiable.
chain rule :: calc1 calc2 calc3 sci :: How to differentiate a function inside a function: $\frac{d}{dx}f(g(x))=f'(g(x))\,g'(x)$.
product rule :: calc1 calc2 :: $(fg)'=f'g+fg'$.
implicit differentiation :: :: Differentiating both sides of an equation in $x$ and $y$ while treating $y$ as a function of $x$, then solving for $\frac{dy}{dx}$.
related rates :: :: Problems where linked quantities change over time. Differentiating the equation that links them links their speeds.
linear approximation :: :: Using the tangent line in place of the curve: $f(x)\approx f(a)+f'(a)(x-a)$ near $a$. :: tang
critical point; critical points :: :: A point where the derivative is zero or doesn't exist. Every maximum or minimum inside the domain happens at one. :: crit
inflection point; inflection points :: :: A point where a curve switches between bending up and bending down. :: infl
concave up; concave down; concavity :: :: Concave up means bending like a cup ($f''>0$). Concave down means bending like a cap ($f''<0$). :: infl
local maximum; local minimum; local maxima; local minima :: :: A point higher (or lower) than everything close by, though maybe not highest overall. :: crit
mean value theorem; Mean Value Theorem; MVT :: :: On a smooth stretch from $a$ to $b$, at some point the slope equals the average slope $\frac{f(b)-f(a)}{b-a}$. :: mvt
intermediate value theorem; Intermediate Value Theorem; IVT :: :: A continuous function on an interval takes every value between its values at the ends. It can't skip over one. :: ivt
extreme value theorem; Extreme Value Theorem :: :: A continuous function on a closed, bounded interval reaches a highest and a lowest value.
L'Hôpital's rule :: :: If $f$ and $g$ both tend to 0 (or both to $\pm\infty$), then $\lim\frac fg=\lim\frac{f'}{g'}$ when that second limit exists.
integral; integrals; definite integral; definite integrals :: calc1 calc2 calc3 diffeq probability analysis numerical sci :: A total built from infinitely many tiny pieces. $\int_a^bf(x)\,dx$ is the area under the graph, counting parts below the axis as negative. :: integ
antiderivative; antiderivatives; indefinite integral :: :: A function whose derivative is the one you started with. $x^3$ is an antiderivative of $3x^2$, and so is $x^3+5$.
Riemann sum; Riemann sums :: :: An estimate of an area by adding thin rectangles. The integral is the limit as they get thinner. :: riem
fundamental theorem of calculus; Fundamental Theorem of Calculus; FTC :: :: Differentiation and integration undo each other: $\int_a^bf'(x)\,dx=f(b)-f(a)$.
integration by parts :: :: The product rule run backwards: $\int u\,dv=uv-\int v\,du$.
improper integral; improper integrals :: :: An integral over an infinite range, or of a function that blows up. It means the limit of ordinary integrals. :: improp
sequence; sequences :: hs calc2 proofs analysis :: An endless ordered list of numbers, $a_1,a_2,a_3,\ldots$
!series; infinite series; the series; power series :: calc2 analysis complexvars :: A sum of infinitely many terms. Its value is the limit of the running totals, if that limit exists. A power series adds multiples of powers $(x-a)^n$.
converges; converge; convergent; convergence :: calc2 analysis complexvars numerical :: Settling down to one finite value. :: conv
diverges; diverge; divergent :: calc2 analysis :: Not settling down to a finite value. It may grow without limit or keep bouncing around.
absolutely convergent; converges absolutely; absolute convergence :: :: A series that still converges when every term is made positive. Then its terms may be reordered without changing the sum.
conditionally convergent; converges conditionally; conditional convergence :: :: A series that converges only because positive and negative terms cancel. Reordering its terms can change the sum.
radius of convergence :: :: How far from its center a power series works. Within that distance it converges, beyond it diverges. :: rconv
Taylor series; Taylor polynomial; Taylor polynomials; Taylor expansion :: :: A polynomial, or endless power series, built to match a function's value and derivatives at one point: $\sum\frac{f^{(n)}(a)}{n!}(x-a)^n$. :: tayl
partial derivative; partial derivatives :: :: The rate of change when one variable moves and the others are held still.
gradient :: :: The vector of partial derivatives. It points in the direction of fastest increase, at right angles to the level curves. :: grad
directional derivative; directional derivatives :: :: The rate of change when moving in a chosen direction: the gradient dotted with a unit vector that way.
level curve; level curves :: :: A curve along which a function of two variables keeps the same value, like a contour line on a map. :: grad
tangent plane :: :: The flat plane that best fits a surface at a point, just as a tangent line fits a curve.
saddle point; saddle points :: calc3 linear pde riemannian sci :: A point that is flat but goes up in some directions and down in others, like a mountain pass. :: saddle
saddle; saddles :: diffeq dynamics :: A resting state that pulls solutions in along one direction and pushes them away along another, so almost all of them leave. :: saddlep
Lagrange multiplier; Lagrange multipliers :: :: A way to find the best value under a constraint. At the best point the two gradients are parallel: $\nabla f=\lambda\nabla g$.
Jacobian :: :: The matrix of all the partial derivatives of a map. Its determinant says how much the map stretches small areas or volumes.
cross product :: calc3 riemannian sci :: A vector at right angles to two given ones in 3D. Its length is the area of the parallelogram they span. :: cross
curvature :: calc3 :: How sharply a curve turns. A circle of radius $r$ has curvature $\frac1r$. :: curv
curvature :: riemannian manifolds sci :: How a space bends, seen from inside it. On a sphere, starting-parallel paths come together. On a saddle they spread apart. :: gcurv
arc length :: :: The distance measured along a curve.
vector field; vector fields :: :: An arrow attached to every point, like wind on a weather map. :: vfield
line integral; line integrals :: :: A total collected along a curve, such as the work done by a force along a path.
conservative; conservative field :: calc3 :: A field that is the gradient of some function. The work along a path depends only on where it starts and ends.
divergence :: calc3 pde sci :: How much a vector field spreads out from a point, like water from a tap. :: diverg
curl :: :: How much a vector field swirls around a point. :: curl
flux :: :: How much of a flow passes through a surface.
Green's theorem :: :: The circulation around a closed curve in the plane equals the total swirl inside it: $\oint_CP\,dx+Q\,dy=\iint_D(Q_x-P_y)\,dA$.
Stokes' theorem; Stokes's theorem :: :: The circulation around the edge of a surface equals the curl passing through it. More generally, $\int_M d\omega=\int_{\partial M}\omega$.
divergence theorem :: :: The flux out through a closed surface equals the total divergence inside.
row operations; row reduction; elimination :: linear numerical gradnum :: Swapping rows, scaling a row, or adding a multiple of one row to another. None of these changes the solutions of a linear system.
reduced row echelon form; RREF; rref :: :: The fully simplified form of a matrix: every leading entry is 1, with zeros above and below it, stepping to the right as you go down.
pivot; pivots :: linear numerical gradnum :: The first nonzero entry of a row after elimination. The number of pivots is the rank.
free variable; free variables :: linear diffeq :: An unknown that can take any value in the solution of a linear system. One free variable means infinitely many solutions.
determinant; determinants :: :: One number from a square matrix: how much it scales areas or volumes, with a minus sign if it flips them. Zero means the matrix can't be undone. :: det
invertible; inverse matrix; nonsingular :: linear abstract diffeq numerical gradnum reptheory :: Able to be undone. A square matrix is invertible exactly when its determinant isn't 0.
singular matrix; singular :: linear numerical gradnum :: Not invertible. A singular matrix squashes some direction to nothing, and its determinant is 0.
transpose :: :: The matrix flipped over its diagonal, so rows become columns.
vector space; vector spaces :: :: A set whose elements can be added and scaled by numbers, following the usual rules. Arrows, polynomials and functions all form vector spaces.
subspace; subspaces :: linear functional abstract gradalgebra reptheory :: A part of a vector space that contains 0 and stays closed under adding and scaling, like a line or plane through the origin.
linear combination; linear combinations :: :: A sum of multiples of vectors, $c_1v_1+\dots+c_kv_k$.
!span; spans; spanning set; the span :: linear functional :: The span of some vectors is everything you can reach by adding multiples of them.
linearly independent; linear independence :: :: None of the vectors is a combination of the others, so none is redundant.
linearly dependent :: :: At least one of the vectors is a combination of the others.
basis; bases :: linear functional abstract gradalgebra reptheory ant :: Building-block vectors: every vector is a combination of them in exactly one way. :: basis
basis :: topology :: A collection of open sets from which every open set can be made by unions, as intervals do on the line.
dimension; dimensions :: linear functional reptheory :: The number of vectors in a basis: how many independent directions there are.
rank :: linear diffeq numerical gradnum mathstats :: The number of independent rows (or columns) of a matrix: the dimension of everything it can output.
null space; nullspace :: :: All the vectors a matrix sends to 0. It is also called the kernel.
kernel :: linear functional gradnum :: Everything a linear map sends to 0. It is just $\{0\}$ exactly when the map is one-to-one.
kernel :: abstract gradalgebra commalg category algtop reptheory :: Everything a homomorphism sends to the identity (or 0). It is trivial exactly when the map is injective.
column space :: :: All combinations of a matrix's columns: every output $Ax$ it can give.
linear map; linear maps; linear transformation; linear transformations :: :: A map that respects adding and scaling: $T(au+bv)=aT(u)+bT(v)$. Grid lines stay straight, parallel and evenly spaced. :: lint
eigenvector; eigenvectors :: :: A nonzero vector whose direction a matrix doesn't change. It is only scaled: $Av=\lambda v$. :: eig
eigenvalue; eigenvalues :: :: The number $\lambda$ by which a matrix scales one of its eigenvectors: $Av=\lambda v$. :: eig
characteristic polynomial :: :: $\det(xI-A)$. Its roots are the eigenvalues of $A$.
diagonalizable; diagonalize; diagonalizes :: :: A matrix with enough eigenvectors to form a basis. In that basis it is just a list of scalings: $A=PDP^{-1}$.
inner product; inner products :: :: A generalized dot product. It gives lengths and angles in any vector space, even for functions.
orthogonal :: linear functional diffeq numerical gradnum mathstats reptheory sci :: At right angles: the inner product is 0.
orthonormal; orthonormal basis :: :: At right angles to each other and each of length 1.
orthogonal matrix; orthogonal matrices :: :: A real square matrix with $Q^TQ=I$. It rotates or reflects without changing any length.
Gram-Schmidt :: :: A recipe that turns a set of independent vectors into perpendicular ones, by subtracting from each its shadow on the earlier ones. :: gs
projection :: linear functional numerical gradnum hs calc3 sci :: The shadow of a vector on a line or subspace: the closest point of it. :: proj
least squares :: linear numerical gradnum mathstats sci :: Choosing the answer that makes the total of the squared errors as small as possible. :: lsq
positive definite :: :: A symmetric matrix with $x^TAx>0$ for every $x\neq0$. All its eigenvalues are positive, and the surface it gives is a bowl.
spectral theorem :: linear sci :: A symmetric matrix has perpendicular eigenvectors that form a basis, and all its eigenvalues are real.
singular value decomposition; SVD; singular value; singular values :: :: Every matrix is a rotation (or reflection), then a stretch along the axes, then another rotation: $A=U\Sigma V^T$. The stretches are the singular values. :: svd
Jordan form; Jordan blocks; Jordan block :: :: The simplest form of a matrix that may lack enough eigenvectors: eigenvalues on the diagonal, with some 1s just above it.
trace :: linear reptheory numerical ant :: The sum of the diagonal entries of a square matrix. It equals the sum of the eigenvalues.
differential equation; differential equations; ODE; ODEs :: :: An equation linking an unknown function to its own derivatives. Solving it means finding the function.
initial value problem; initial condition; initial conditions :: :: The value a solution must have at the start. It picks one solution out of many.
separable equation; separable equations :: diffeq :: A differential equation where everything with $y$ can go on one side and everything with $x$ on the other, then both sides are integrated.
separable :: topology functional :: Containing a countable set that comes as close as you like to every point, as the rationals do in $\R$.
integrating factor; integrating factors :: :: A function you multiply a linear equation by so that its left side becomes the derivative of a product.
slope field; slope fields :: :: A picture with a short dash at each point showing the slope a solution would have there. Solutions follow the dashes. :: sfield
equilibrium; equilibria; equilibrium point; equilibrium points :: diffeq dynamics sci :: A state that doesn't change once you are in it.
logistic growth; logistic equation; logistic :: diffeq sci dynamics calc2 :: Growth that starts out exponential and levels off at a limit: $y'=ry(1-\frac yK)$. :: logis
homogeneous equation; homogeneous equations :: diffeq :: A linear equation with nothing on the right-hand side but 0.
Wronskian :: :: A determinant made from functions and their derivatives. If it isn't 0 somewhere, the functions are independent.
resonance :: diffeq sci :: A large response when something is pushed at its own natural frequency. :: reson
damping; damped; overdamped; underdamped; critically damped :: diffeq sci :: Loss of energy that makes an oscillation die away. Light damping lets it swing as it fades. Heavy damping lets it creep back with no swing. :: damp
Laplace transform; Laplace transforms :: :: $F(s)=\int_0^\infty e^{-st}f(t)\,dt$. It turns derivatives into multiplication, so a differential equation becomes algebra.
Fourier series :: :: A repeating signal written as a sum of sines and cosines. :: fser
Fourier transform; Fourier transforms :: :: The recipe of frequencies in a signal: how much of each wave you need to rebuild it.
phase plane; phase portrait; phase portraits :: :: A picture of all the states of a system with arrows or curves showing how each one moves. :: spiral
!statement; proposition; propositions :: proofs discrete :: A sentence that is either true or false.
contrapositive :: :: "If not $Q$ then not $P$." It is always equivalent to "if $P$ then $Q$".
converse :: proofs geometry numtheory :: "If $Q$ then $P$", the original "if $P$ then $Q$" turned around. It may be false even when the original is true.
counterexample; counterexamples :: :: One example that shows a general claim is false.
proof by contradiction; by contradiction :: :: Assume the claim is false and show that this leads to something impossible.
mathematical induction; by induction; strong induction :: :: Prove the first case, then prove that each case forces the next. Like dominoes, they all fall. :: domino
quantifier; quantifiers :: proofs logic :: The words "for all" ($\forall$) and "there exists" ($\exists$). Their order matters.
equivalence relation; equivalence relations :: :: A relation that behaves like "is the same as": everything is related to itself, it works both ways, and it passes along chains.
equivalence class; equivalence classes :: :: All the things related to a given one by an equivalence relation. The classes split the set with no overlaps. :: part
partition; partitions :: proofs abstract analysis :: A way of cutting a set into pieces that don't overlap and leave nothing out. :: part
well defined; well-defined :: :: Giving the same answer whichever description of the input you choose. It needs checking when an input has several names, as $\frac12=\frac24$.
injective; injection :: :: One-to-one: different inputs always give different outputs. :: inj
surjective; surjection :: :: Onto: every element of the target is hit by something. :: surj
bijective; bijection; bijections :: :: A perfect pairing: every element of each set has exactly one partner. Two sets with a bijection have the same size. :: bij
countable; countably infinite; countably many :: :: Able to be listed as a first, second, third, and so on. The fractions are countable.
uncountable; uncountably many :: :: Too big to put in a list. The real numbers are uncountable.
pigeonhole principle; Pigeonhole; pigeonhole :: :: If more things than boxes are put into the boxes, some box gets at least two. :: pigeon
inclusion-exclusion; Inclusion-exclusion :: :: Counting overlapping sets: add the sizes, subtract the overlaps counted twice, and so on. $|A\cup B|=|A|+|B|-|A\cap B|$. :: incl
binomial coefficient; binomial coefficients :: :: $\binom nk$, the number of ways to choose $k$ things from $n$. They are the entries of Pascal's triangle.
derangement; derangements; Derangements :: :: A rearrangement that leaves nothing in its original place.
recurrence; recurrences; recurrence relation :: discrete numtheory sci numerical :: A rule that gives each term from earlier ones, like the Fibonacci rule $F_n=F_{n-1}+F_{n-2}$.
recurrent :: stochastic :: Sure to come back. A state is recurrent if the chain returns to it with probability 1.
generating function; generating functions :: :: A power series that stores a sequence as its coefficients, so that counting problems become algebra.
!graph; simple graph; connected graph; bipartite graph; the graph has :: discrete :: Dots (vertices) joined by lines (edges). It shows which things are connected. :: graphf
bipartite :: :: A graph whose vertices split into two groups with every edge going between the groups. :: bip
!tree; a tree; spanning tree; trees :: discrete :: A connected graph with no loops. With $n$ vertices it has exactly $n-1$ edges. :: treef
planar; planar graph :: discrete algtop :: Able to be drawn on paper with no edges crossing.
chromatic number :: :: The fewest colors needed so that no two joined vertices match. :: color
Euler circuit; Euler path; Eulerian :: :: A walk that uses every edge exactly once. A circuit also ends where it began, and exists in a connected graph exactly when every vertex has an even number of edges.
big-O; big O :: :: A way to describe growth while ignoring constant factors. $O(n^2)$ means at most some constant times $n^2$ for large $n$.
modular arithmetic; congruent modulo; congruence; congruences :: numtheory proofs discrete abstract sci :: Arithmetic with remainders, like hours on a clock. $a\equiv b\pmod n$ means $a-b$ is a multiple of $n$. :: clockf
coprime; relatively prime :: :: Sharing no common factor except 1, like 8 and 15.
primitive root; primitive roots :: numtheory :: A number whose powers give every invertible remainder modulo $n$.
quadratic residue; quadratic residues :: :: A nonzero remainder that is a perfect square modulo $p$. Modulo 7 they are 1, 2 and 4.
quadratic reciprocity; Quadratic reciprocity :: :: A surprising link: for odd primes $p\neq q$, it tells you whether $p$ is a square mod $q$ from whether $q$ is a square mod $p$.
multiplicative function; multiplicative :: numtheory :: A function with $f(mn)=f(m)f(n)$ whenever $m$ and $n$ share no factor.
sample space :: :: The set of all possible outcomes of a random experiment.
probability density; density function; pdf; joint density :: :: A curve whose area over a range gives the probability of landing there. Its height is not itself a probability. :: dens
cdf; cumulative distribution function; distribution function :: :: $F(x)=P(X\le x)$: the chance of being at or below $x$. It climbs from 0 to 1. :: cdf
Poisson distribution :: :: The number of events in a fixed time when they happen independently at a steady average rate, like calls per hour. :: pois
exponential distribution :: :: The waiting time until the next event when events happen at a steady rate. It is memoryless: having waited already doesn't help. :: expd
geometric distribution :: :: The number of independent tries up to and including the first success.
uniform distribution; uniformly distributed :: :: Every value in the range is equally likely.
covariance :: :: Whether two random quantities tend to rise together (positive) or in opposition (negative): $\E[(X-\mu_X)(Y-\mu_Y)]$.
marginal; marginals; marginal density :: probability mathstats :: The distribution of one variable alone, found by adding or integrating over the other.
moment generating function; mgf; MGF :: :: $M(t)=\E[e^{tX}]$. Its derivatives at 0 give the averages of $X$, $X^2$ and so on. Sums of independent variables multiply their mgfs.
law of large numbers; Law of large numbers :: :: The average of many independent results settles down to the expected value. :: lln
estimator; estimators :: :: A rule for guessing an unknown number from data, such as using the sample mean for the true mean.
unbiased; bias :: mathstats stats :: An estimator is unbiased if its guesses average out to the true value. The bias is how far off that average is.
likelihood; likelihood function :: mathstats probability :: The probability of the data you actually saw, viewed as a function of the unknown parameter.
maximum likelihood; MLE; MLEs :: :: Choosing the parameter value that makes the observed data most probable.
Fisher information :: :: How sharply the data pins down a parameter. More information means a smaller possible variance.
sufficient statistic; sufficient statistics; sufficient :: mathstats :: A summary that keeps everything the data says about the parameter. The rest can be thrown away.
consistent :: mathstats :: An estimator is consistent if it closes in on the true value as the sample grows.
power of the test; power of a test :: :: The chance of rejecting the null hypothesis when it really is false.
prior; prior distribution :: mathstats probability sci :: What you believe about an unknown before seeing the data, written as a distribution.
posterior; posterior distribution :: mathstats probability sci :: What you believe about an unknown after the data: proportional to prior times likelihood. :: post
credible interval; Credible interval :: :: A range that contains the unknown with a stated probability, given the data and the prior.
supremum; least upper bound :: :: The smallest number that is at least as big as everything in the set. It need not be in the set: the supremum of $(0,1)$ is 1. :: supf
infimum; greatest lower bound :: :: The largest number that is at most everything in the set. It need not be in the set.
Cauchy sequence; Cauchy sequences :: :: A sequence whose terms get as close to each other as you like. In a complete space, such a sequence always has a limit. :: conv
complete :: analysis functional riemannian measure topology :: Having no missing points: every Cauchy sequence has a limit inside. $\R$ is complete and $\Q$ is not.
complete :: mathstats :: A statistic $T$ is complete if the only function of $T$ with average 0 for every parameter value is 0 itself.
completeness :: analysis :: The property that every nonempty set with an upper bound has a least upper bound. It is what separates $\R$ from $\Q$.
limsup; lim sup; liminf :: :: The limsup is the largest value a sequence keeps coming back near. The liminf is the smallest. They agree exactly when there is a limit.
subsequence; subsequences :: :: What is left after deleting some terms of a sequence, keeping infinitely many in order.
metric space; metric spaces :: :: A set with a distance between points: never negative, zero only from a point to itself, the same both ways, and never shortened by a detour.
metric :: analysis topology functional :: A rule that measures the distance between two points.
open set; open sets :: :: A set where every point has some room around it that is still inside. It contains none of its edge. :: openf
closed set; closed sets :: :: A set that contains all its limit points, including its edge. It is the complement of an open set.
compact :: analysis topology algtop manifolds riemannian functional gradcomplex alggeom :: Every cover by open sets can be cut down to finitely many. In $\R^n$ this means closed and bounded. :: cover
compactness :: analysis topology functional :: Every cover by open sets can be cut down to finitely many. It lets infinite arguments behave like finite ones.
connected; connectedness :: topology algtop analysis complexvars gradcomplex manifolds :: All in one piece: it can't be split into two separate nonempty open parts. :: connf
uniformly continuous; uniform continuity; Uniformly continuous :: :: Continuous with one $\delta$ that works everywhere at once, so the function never gets too steep too fast.
Lipschitz :: :: Having limited steepness: $|f(x)-f(y)|\le L|x-y|$ for some fixed $L$.
pointwise convergence; pointwise; converges pointwise :: analysis measure functional gradcomplex diffeq :: At each point separately the values converge, possibly at very different speeds. :: pointw
uniform convergence; converges uniformly; uniformly convergent :: :: The whole graph gets close everywhere at the same time. This keeps limits of continuous functions continuous. :: unifc
equicontinuous; equicontinuity :: :: A family of functions that share one $\delta$ for each $\varepsilon$, so none of them is much wigglier than the rest.
contraction; contraction mapping :: analysis functional numerical dynamics :: A map that brings every pair of points closer by at least a fixed factor. On a complete space it has exactly one fixed point. :: cobw
fixed point; fixed points :: analysis numerical dynamics topology algtop sci abstract :: A point that a map doesn't move: $f(x)=x$. :: fixp
analytic; holomorphic; analytic function; holomorphic function :: complexvars gradcomplex :: Having a complex derivative throughout a region. That one condition makes it smooth and equal to its own power series. :: confm
Cauchy-Riemann equations; Cauchy-Riemann :: :: $u_x=v_y$ and $u_y=-v_x$. They say that $u+iv$ has a complex derivative, so it only turns and scales small shapes.
harmonic; harmonic function; harmonic functions :: complexvars gradcomplex pde riemannian :: Satisfying $\Delta u=0$. Its value at each point is the average over any circle around it, like a steady temperature.
branch cut; branch cuts; branch point :: :: A cut is a line removed from the plane so that a many-valued function such as $\log z$ has one clear value. The point it winds around is the branch point. :: bcut
contour integral; contour integrals; contour :: complexvars gradcomplex :: An integral along a curve in the complex plane.
winding number; winding numbers :: :: How many times a closed curve goes counterclockwise around a point. :: wind
singularity; singularities; isolated singularity; isolated singularities :: complexvars gradcomplex :: A point where an analytic function goes wrong. It may be removable, a pole, or essential.
!pole; a pole; poles; simple pole; simple poles :: complexvars gradcomplex ant :: A point where a function blows up like $\frac1{(z-a)^m}$. A simple pole has $m=1$. :: polef
essential singularity; essential singularities :: :: A wild singularity, neither removable nor a pole. Near it the function comes close to every complex value.
Laurent series :: :: A power series that also allows negative powers, for use around a singularity.
residue; residues :: complexvars gradcomplex :: The coefficient of $\frac1{z-a}$ in the Laurent series at $a$. It is the only term that survives integrating around $a$.
residue theorem; Residue theorem :: :: The integral around a closed curve is $2\pi i$ times the sum of the residues inside it. :: resf
conformal; conformal map; conformal maps :: :: Keeping angles the same. Small shapes may turn and change size but aren't distorted. :: confm
Möbius transformation; Mobius maps; Möbius map; Mobius map :: :: A map $z\mapsto\frac{az+b}{cz+d}$ with $ad\neq bc$. It sends circles and lines to circles and lines.
entire function; entire functions; entire :: complexvars gradcomplex :: Analytic on the whole complex plane, like $e^z$ or any polynomial.
!group; a group; groups; finite group; finite groups :: abstract gradalgebra reptheory algtop category :: A set of moves you can combine and undo: there is an associative product, an identity, and an inverse for everything. The symmetries of a shape form one. :: symm
abelian :: abstract gradalgebra algtop reptheory category ant commalg :: Order doesn't matter: $ab=ba$ for all elements.
subgroup; subgroups :: :: A subset of a group that is itself a group under the same product.
cyclic group; cyclic groups; cyclic :: abstract gradalgebra numtheory algtop ant :: A group made of the powers of a single element, like the turns of a wheel. :: clockf
generator; generators :: abstract gradalgebra algtop numtheory :: An element (or set of elements) from which everything in the group can be made.
order of an element; the order of :: abstract numtheory gradalgebra :: The smallest positive power that gives the identity. For a whole group, the order is the number of elements.
symmetric group :: :: All the rearrangements of $n$ things. It has $n!$ elements.
alternating group :: :: The even permutations: those made from an even number of swaps.
dihedral group; dihedral :: :: The symmetries of a regular polygon: its rotations and reflections. :: symm
permutation; permutations :: abstract gradalgebra reptheory :: A rearrangement: a bijection from a set to itself.
coset; cosets :: :: A shifted copy of a subgroup: $gH=\{gh:h\in H\}$. The cosets cut the group into equal-sized pieces. :: cosetf
normal subgroup; normal subgroups; normal :: abstract gradalgebra reptheory :: A subgroup unchanged by $h\mapsto ghg^{-1}$. These are exactly the subgroups you can divide by.
quotient group; quotient groups; factor group :: :: The group you get by treating a normal subgroup as the identity. Its elements are the cosets. :: cosetf
homomorphism; homomorphisms :: :: A map that respects the structure. For groups, $\varphi(ab)=\varphi(a)\varphi(b)$.
isomorphism; isomorphisms; isomorphic :: :: A perfect match of structure: a bijection that respects everything that matters. Isomorphic things are the same apart from names.
automorphism; automorphisms :: :: An isomorphism from something to itself: a symmetry of the structure.
group action; group actions; acts on :: abstract gradalgebra reptheory algtop manifolds sci :: A group moving the points of a set around, with products of elements acting one after the other.
orbit; orbits :: abstract gradalgebra reptheory :: All the places a group action can move a point to.
stabilizer; stabilizers :: abstract gradalgebra reptheory :: The group elements that leave a given point where it is.
!ring; a ring; rings; commutative ring; commutative rings :: abstract gradalgebra commalg alggeom ant category :: A set where you can add, subtract and multiply with the usual rules, but perhaps not divide. The integers are a ring.
ideal; ideals :: abstract gradalgebra commalg alggeom ant reptheory :: A subset of a ring closed under adding and under multiplying by anything in the ring, like the multiples of 5. You can divide the ring by it.
prime ideal; prime ideals :: :: A proper ideal where $ab\in P$ forces $a\in P$ or $b\in P$. The multiples of a prime number are one.
maximal ideal; maximal ideals :: :: A proper ideal with nothing between it and the whole ring. Dividing by it gives a field.
principal ideal; principal ideals; principal :: abstract gradalgebra commalg ant alggeom :: An ideal made of all multiples of one element.
integral domain; integral domains :: :: A commutative ring with $1\neq0$ where a product is 0 only if one of the factors is 0.
zero divisor; zero divisors :: :: A nonzero element that times some other nonzero element gives 0. Modulo 6, $2\cdot3=0$.
unique factorization; unique factorization domain; UFD :: :: Every element breaks into irreducible pieces in essentially one way, as whole numbers break into primes.
principal ideal domain; PID; PIDs :: :: An integral domain where every ideal is all the multiples of one element, like $\Z$ or $F[x]$.
irreducible polynomial; irreducible polynomials; irreducible :: abstract gradalgebra numtheory :: Not a product of smaller nontrivial factors: the prime numbers of the polynomial world.
!field; a field; fields; finite field; finite fields :: abstract gradalgebra commalg ant linear logic alggeom :: A number system where you can add, subtract, multiply, and divide by anything except 0, like $\Q$, $\R$ or the integers mod a prime.
field extension; field extensions; extension field :: :: A bigger field containing a smaller one, such as $\Q(\sqrt2)$ over $\Q$. Its degree is its dimension over the smaller field.
minimal polynomial :: abstract gradalgebra ant linear :: The smallest-degree polynomial with leading coefficient 1 that has the given number (or matrix) as a root.
topology :: topology algtop manifolds :: A choice of which sets count as open. It says what "near" means without using distances. The subject studies what survives stretching and bending.
homeomorphism; homeomorphic :: :: A continuous map with a continuous inverse. Homeomorphic spaces are the same up to stretching and bending. :: homeo
closure :: topology analysis functional alggeom :: A set together with all its limit points: the smallest closed set around it. :: openf
interior :: topology analysis :: The largest open set inside: the points with some room around them. :: openf
boundary :: topology analysis complexvars pde manifolds :: The edge: points that have both the set and its outside arbitrarily close. :: openf
limit point; limit points :: topology analysis :: A point that other points of the set come as close to as you like.
dense :: topology analysis functional measure gradnum alggeom :: Coming arbitrarily close to every point. The rationals are dense in $\R$.
Hausdorff :: :: Any two different points can be put in separate open sets that don't overlap. So limits are unique. :: haus
quotient space; quotient topology; quotient map :: topology algtop :: What you get by gluing points together. Gluing the ends of an interval gives a circle. :: gluef
product topology :: :: The natural topology on pairs (or longer lists) of points, with open boxes as building blocks. In an infinite product, only finitely many sides may be restricted.
path-connected; Path-connected :: :: Any two points can be joined by a continuous path inside the space. :: connf
homotopy; homotopic; homotopies :: topology algtop manifolds complexvars sci :: A continuous deformation of one map or path into another. :: homot
fundamental group :: :: The loops at a point, where two count as the same if one can be slid into the other. It detects holes. :: pi1
simply connected :: :: In one piece with no hole that a loop can catch on: every loop can be shrunk to a point. :: pi1
floating-point; floating point :: :: How computers store most numbers: a fixed number of significant digits and a power of 2. So most results are rounded.
machine epsilon; unit roundoff; rounding error; rounding errors :: :: The tiny relative error from storing a number with limited digits, about $10^{-16}$ in ordinary double precision.
condition number; condition numbers :: :: How much a problem can magnify small errors in its input. Large means ill-conditioned: even a perfect method gives doubtful answers.
backward stable :: :: A method whose computed answer is the exact answer to a very slightly changed problem.
Newton's method :: :: Find a root by following tangent lines: $x_{n+1}=x_n-\frac{f(x_n)}{f'(x_n)}$. Near a simple root, the number of correct digits roughly doubles each step. :: newt
bisection; Bisection :: :: Find a root by halving an interval where the function changes sign. Slow but sure.
interpolation; interpolate; interpolating polynomial :: numerical gradnum sci :: Drawing a curve exactly through given points to estimate values in between. :: interp
spline; splines; cubic spline :: :: A curve made of polynomial pieces joined smoothly. It avoids the wild swings of one high-degree polynomial.
quadrature :: numerical gradnum :: Estimating an integral by a weighted sum of function values.
order of convergence; quadratic convergence; converges quadratically :: numerical gradnum :: How fast errors shrink. Linear means a fixed factor per step. Quadratic means each error is about the square of the one before.
LU decomposition; LU factorization :: :: A matrix split into a lower triangular one times an upper triangular one. It is elimination, saved for reuse.
QR factorization; QR decomposition :: :: A matrix split into one with perpendicular unit columns times an upper triangular one. A safe way to solve least squares.
stiff; stiffness :: numerical gradnum :: A differential equation with very fast and very slow parts together. Simple methods need tiny steps to stay stable.
truncation error :: numerical gradnum :: The error from replacing an exact formula by a finite one, even with perfect arithmetic.
Euler's method; Euler method :: :: Follow the slope for a short step, then look again: $y_{n+1}=y_n+hf(t_n,y_n)$. :: eulerm
Runge-Kutta; Runge-Kutta method; Runge-Kutta methods :: :: Methods that sample the slope several times within each step for much better accuracy. The classic version has error of order $h^4$.
`);
