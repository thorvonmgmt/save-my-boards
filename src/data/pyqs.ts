export interface PyqItem {
  id: string;
  year: string;
  marks: number;
  question: string;
}

export const CHAPTER_PYQS: Record<string, PyqItem[]> = {
  // Physics Class 12
  'phy-c1': [
    {
      id: 'pyq-phy-c1-1',
      year: '2025',
      marks: 3,
      question:
        'State Gauss’s law in electrostatics. Use it to derive an expression for the electric field due to a uniformly charged infinite plane sheet.',
    },
    {
      id: 'pyq-phy-c1-2',
      year: '2024',
      marks: 2,
      question:
        'Two point charges +q and -2q are placed at distance d apart. Find the location of the point where the electric field is zero.',
    },
    {
      id: 'pyq-phy-c1-3',
      year: '2023',
      marks: 5,
      question:
        'Derive the expression for the electric field of an electric dipole at a point on its (i) axial line and (ii) equatorial line.',
    },
  ],
  'phy-c2': [
    {
      id: 'pyq-phy-c2-1',
      year: '2025',
      marks: 3,
      question:
        'Derive the expression for the capacitance of a parallel plate capacitor with a dielectric slab of thickness t (t < d) inserted between the plates.',
    },
    {
      id: 'pyq-phy-c2-2',
      year: '2024',
      marks: 2,
      question:
        'Draw equipotential surfaces for (a) an isolated positive point charge and (b) a uniform electric field.',
    },
  ],
  'phy-c3': [
    {
      id: 'pyq-phy-c3-1',
      year: '2025',
      marks: 3,
      question:
        'Define drift velocity. Establish the relation between current and drift velocity, and hence deduce Ohm’s law.',
    },
    {
      id: 'pyq-phy-c3-2',
      year: '2023',
      marks: 3,
      question:
        'State Kirchhoff’s rules. Use them to obtain the balance condition for a Wheatstone bridge.',
    },
  ],
  'phy-c4': [
    {
      id: 'pyq-phy-c4-1',
      year: '2024',
      marks: 5,
      question:
        'State Biot–Savart law. Derive the expression for the magnetic field at a point on the axis of a circular current-carrying loop.',
    },
    {
      id: 'pyq-phy-c4-2',
      year: '2023',
      marks: 3,
      question:
        'Derive the expression for force per unit length between two infinitely long straight parallel current-carrying conductors. Define 1 Ampere.',
    },
  ],
  'phy-c9': [
    {
      id: 'pyq-phy-c9-1',
      year: '2025',
      marks: 5,
      question:
        'Draw a ray diagram of a compound microscope for final image formed at the least distance of distinct vision. Derive its magnifying power.',
    },
    {
      id: 'pyq-phy-c9-2',
      year: '2024',
      marks: 3,
      question:
        'Derive the Lens Maker’s formula for a thin convex lens.',
    },
  ],
  'phy-c14': [
    {
      id: 'pyq-phy-c14-1',
      year: '2025',
      marks: 3,
      question:
        'Explain the working of a full-wave rectifier using p-n junction diodes with a neat circuit diagram and input-output waveforms.',
    },
  ],

  // Chemistry Class 12
  'chem-c1': [
    {
      id: 'pyq-chem-c1-1',
      year: '2025',
      marks: 3,
      question:
        'State Henry’s law and Raoult’s law. Why do gases always tend to be less soluble in liquids as the temperature is raised?',
    },
    {
      id: 'pyq-chem-c1-2',
      year: '2024',
      marks: 3,
      question:
        'Calculate the osmotic pressure of a 5% (w/v) solution of urea at 300 K (Molar mass of urea = 60 g/mol, R = 0.0821 L atm K⁻¹ mol⁻¹).',
    },
  ],
  'chem-c2': [
    {
      id: 'pyq-chem-c2-1',
      year: '2025',
      marks: 3,
      question:
        'State Kohlrausch’s law of independent migration of ions. Calculate ΔG° and log Kc for the cell reaction at 298 K using the Nernst equation.',
    },
    {
      id: 'pyq-chem-c2-2',
      year: '2023',
      marks: 2,
      question:
        'Why does the conductivity of a solution decrease with dilution while molar conductivity increases?',
    },
  ],
  'chem-c3': [
    {
      id: 'pyq-chem-c3-1',
      year: '2024',
      marks: 3,
      question:
        'Show that for a first-order reaction, the time required for 99.9% completion is 10 times the half-life (t₁/₂) of the reaction.',
    },
  ],

  // Mathematics Class 12
  'math-c5': [
    {
      id: 'pyq-math-c5-1',
      year: '2025',
      marks: 4,
      question:
        'Find the value of k so that f(x) = { (k cos x)/(π - 2x), x ≠ π/2; 3, x = π/2 } is continuous at x = π/2.',
    },
    {
      id: 'pyq-math-c5-2',
      year: '2024',
      marks: 3,
      question:
        'If y = (tan⁻¹ x)², show that (x² + 1)² y₂ + 2x(x² + 1) y₁ = 2.',
    },
  ],
  'math-c7': [
    {
      id: 'pyq-math-c7-1',
      year: '2025',
      marks: 5,
      question:
        'Evaluate the definite integral: ∫₀^π (x sin x) / (1 + cos² x) dx.',
    },
    {
      id: 'pyq-math-c7-2',
      year: '2023',
      marks: 3,
      question:
        'Evaluate ∫ (eˣ (1 + sin x)) / (1 + cos x) dx.',
    },
  ],
  'math-c13': [
    {
      id: 'pyq-math-c13-1',
      year: '2024',
      marks: 5,
      question:
        'State Bayes’ theorem. A bag contains 4 red and 4 black balls; another bag contains 2 red and 6 black balls. One bag is selected at random and a ball drawn is found to be red. Find the probability it was drawn from the first bag.',
    },
  ],

  // Biology Class 12
  'bio-c1': [
    {
      id: 'pyq-bio-c1-1',
      year: '2025',
      marks: 5,
      question:
        'Explain double fertilization in angiosperms with a neat labeled diagram of a mature embryo sac.',
    },
  ],
  'bio-c5': [
    {
      id: 'pyq-bio-c5-1',
      year: '2024',
      marks: 5,
      question:
        'Describe the Hershey–Chase experiment that proved DNA is the genetic material. Draw the Lac Operon model in switched-on state.',
    },
  ],

  // Class 10
  'c10-mc1': [
    {
      id: 'pyq-c10-mc1-1',
      year: '2025',
      marks: 3,
      question: 'Prove that √5 is an irrational number.',
    },
  ],
  'c10-sc1': [
    {
      id: 'pyq-c10-sc1-1',
      year: '2024',
      marks: 3,
      question:
        'Define a redox reaction. Identify the substance oxidized and reduced in: MnO₂ + 4HCl → MnCl₂ + 2H₂O + Cl₂.',
    },
  ],
};

export function getChapterPyqs(
  chapterId: string,
  chapterTitle: string,
  subjectName: string
): PyqItem[] {
  if (CHAPTER_PYQS[chapterId]) {
    return CHAPTER_PYQS[chapterId];
  }
  const cleanTitle = chapterTitle.replace(/^Ch\s*\d+[–\-\d]*:\s*/i, '').replace(/\s*\(\d+\s*Marks\)/i, '');
  return [
    {
      id: `${chapterId}-pyq-1`,
      year: '2025',
      marks: 3,
      question: `[${subjectName}] Explain the core concepts and key derivations/applications of ${cleanTitle} with a suitable example.`,
    },
    {
      id: `${chapterId}-pyq-2`,
      year: '2024',
      marks: 2,
      question: `[${subjectName}] Competency-based short answer question on ${cleanTitle} (CBSE Board Pattern).`,
    },
  ];
}
