// Progress on Abbott's "Understanding Analysis" (2nd ed.), shown in the Learning section of the home page.
// To update: tick `done` on a section, and copy XP, level, streak and hours (Hours spent, Sections C3) from the tracker sheet.
export const study = {
  book: 'Understanding Analysis',
  author: 'Stephen Abbott',
  edition: '2nd ed.',
  goal: 'All 30 sections of Chapters 2–7 before Spring classes start',
  deadline: '2027-01-10',
  updated: '2027-01-02',
  xp: 1035,
  level: 4,
  title: 'Open-Set Explorer',
  streak: 0,
  hours: 23.29,
};

// Level titles, same as the tracker's Game tab.
export const levels = ['Epsilon Apprentice', 'Sequence Scout', 'Cauchy Cadet', 'Open-Set Explorer', 'Compact Knight',
  'Continuity Ranger', 'Derivative Duelist', 'Uniform Warden', 'Riemann Sage', 'Lebesgue Laureate'];

type Section = { id: string; title: string; done: boolean };
type Chapter = { n: number; title: string; sections: Section[] };

const s = (id: string, title: string, done = false): Section => ({ id, title, done });

export const chapters: Chapter[] = [
  { n: 2, title: 'Sequences and Series', sections: [
    s('2.2', 'The Limit of a Sequence', true),
    s('2.3', 'The Algebraic and Order Limit Theorems', true),
    s('2.4', 'The Monotone Convergence Theorem and Infinite Series', true),
    s('2.5', 'Subsequences and the Bolzano–Weierstrass Theorem', true),
    s('2.6', 'The Cauchy Criterion', true),
    s('2.7', 'Properties of Infinite Series'),
    s('2.8', 'Double Summations and Products of Infinite Series'),
  ] },
  { n: 3, title: 'Basic Topology of R', sections: [
    s('3.2', 'Open and Closed Sets', true),
    s('3.3', 'Compact Sets', true),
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
