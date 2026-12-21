// Progress on Abbott's "Understanding Analysis" (2nd ed.), shown in the Learning section of the home page.
// To update: tick `done` on a section, and copy XP, level and streak from the Game tab of the tracker sheet.
export const study = {
  book: 'Understanding Analysis',
  author: 'Stephen Abbott',
  edition: '2nd ed.',
  goal: 'All 30 sections of Chapters 2–7 before Spring classes start',
  deadline: '2027-01-10',
  updated: '2026-12-21',
  xp: 0,
  level: 1,
  title: 'Hefei, 1922',
  streak: 0,
};

// Level stations: a homage to Chen Ning Yang's road to the 1957 Nobel Prize in Physics.
// Sources: nobelprize.org (Yang, biographical) and UChicago News (2025 obituary).
// `title` matches the level titles on the tracker's Game tab.
export const journey = [
  { year: 1922, place: 'Hefei', what: 'Born in Hefei, China', title: 'Hefei, 1922' },
  { year: 1942, place: 'Kunming', what: 'B.Sc., National Southwest Associated University', title: 'Kunming B.Sc., 1942' },
  { year: 1944, place: 'Kunming', what: 'M.Sc., Tsinghua University', title: 'Tsinghua M.Sc., 1944' },
  { year: 1946, place: 'Chicago', what: 'Arrives at the University of Chicago', title: 'Chicago, 1946' },
  { year: 1948, place: 'Chicago', what: 'Ph.D., University of Chicago', title: 'Chicago Ph.D., 1948' },
  { year: 1949, place: 'Princeton', what: 'Joins the Institute for Advanced Study', title: 'Princeton IAS, 1949' },
  { year: 1954, place: 'Princeton', what: 'Yang–Mills theory, with Robert Mills', title: 'Yang–Mills, 1954' },
  { year: 1956, place: 'Princeton', what: 'Questions parity conservation in weak interactions, with T. D. Lee', title: 'Parity paper, 1956' },
  { year: 1957, place: 'New York', what: "C. S. Wu's experiment confirms parity violation", title: 'Confirmed, 1957' },
  { year: 1957, place: 'Stockholm', what: 'Nobel Prize in Physics, with T. D. Lee', title: 'Nobel Prize, 1957' },
];

type Section = { id: string; title: string; done: boolean };
type Chapter = { n: number; title: string; sections: Section[] };

const s = (id: string, title: string, done = false): Section => ({ id, title, done });

export const chapters: Chapter[] = [
  { n: 2, title: 'Sequences and Series', sections: [
    s('2.2', 'The Limit of a Sequence'),
    s('2.3', 'The Algebraic and Order Limit Theorems'),
    s('2.4', 'The Monotone Convergence Theorem and Infinite Series'),
    s('2.5', 'Subsequences and the Bolzano–Weierstrass Theorem'),
    s('2.6', 'The Cauchy Criterion'),
    s('2.7', 'Properties of Infinite Series'),
    s('2.8', 'Double Summations and Products of Infinite Series'),
  ] },
  { n: 3, title: 'Basic Topology of R', sections: [
    s('3.2', 'Open and Closed Sets'),
    s('3.3', 'Compact Sets'),
    s('3.4', 'Perfect Sets and Connected Sets'),
    s('3.5', "Baire's Theorem"),
  ] },
  { n: 4, title: 'Functional Limits and Continuity', sections: [
    s('4.2', 'Functional Limits'),
    s('4.3', 'Continuous Functions'),
    s('4.4', 'Continuous Functions on Compact Sets'),
    s('4.5', 'The Intermediate Value Theorem'),
    s('4.6', 'Sets of Discontinuity'),
  ] },
  { n: 5, title: 'The Derivative', sections: [
    s('5.2', 'Derivatives and the Intermediate Value Property'),
    s('5.3', 'The Mean Value Theorems'),
    s('5.4', 'A Continuous Nowhere-Differentiable Function'),
  ] },
  { n: 6, title: 'Sequences and Series of Functions', sections: [
    s('6.2', 'Uniform Convergence of a Sequence of Functions'),
    s('6.3', 'Uniform Convergence and Differentiation'),
    s('6.4', 'Series of Functions'),
    s('6.5', 'Power Series'),
    s('6.6', 'Taylor Series'),
    s('6.7', 'The Weierstrass Approximation Theorem'),
  ] },
  { n: 7, title: 'The Riemann Integral', sections: [
    s('7.2', 'The Definition of the Riemann Integral'),
    s('7.3', 'Integrating Functions with Discontinuities'),
    s('7.4', 'Properties of the Integral'),
    s('7.5', 'The Fundamental Theorem of Calculus'),
    s('7.6', "Lebesgue's Criterion for Riemann Integrability"),
  ] },
];
