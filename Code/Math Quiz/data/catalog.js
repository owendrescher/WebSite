/* Class catalog. Guides and questions live in data/<class id>.js and load on demand.
   Graduate topic lists follow published qualifying-exam syllabi (see MQ.SYLLABI). */
(function () {
  const MQ = window.MQ;
  MQ.STAGES = [
    { id: "found", title: "Foundations", sub: "Number sense to pre-algebra" },
    { id: "hs", title: "High school", sub: "Algebra to precalculus" },
    { id: "ug", title: "Undergraduate", sub: "Calculus to a full math major" },
    { id: "grad", title: "Graduate", sub: "Core and qualifying-exam courses" },
  ];
  MQ.SYLLABI = {
    harvard: ["Harvard qualifying exam", "https://www.math.harvard.edu/graduate/study-the-qualifying-exam/the-qualifying-exam-syllabus/"],
    berkeley: ["UC Berkeley preliminary exam", "https://math.berkeley.edu/programs/graduate/prelim-exams"],
    ucla: ["UCLA qualifying exams", "https://ww3.math.ucla.edu/qualifying-exam-dates/"],
    wisc: ["Wisconsin qualifying exam", "https://math.wisc.edu/graduate/current-phd/qualifying-exams/topics/"],
    utexas: ["UT Austin prelims", "https://math.utexas.edu/information-graduate-students/preliminary-exams"],
    umd: ["Maryland exam syllabi", "https://math.umd.edu/old/graduate/exams/syllabi.html"],
  };
  const T = (s) => s.trim().split("\n").map((l) => { const i = l.indexOf(":"); return { id: l.slice(0, i).trim(), title: l.slice(i + 1).trim() }; });
  const LT = "https://math.libretexts.org/Bookshelves/", FM = LT + "PreAlgebra/Fundamentals_of_Mathematics_(Burzynski_and_Ellis)", PA = LT + "PreAlgebra/Prealgebra_2e_(OpenStax)", OS = "https://openstax.org/details/books/", KA = "https://www.khanacademy.org/math/", OCW = "https://ocw.mit.edu/courses/", AIM = "https://textbooks.aimath.org/textbooks/approved-textbooks/", JM = "https://www.jmilne.org/math/";
  const c = (stage, id, glyph, title, blurb, pre, topics, src, syl = []) => ({ stage, id, glyph, title, blurb, pre, topics: T(topics), src, syl });

  MQ.CATALOG = [
    /* ---------------- Foundations ---------------- */
    c("found", "arithmetic", "+\\,\\times", "Arithmetic", "The four operations on whole numbers, place value and the order of operations.", [], `
      place: Place value and rounding
      addsub: Adding and subtracting
      multiply: Multiplying
      divide: Dividing with remainders
      order: Order of operations
      word: Word problems`, [["Khan Academy: Arithmetic", KA + "arithmetic-home"], ["LibreTexts: Fundamentals of Mathematics", FM]]),
    c("found", "fractions", "\\tfrac{3}{4}", "Fractions and Decimals", "Parts of a whole, written as fractions and as decimals, and moving between them.", ["arithmetic"], `
      equiv: Equivalent fractions and simplifying
      compare: Comparing and ordering
      addfrac: Adding and subtracting fractions
      mulfrac: Multiplying and dividing fractions
      mixed: Mixed numbers
      decimals: Decimal arithmetic
      convert: Converting fractions and decimals`, [["OpenStax on LibreTexts: Fractions", PA + "/04%3A_Fractions"], ["LibreTexts: Intro to Fractions", FM + "/04%3A_Introduction_to_Fractions_and_Multiplication_and_Division_of_Fractions"]]),
    c("found", "ratios", "a:b", "Ratios and Percents", "Comparing quantities, scaling them, and reading percents fluently.", ["fractions"], `
      ratio: Ratios and equivalent ratios
      rates: Rates and unit rates
      proportion: Proportions
      percent: Percent of a quantity
      change: Percent increase and decrease
      interest: Simple interest, tax and tips`, [["LibreTexts: Ratios and Rates", FM + "/07%3A_Ratios_and_Rates"], ["OpenStax on LibreTexts: Percents", PA + "/06%3A_Percents"]]),
    c("found", "measurement", "\\triangle", "Shapes and Measurement", "Perimeter, area, volume, angles and units.", ["arithmetic"], `
      units: Converting units
      perimeter: Perimeter
      area: Area of basic shapes
      circles: Circles
      volume: Volume and surface area
      angles: Angles`, [["Khan Academy: Basic Geometry", KA + "basic-geo"], ["LibreTexts: Measurement and Geometry", FM + "/09%3A_Measurement_and_Geometry"]]),
    c("found", "prealgebra", "x", "Pre-Algebra", "Negative numbers, exponents, factors, and the first steps with letters.", ["fractions"], `
      integers: Integers and absolute value
      factors: Factors, primes, GCF and LCM
      exponents: Exponents and square roots
      expressions: Evaluating and simplifying expressions
      onestep: One-step equations
      twostep: Two-step equations
      coordplane: The coordinate plane`, [["OpenStax Prealgebra 2e", OS + "prealgebra-2e"], ["LibreTexts Prealgebra 2e", PA]]),

    /* ---------------- High school ---------------- */
    c("hs", "algebra1", "mx+b", "Algebra I", "Linear equations and inequalities, systems, polynomials and first quadratics.", ["prealgebra"], `
      linear: Linear equations
      inequalities: Linear inequalities
      slope: Slope and lines
      systems: Systems of equations
      expolaws: Exponent laws
      polynomials: Polynomial arithmetic
      factoring: Factoring
      quadratics: Solving quadratics`, [["OpenStax Elementary Algebra 2e", OS + "elementary-algebra-2e"], ["Khan Academy: Algebra 1", KA + "algebra"]]),
    c("hs", "geometry", "\\angle", "Geometry", "Congruence, similarity, circles, solids and geometric proof.", ["algebra1"], `
      anglesl: Lines, angles and parallels
      triangles: Triangles and congruence
      similarity: Similarity
      pythag: Pythagoras and special triangles
      quads: Polygons and quadrilaterals
      circleg: Circle theorems
      solids: Area and volume
      coord: Coordinate geometry`, [["Khan Academy: Geometry", KA + "geometry-home"], ["LibreTexts: Elementary College Geometry", LT + "Geometry/Elementary_College_Geometry_(Africk)"]]),
    c("hs", "algebra2", "x^2", "Algebra II", "Functions, polynomials, rational expressions, radicals, exponentials and logs.", ["algebra1"], `
      functions: Functions, composition and inverses
      quadform: Quadratics in depth
      polys: Polynomial division and zeros
      rational: Rational expressions and equations
      radicals: Radicals and rational exponents
      explog: Exponentials and logarithms
      complexn: Complex numbers
      sequences: Sequences and series`, [["OpenStax Intermediate Algebra 2e", OS + "intermediate-algebra-2e"], ["Khan Academy: Algebra 2", KA + "algebra-2-essentials"]]),
    c("hs", "trig", "\\sin\\theta", "Trigonometry", "Right triangles, the unit circle, identities and equations.", ["geometry", "algebra2"], `
      righttri: Right-triangle trigonometry
      radians: Radians and arc length
      unitcircle: The unit circle
      graphs: Graphs of sine and cosine
      identities: Identities
      equations: Trigonometric equations
      laws: Laws of sines and cosines`, [["Khan Academy: Trigonometry", KA + "trigonometry"], ["Yoshiwara: Trigonometry", AIM + "yoshiwara-trig/"]]),
    c("hs", "precalc", "f\\circ g", "Precalculus", "Everything calculus assumes: function behavior, conics, vectors, matrices and a first look at limits.", ["algebra2", "trig"], `
      transform: Transforming functions
      ratgraphs: Rational functions and asymptotes
      explogeq: Exponential and log equations
      conics: Conic sections
      vectors: Vectors in the plane
      polar: Polar coordinates and complex form
      matrices: Matrices and systems
      limitsintro: A first look at limits`, [["OpenStax Precalculus 2e", OS + "precalculus-2e"], ["Stitz and Zeager: Precalculus", "https://www.stitz-zeager.com/"]]),
    c("hs", "stats", "\\bar{x}", "Intro Statistics", "Describing data, basic probability, the normal curve and first inference.", ["algebra1"], `
      center: Center and spread
      displays: Reading displays of data
      regression: Scatterplots and regression
      basicprob: Basic probability
      counting: Counting
      binomial: Random variables and the binomial
      normal: The normal distribution
      inference: Confidence intervals and tests`, [["OpenStax Introductory Statistics 2e", OS + "introductory-statistics-2e"], ["OpenIntro Statistics", "https://www.openintro.org/book/os/"]]),

    /* ---------------- Undergraduate ---------------- */
    c("ug", "calc1", "\\frac{dy}{dx}", "Calculus I", "Limits, derivatives, their applications, and the Fundamental Theorem.", ["precalc"], `
      limits: Limits and continuity
      defderiv: The derivative
      rules: Differentiation rules
      chain: Chain rule and implicit differentiation
      related: Related rates and linear approximation
      extrema: Extrema and curve shape
      optimize: Optimization
      integrals: Integrals and the Fundamental Theorem`, [["OpenStax Calculus 1", OS + "calculus-volume-1"], ["MIT OCW 18.01SC", OCW + "18-01sc-single-variable-calculus-fall-2010/"]]),
    c("ug", "calc2", "\\int", "Calculus II", "Integration techniques, applications of integrals, sequences, series and Taylor series.", ["calc1"], `
      subparts: Substitution and integration by parts
      trigint: Trig integrals and substitution
      partial: Partial fractions
      improper: Improper integrals
      areavol: Area, volume and arc length
      seqser: Sequences and series
      tests: Convergence tests
      taylor: Power and Taylor series`, [["OpenStax Calculus 2", OS + "calculus-volume-2"], ["Active Calculus", "https://activecalculus.org/"]]),
    c("ug", "calc3", "\\nabla f", "Multivariable Calculus", "Partial derivatives, multiple integrals and vector calculus.", ["calc2"], `
      space: Vectors, lines and planes
      curves: Vector functions and curves
      partials: Partial derivatives and the chain rule
      gradient: Gradients and tangent planes
      optim: Extrema and Lagrange multipliers
      multint: Double and triple integrals
      lineint: Line integrals and Green's theorem
      surface: Surface integrals, Stokes and divergence`, [["OpenStax Calculus 3", OS + "calculus-volume-3"], ["MIT OCW 18.02SC", OCW + "18-02sc-multivariable-calculus-fall-2010/"]]),
    c("ug", "linear", "A\\mathbf{x}", "Linear Algebra", "Systems, vector spaces, linear maps, eigenvalues and inner products.", ["precalc"], `
      systems: Systems and row reduction
      matrices: Matrix algebra and inverses
      det: Determinants
      spaces: Vector spaces, basis and dimension
      maps: Linear maps and rank-nullity
      eigen: Eigenvalues and diagonalization
      inner: Inner products and least squares
      canonical: Spectral theorem, SVD and Jordan form`, [["Hefferon: Linear Algebra", "https://hefferon.net/linearalgebra/"], ["Axler: Linear Algebra Done Right", "https://linear.axler.net/"]], ["berkeley"]),
    c("ug", "diffeq", "y'=f", "Differential Equations", "First- and second-order equations, systems, Laplace transforms and Fourier series.", ["calc2"], `
      separable: Separable and first-order linear
      exact: Exact equations and slope fields
      models: Modeling with first-order equations
      second: Second-order homogeneous
      forced: Undetermined coefficients and resonance
      laplace: Laplace transforms
      systemsde: Linear systems and phase planes
      fourier: Fourier series and the heat equation`, [["Lebl: Notes on Diffy Qs", "https://www.jirka.org/diffyqs/"], ["MIT OCW 18.03SC", OCW + "18-03sc-differential-equations-fall-2011/"]]),
    c("ug", "proofs", "\\therefore", "Introduction to Proofs", "Logic, sets, functions and the standard methods of proof.", ["algebra2"], `
      logic: Statements, connectives and truth tables
      quantifiers: Quantifiers and negation
      direct: Direct proof and cases
      contra: Contrapositive and contradiction
      induction: Induction
      sets: Sets and set identities
      relations: Relations and equivalence classes
      functionsp: Injections, surjections and cardinality`, [["Hammack: Book of Proof", "https://richardhammack.github.io/BookOfProof/"], ["Sundstrom: Mathematical Reasoning", AIM + "sundstrom/"]]),
    c("ug", "discrete", "\\binom{n}{k}", "Discrete Mathematics", "Counting, recurrences, graphs and algorithms.", ["algebra2"], `
      counting: Counting principles
      binom: Binomial coefficients
      pie: Inclusion-exclusion and pigeonhole
      recur: Recurrence relations
      genfun: Generating functions
      graphs: Graphs, trees and connectivity
      planar: Coloring, planarity and matchings
      algorithms: Asymptotics and algorithms`, [["Levin: Discrete Mathematics", "https://discrete.openmathbooks.org/dmoi4.html"], ["MIT OCW 6.042J", OCW + "6-042j-mathematics-for-computer-science-fall-2010/"]]),
    c("ug", "numtheory", "a\\equiv b", "Number Theory", "Divisibility, congruences, primes and quadratic reciprocity.", ["proofs"], `
      divis: Divisibility and the Euclidean algorithm
      primes: Primes and unique factorization
      congr: Congruences
      crt: Linear congruences and the CRT
      fermat: Fermat, Euler and RSA
      arithfun: Arithmetic functions
      primroots: Orders and primitive roots
      quadrec: Quadratic residues and reciprocity`, [["Stein: Elementary Number Theory", "https://wstein.org/ent/"], ["MIT OCW 18.781", OCW + "18-781-theory-of-numbers-spring-2012/"]]),
    c("ug", "probability", "\\mathbb{P}", "Probability", "Random variables, distributions, expectation and limit theorems.", ["calc2"], `
      axioms: Axioms and counting
      condit: Conditional probability and Bayes
      discreterv: Discrete random variables
      contrv: Continuous random variables
      expect: Expectation and variance
      joint: Joint distributions and covariance
      mgf: Moment generating functions
      limitth: Law of large numbers and the CLT`, [["Pishro-Nik: Probability Course", "https://www.probabilitycourse.com/"], ["MIT OCW 18.600", OCW + "18-600-probability-and-random-variables-fall-2019/"]]),
    c("ug", "mathstats", "\\hat{\\theta}", "Mathematical Statistics", "Estimation, sufficiency, testing and linear models.", ["probability"], `
      sampling: Sampling distributions
      estim: Method of moments and MLE
      quality: Bias, MSE and the Cramer-Rao bound
      suff: Sufficiency and completeness
      ci: Confidence intervals
      testing: Hypothesis tests and Neyman-Pearson
      linmod: Linear regression
      bayes: Bayesian inference`, [["MIT OCW 18.650", OCW + "18-650-statistics-for-applications-fall-2016/"], ["Siegrist: Random", "https://www.randomservices.org/random/"]], ["umd"]),
    c("ug", "analysis", "\\varepsilon,\\delta", "Real Analysis", "Calculus rebuilt with proof: completeness, limits, continuity and convergence.", ["calc2", "proofs"], `
      reals: The real numbers and suprema
      seqs: Sequences and Cauchy completeness
      series: Series
      metric: Open, closed and compact sets
      contin: Continuity and uniform continuity
      diff: Differentiation and the mean value theorem
      riemann: The Riemann integral
      uniform: Uniform convergence`, [["Lebl: Basic Analysis", "https://www.jirka.org/ra/"], ["MIT OCW 18.100A", OCW + "18-100a-real-analysis-fall-2020/"]], ["berkeley", "ucla"]),
    c("ug", "complexvars", "e^{i\\theta}", "Complex Variables", "Analytic functions, contour integrals, residues and conformal maps.", ["calc3"], `
      plane: Complex arithmetic and roots
      analytic: Analytic functions and Cauchy-Riemann
      elementary: Exponential, log and branches
      contour: Contour integrals and Cauchy's theorem
      cauchyf: Cauchy's integral formula
      laurent: Taylor and Laurent series
      residues: Residues and real integrals
      conformal: Mobius and conformal maps`, [["Beck et al.: A First Course in Complex Analysis", "https://matthbeck.github.io/complex.html"], ["MIT OCW 18.04", OCW + "18-04-complex-variables-with-applications-spring-2018/"]], ["berkeley"]),
    c("ug", "abstract", "G/H", "Abstract Algebra", "Groups, rings and fields.", ["proofs", "linear"], `
      groups: Groups and subgroups
      cyclic: Cyclic groups and order
      perms: Permutation groups
      cosets: Cosets, Lagrange and quotients
      homs: Homomorphisms and isomorphism theorems
      rings: Rings and ideals
      polyrings: Polynomial rings and factorization
      fields: Field extensions and finite fields`, [["Judson: Abstract Algebra", "https://judsonbooks.org/abstract-algebra-theory-and-applications/"], ["MIT OCW 18.703", OCW + "18-703-modern-algebra-spring-2013/"]], ["berkeley"]),
    c("ug", "topology", "\\mathcal{T}", "Topology", "Topological spaces, continuity, compactness, connectedness and the fundamental group.", ["analysis"], `
      spacest: Topologies and bases
      closure: Closure, interior and boundary
      contt: Continuity and homeomorphism
      products: Subspaces, products and quotients
      connected: Connectedness
      compact: Compactness
      separation: Separation and countability
      fundgp: A first look at the fundamental group`, [["MIT OCW 18.901", OCW + "18-901-introduction-to-topology-fall-2004/"], ["Toronto MAT327 notes", "https://www.math.toronto.edu/ivan/mat327/"]]),
    c("ug", "numerical", "x_{n+1}", "Numerical Analysis", "Approximating roots, integrals, linear systems and differential equations, with error bounds.", ["calc2", "linear"], `
      floating: Floating point and error
      roots: Root finding
      interp: Interpolation
      quad: Numerical integration
      linsys: Solving linear systems
      leastsq: Least squares and QR
      odes: Solving ODEs numerically`, [["Driscoll and Braun: Fundamentals of Numerical Computation", "https://fncbook.com/"], ["MIT OCW 18.330", OCW + "18-330-introduction-to-numerical-analysis-spring-2012/"]]),

    /* ---------------- Graduate ---------------- */
    c("grad", "gradalgebra", "\\mathrm{Gal}", "Graduate Algebra", "Group actions and Sylow theory, modules over a PID, tensor products and Galois theory.", ["abstract"], `
      actions: Group actions and the class equation
      sylow: Sylow theorems
      solvable: Solvable, nilpotent and free groups
      ringsg: PIDs, UFDs and factorization
      modules: Modules over a PID and canonical forms
      tensor: Tensor, Hom and exactness
      fieldsg: Splitting fields and separability
      galois: Galois theory`, [["Sharifi: Abstract Algebra", "https://www.math.ucla.edu/~sharifi/notes/algebra.html"], ["Milne: Fields and Galois Theory", JM + "CourseNotes/ft.html"]], ["harvard", "ucla", "wisc"]),
    c("grad", "measure", "\\int f\\,d\\mu", "Measure and Integration", "Lebesgue measure, the convergence theorems, L^p spaces and differentiation.", ["analysis"], `
      sigma: Sigma-algebras and measures
      lebesgue: Lebesgue measure and measurable functions
      integral: The integral and convergence theorems
      modes: Modes of convergence, Egorov and Lusin
      fubini: Product measures and Fubini
      lp: L^p spaces
      signed: Signed measures and Radon-Nikodym
      differ: Differentiation and absolute continuity`, [["Axler: Measure, Integration and Real Analysis", "https://measure.axler.net/"], ["Tao: An Introduction to Measure Theory", "https://terrytao.wordpress.com/books/an-introduction-to-measure-theory/"]], ["harvard", "ucla", "utexas"]),
    c("grad", "functional", "\\mathcal{B}(H)", "Functional Analysis", "Banach and Hilbert spaces, the big theorems, weak topologies, spectra and distributions.", ["measure"], `
      banach: Normed and Banach spaces
      hilbert: Hilbert spaces
      hahn: Hahn-Banach and duality
      baire: Baire category and its consequences
      weak: Weak and weak-star topologies
      compactop: Compact operators and Fredholm theory
      spectral: Spectral theory
      fourierd: Fourier transform and distributions`, [["MIT OCW 18.102", OCW + "18-102-introduction-to-functional-analysis-spring-2021/"], ["Teschl: Topics in Functional Analysis", "https://www.mat.univie.ac.at/~gerald/ftp/book-fa/"]], ["ucla", "wisc", "utexas"]),
    c("grad", "gradcomplex", "\\oint", "Graduate Complex Analysis", "Residue theory in depth, normal families, the Riemann mapping theorem and entire functions.", ["complexvars", "analysis"], `
      cauchyg: Cauchy theory, Liouville and Morera
      maxmod: Maximum modulus and the Schwarz lemma
      residueg: Residue calculus
      argument: Argument principle and Rouche
      normal: Normal families and Riemann mapping
      harmonic: Harmonic functions
      entire: Infinite products and entire functions
      special: Gamma, zeta, elliptic functions and Picard`, [["Tao: 246A Complex Analysis", "https://terrytao.wordpress.com/category/teaching/246a-complex-analysis/"], ["Lebl: Guide to Cultivating Complex Analysis", "https://www.jirka.org/ca/"]], ["harvard", "ucla", "wisc"]),
    c("grad", "algtop", "\\pi_1(X)", "Algebraic Topology", "Fundamental groups, covering spaces, homology, cohomology and duality.", ["topology", "gradalgebra"], `
      homotopy: Homotopy and the fundamental group
      vankampen: Van Kampen's theorem
      covering: Covering spaces
      homology: Simplicial and singular homology
      exactmv: Exact sequences and Mayer-Vietoris
      cellular: CW complexes and degree
      cohom: Cohomology and cup products
      duality: Poincare duality and higher homotopy`, [["Hatcher: Algebraic Topology", "https://pi.math.cornell.edu/~hatcher/AT/ATpage.html"], ["MIT OCW 18.905", OCW + "18-905-algebraic-topology-i-fall-2016/"]], ["harvard", "ucla", "wisc"]),
    c("grad", "manifolds", "T_pM", "Smooth Manifolds", "Tangent spaces, submersions, vector fields, forms, Stokes and de Rham cohomology.", ["calc3", "topology"], `
      charts: Charts and smooth structures
      tangent: Tangent vectors and differentials
      submanifolds: Immersions, submersions and regular values
      transverse: Sard, transversality and degree
      vfields: Vector fields, flows and brackets
      forms: Differential forms
      stokes: Integration and Stokes' theorem
      derham: De Rham cohomology`, [["MIT OCW 18.965", OCW + "18-965-geometry-of-manifolds-fall-2004/"], ["Petersen: geometry notes (UCLA)", "https://www.math.ucla.edu/~petersen/"]], ["harvard", "ucla", "utexas"]),
    c("grad", "riemannian", "R_{ijkl}", "Riemannian Geometry", "Metrics, connections, geodesics, curvature and how curvature controls topology.", ["manifolds"], `
      surfaces: Curves and surfaces in space
      metrics: Riemannian metrics
      connections: Connections and parallel transport
      geodesics: Geodesics and the exponential map
      curvature: Curvature
      gaussbonnet: Gauss-Bonnet
      jacobi: Jacobi fields and comparison theorems`, [["Bishop: Riemannian Geometry", "https://arxiv.org/abs/1303.5390"], ["Gallier and Quaintance: Geometry and Lie Groups", "https://www.cis.upenn.edu/~jean/gbooks/manif.html"]], ["harvard", "wisc"]),
    c("grad", "commalg", "R_{\\mathfrak{p}}", "Commutative Algebra", "Localization, Noetherian rings, integral extensions, completion and dimension.", ["gradalgebra"], `
      primesp: Prime ideals and Spec
      localize: Localization
      nakayama: Modules and Nakayama's lemma
      noether: Noetherian rings and primary decomposition
      integralx: Integral extensions and going up
      nullst: Noether normalization and the Nullstellensatz
      dvr: DVRs and Dedekind domains
      dim: Completion and dimension theory`, [["Milne: Primer of Commutative Algebra", JM + "xnotes/ca.html"], ["MIT OCW 18.705", OCW + "18-705-commutative-algebra-fall-2008/"]], ["ucla", "wisc"]),
    c("grad", "alggeom", "\\mathbb{P}^n", "Algebraic Geometry", "Varieties, morphisms, curves, divisors and an introduction to schemes.", ["commalg"], `
      affine: Affine varieties
      projective: Projective varieties
      morphisms: Morphisms and rational maps
      smooth: Dimension, tangent spaces and smoothness
      bezout: Degree, Hilbert polynomials and Bezout
      divisors: Divisors and line bundles
      curvesag: Curves and Riemann-Roch
      schemes: Sheaves and schemes`, [["Vakil: The Rising Sea", "https://math.stanford.edu/~vakil/216blog/"], ["Milne: Algebraic Geometry", JM + "CourseNotes/ag.html"]], ["harvard"]),
    c("grad", "reptheory", "\\chi_V", "Representation Theory", "Characters of finite groups, induction, and Lie algebras through sl(2) and root systems.", ["gradalgebra"], `
      reps: Representations and Maschke
      characters: Characters and orthogonality
      tables: Character tables
      induced: Induction and Frobenius reciprocity
      symmetric: Symmetric groups and Young diagrams
      liealg: Lie groups and Lie algebras
      sl2: Representations of sl(2)
      roots: Root systems and weights`, [["Etingof et al.: Introduction to Representation Theory", "https://arxiv.org/abs/0901.0827"], ["Kirillov: Lie Groups and Lie Algebras", "https://www.math.stonybrook.edu/~kirillov/liegroups/"]], ["harvard", "ucla"]),
    c("grad", "ant", "\\mathcal{O}_K", "Algebraic Number Theory", "Rings of integers, ideal factorization, class groups, units and local fields.", ["gradalgebra", "numtheory"], `
      numfields: Number fields, norm and trace
      integers: Rings of integers and discriminants
      ideals: Factoring ideals
      split: Splitting and ramification
      classgp: The class group and Minkowski's bound
      units: Dirichlet's unit theorem
      cyclo: Cyclotomic fields and Frobenius
      local: p-adic numbers and local fields`, [["Milne: Algebraic Number Theory", JM + "CourseNotes/ant.html"], ["MIT OCW 18.785", OCW + "18-785-number-theory-i-fall-2021/"]]),
    c("grad", "pde", "\\Delta u", "Partial Differential Equations", "Laplace, heat and wave equations, characteristics, Sobolev spaces and weak solutions.", ["diffeq", "measure"], `
      first: First-order equations and characteristics
      laplacee: Laplace's equation
      heat: The heat equation
      wave: The wave equation
      shocks: Conservation laws and shocks
      sobolev: Sobolev spaces
      elliptic: Weak solutions and Lax-Milgram
      calcvar: Calculus of variations`, [["Hunter: Notes on PDEs", "https://www.math.ucdavis.edu/~hunter/pdes/pdes.html"], ["MIT OCW 18.156", OCW + "18-156-differential-analysis-ii-partial-differential-equations-and-fourier-analysis-spring-2016/"]], ["umd", "ucla", "utexas"]),
    c("grad", "dynamics", "\\dot{x}", "ODEs and Dynamical Systems", "Existence theory, stability, phase portraits, bifurcations and chaos.", ["diffeq", "analysis"], `
      exist: Existence, uniqueness and Gronwall
      linsysd: Linear systems and the matrix exponential
      stability: Linearization and stability
      lyapunov: Lyapunov functions
      limitc: Limit cycles and Poincare-Bendixson
      bifurc: Bifurcations
      maps: Discrete maps and chaos`, [["Teschl: ODEs and Dynamical Systems", "https://www.mat.univie.ac.at/~gerald/ftp/book-ode/"], ["MIT OCW 18.385J", OCW + "18-385j-nonlinear-dynamics-and-chaos-fall-2014/"]], ["umd", "ucla"]),
    c("grad", "gradprob", "\\mathcal{F}_n", "Measure-Theoretic Probability", "Independence, laws of large numbers, characteristic functions, conditioning and martingales.", ["measure", "probability"], `
      indep: Random variables and independence
      borelc: Borel-Cantelli and zero-one laws
      lln: Laws of large numbers
      weakc: Weak convergence
      charf: Characteristic functions and the CLT
      condexp: Conditional expectation
      martingale: Martingales
      stopping: Optional stopping and convergence`, [["Durrett: Probability: Theory and Examples", "https://sites.math.duke.edu/~rtd/PTE/pte.html"], ["MIT OCW 18.175", OCW + "18-175-theory-of-probability-spring-2014/"]], ["utexas", "umd"]),
    c("grad", "stochastic", "dB_t", "Stochastic Processes", "Markov chains, Poisson processes, Brownian motion and Ito calculus.", ["probability", "linear"], `
      markov: Markov chains
      station: Stationary distributions and convergence
      hitting: Hitting times and random walks
      poisson: Poisson processes
      ctmc: Continuous-time chains and queues
      brownian: Brownian motion
      ito: Ito's formula
      sde: Stochastic differential equations`, [["MIT OCW 15.070J", OCW + "15-070j-advanced-stochastic-processes-fall-2013/"], ["Durrett: Essentials of Stochastic Processes", "https://sites.math.duke.edu/~rtd/EOSP/eosp.html"]], ["utexas", "umd"]),
    c("grad", "gradnum", "\\kappa(A)", "Advanced Numerical Analysis", "Conditioning, Krylov methods, stiff ODEs, finite differences and finite elements.", ["numerical", "measure"], `
      condition: Conditioning and stability
      factor: QR, SVD and eigenvalue algorithms
      krylov: Iterative and Krylov methods
      approx: Approximation and Gauss quadrature
      stiff: Runge-Kutta, multistep and stiffness
      fdm: Finite differences and Lax equivalence
      fem: Finite elements`, [["MIT OCW 18.335J", OCW + "18-335j-introduction-to-numerical-methods-spring-2019/"], ["MIT OCW 18.336", OCW + "18-336-numerical-methods-for-partial-differential-equations-spring-2009/"]], ["ucla", "wisc", "umd"]),
    c("grad", "logic", "\\vdash", "Logic and Set Theory", "First-order logic, completeness, computability, incompleteness, ordinals and cardinals.", ["proofs"], `
      fol: First-order languages and structures
      deduct: Deduction, soundness and completeness
      compactl: Compactness and Lowenheim-Skolem
      models: Model theory: types and quantifier elimination
      comput: Computability
      incomplete: Incompleteness
      ordinals: ZFC and ordinals
      cardinals: Cardinals and the axiom of choice`, [["Open Logic Project", "https://openlogicproject.org/"], ["Leary and Kristiansen: Friendly Introduction to Logic", AIM + "leary-kristiansen/"]], ["ucla", "wisc"]),
    c("grad", "category", "\\mathrm{Ext}", "Categories and Homological Algebra", "Functors, limits, adjunctions, resolutions, and Ext and Tor.", ["gradalgebra"], `
      cats: Categories and functors
      nat: Natural transformations and Yoneda
      limitsc: Limits and colimits
      adjoint: Adjunctions
      abelian: Abelian categories and diagram lemmas
      complexes: Chain complexes and homotopy
      resolve: Projective and injective resolutions
      exttor: Ext and Tor`, [["Leinster: Basic Category Theory", "https://arxiv.org/abs/1612.09375"], ["Sharifi: Homological Algebra", "https://www.math.ucla.edu/~sharifi/notes/homalg.html"]], ["ucla", "umd"]),
  ];
  /* Links to science live in data/science-*.js. A field is [name shown, other words that should find it]. */
  MQ.FIELDS = {
    quantum: ["Quantum physics", "quantum mechanics theory modern physics atomic subatomic schrodinger"],
    particle: ["Particle physics", "quantum field theory high energy physics standard model subatomic"],
    mechanics: ["Classical mechanics", "physics motion force newton newtonian"],
    relativity: ["Relativity and gravity", "physics einstein spacetime gravitation"],
    em: ["Electricity and magnetism", "physics electromagnetism electrical electronics circuits"],
    waves: ["Waves and optics", "physics light sound acoustics"],
    thermo: ["Heat and statistical physics", "physics thermodynamics statistical mechanics temperature entropy"],
    fluids: ["Fluid dynamics", "physics flow aerodynamics hydrodynamics"],
    materials: ["Materials science", "physics condensed matter solid state crystals engineering"],
    space: ["Astronomy and space", "physics astrophysics cosmology planets stars orbit"],
    chem: ["Chemistry", "chemical molecules reactions"],
    bio: ["Biology", "life science biological"],
    genetics: ["Genetics", "biology dna genes genome heredity evolution"],
    medicine: ["Medicine and health", "biology medical epidemiology drugs disease"],
    neuro: ["Neuroscience", "biology brain neurons nerve"],
    earth: ["Earth and climate", "geology geoscience weather meteorology ocean environment"],
    eng: ["Engineering", "technology control signals structures robotics"],
    computing: ["Computer science", "computing information algorithms data machine learning ai"],
  };
  /* Videos for study guides: MQ.VID[class][topic] = [{id, title, by, len, at, note}], from data/videos-*.js */
  MQ.VID = {};
  MQ.VIDEO_FILES = ["school", "ug1", "ug2", "grad1", "grad2"];
  MQ.videos = (id, topics) => { MQ.VID[id] = topics; };
  MQ.SCI = {};
  MQ.SCI_FILES = ["school", "ug", "grad1", "grad2"];
  MQ.WORD_FILES = ["school", "ug", "grad", "science"];
  MQ.sci = (id, list) => { MQ.SCI[id] = list; };
  MQ.course = (id) => MQ.CATALOG.find((k) => k.id === id);
})();
