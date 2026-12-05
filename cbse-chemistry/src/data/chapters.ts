export type Branch = "Physical" | "Inorganic" | "Organic";

export interface KeyFormula {
  label: string;
  expression: string;
}

export interface Chapter {
  id: number;
  unit: string;
  title: string;
  branch: Branch;
  marks: number;
  difficulty: "Core" | "High Yield" | "Scoring";
  summary: string;
  ncertPart: "Part I" | "Part II";
  visualTheme: string;
  lectureCount: number;
  studyNote: string;
  topics: string[];
  keyFormulas: KeyFormula[];
  boardTips: string[];
}

export const CHAPTERS: Chapter[] = [
  {
    id: 1,
    unit: "Unit I",
    title: "Solutions",
    branch: "Physical",
    marks: 7,
    difficulty: "Scoring",
    summary:
      "Concentration terms, Henry's & Raoult's laws, ideal and non-ideal solutions, colligative properties, and Van't Hoff factor.",
    ncertPart: "Part I",
    visualTheme: "solutions",
    lectureCount: 0,
    studyNote: "Re-read & do questions",
    topics: [
      "Types of solutions & expressing concentration (Molarity, Molality, Mole fraction, ppm)",
      "Solubility of gases in liquids & Henry's Law",
      "Vapour pressure of liquid solutions & Raoult's Law",
      "Ideal & non-ideal solutions (Positive & Negative deviations, Azeotropes)",
      "Colligative properties: Relative lowering of vapour pressure",
      "Elevation of boiling point & Depression of freezing point",
      "Osmosis, Osmotic pressure & Reverse osmosis",
      "Abnormal molar masses & Van't Hoff factor (i)",
    ],
    keyFormulas: [
      { label: "Henry's Law", expression: "p = K_H · x" },
      { label: "Raoult's Law (RLVP)", expression: "(p° - p) / p° = i · x_solute" },
      { label: "Boiling Point Elevation", expression: "ΔT_b = i · K_b · m" },
      { label: "Freezing Point Depression", expression: "ΔT_f = i · K_f · m" },
      { label: "Osmotic Pressure", expression: "π = i · C · R · T" },
    ],
    boardTips: [
      "Never forget the Van't Hoff factor (i) in numericals involving electrolytes like NaCl, K₂SO₄, or acetic acid in benzene.",
      "Memorize 2 examples each of positive and negative deviations from Raoult's law (e.g., Ethanol + Acetone vs Phenol + Aniline).",
      "Osmotic pressure is preferred for determining molar mass of biomolecules and polymers.",
    ],
  },
  {
    id: 2,
    unit: "Unit II",
    title: "Electrochemistry",
    branch: "Physical",
    marks: 9,
    difficulty: "High Yield",
    summary:
      "Galvanic cells, Nernst equation, conductance, Kohlrausch's law, Faraday's laws of electrolysis, batteries, and corrosion.",
    ncertPart: "Part I",
    visualTheme: "electrochemistry",
    lectureCount: 5,
    studyNote: "5 lectures",
    topics: [
      "Electrochemical cells, Galvanic cells & Standard electrode potential",
      "Nernst equation & its application to cell EMF and equilibrium constant",
      "Relation between Gibbs energy (ΔG°) and cell potential",
      "Conductance, Specific conductivity (κ) & Molar conductivity (Λ_m)",
      "Variation of conductivity and molar conductivity with dilution",
      "Kohlrausch's Law of independent migration of ions",
      "Electrolytic cells & Faraday's Laws of electrolysis",
      "Primary & Secondary batteries, Fuel cells (H₂–O₂) & Corrosion",
    ],
    keyFormulas: [
      { label: "Nernst Equation (298 K)", expression: "E_cell = E°_cell - (0.0591 / n) log Q" },
      { label: "Gibbs Energy & EMF", expression: "Δ_rG° = -n F E°_cell" },
      { label: "Molar Conductivity", expression: "Λ_m = (κ × 1000) / M" },
      { label: "Kohlrausch's Law", expression: "Λ°_m = ν₊ λ°₊ + ν₋ λ°₋" },
    ],
    boardTips: [
      "Highest weightage chapter (9 Marks) — expect at least one 3-mark or 5-mark Nernst equation numerical.",
      "Always write balanced half-cell reactions first to find the exact value of n (electrons transferred).",
      "Be crystal clear on the difference between strong and weak electrolyte Λ_m vs √c curves.",
    ],
  },
  {
    id: 3,
    unit: "Unit III",
    title: "Chemical Kinetics",
    branch: "Physical",
    marks: 7,
    difficulty: "Scoring",
    summary:
      "Rate of reaction, rate laws, order vs molecularity, integrated rate equations, half-life, and Arrhenius activation energy.",
    ncertPart: "Part I",
    visualTheme: "kinetics",
    lectureCount: 0,
    studyNote: "Re-read & do questions",
    topics: [
      "Average and instantaneous rate of a reaction",
      "Factors influencing rate: concentration, temperature, catalyst",
      "Rate law, specific rate constant & units of k",
      "Order and molecularity of a reaction",
      "Integrated rate equations for Zero and First order reactions",
      "Half-life (t_1/2) & Pseudo first-order reactions",
      "Temperature dependence: Arrhenius equation & Activation energy (E_a)",
      "Collision theory of chemical reactions",
    ],
    keyFormulas: [
      { label: "Zero Order Integrated", expression: "k = ([R]₀ - [R]) / t  |  t_1/2 = [R]₀ / 2k" },
      { label: "First Order Integrated", expression: "k = (2.303 / t) log([R]₀ / [R])" },
      { label: "First Order Half-Life", expression: "t_1/2 = 0.693 / k" },
      { label: "Arrhenius Equation", expression: "log(k₂/k₁) = (E_a / 2.303R) [1/T₁ - 1/T₂]" },
    ],
    boardTips: [
      "Use units of k (mol^(1-n) L^(n-1) s^-1) to instantly identify reaction order in MCQs.",
      "Practice proving t_99.9% = 10 × t_50% and t_75% = 2 × t_50% for first-order reactions.",
      "Remember R = 8.314 J K^-1 mol^-1 when calculating E_a in J or kJ.",
    ],
  },
  {
    id: 4,
    unit: "Unit IV",
    title: "The d- and f-Block Elements",
    branch: "Inorganic",
    marks: 7,
    difficulty: "Core",
    summary:
      "3d transition series trends, variable oxidation states, magnetic & catalytic properties, K₂Cr₂O₇, KMnO₄, and lanthanoid contraction.",
    ncertPart: "Part I",
    visualTheme: "dfblock",
    lectureCount: 11,
    studyNote: "11 lectures",
    topics: [
      "Electronic configuration & general characteristics of transition metals",
      "Trends in atomic/ionic radii, ionization enthalpy & metallic character",
      "Variable oxidation states & standard electrode potentials (E° M²⁺/M)",
      "Magnetic properties (spin-only formula), colour & catalytic behaviour",
      "Formation of interstitial compounds & alloys",
      "Preparation, structure & oxidizing properties of K₂Cr₂O₇ and KMnO₄",
      "Lanthanoids: Electronic configuration, oxidation states & Lanthanoid contraction",
      "Actinoids: General characteristics & comparison with lanthanoids",
    ],
    keyFormulas: [
      { label: "Spin-Only Magnetic Moment", expression: "μ = √(n(n + 2)) BM" },
      { label: "Chromate-Dichromate Eq.", expression: "2CrO₄²⁻ + 2H⁺ ⇌ Cr₂O₇²⁻ + H₂O" },
      { label: "KMnO₄ (Acidic Oxidizer)", expression: "MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O" },
    ],
    boardTips: [
      "Reasoning questions dominate this chapter: Cr²⁺ is reducing while Mn³⁺ is oxidizing (d⁴ → d³ t₂g³ vs d⁵ stability).",
      "Know why Cu⁺ is unstable in aqueous solution (disproportionation due to high hydration enthalpy of Cu²⁺).",
      "Learn balanced ionic equations for KMnO₄ oxidizing Fe²⁺, C₂O₄²⁻, I⁻, and H₂S.",
    ],
  },
  {
    id: 5,
    unit: "Unit V",
    title: "Coordination Compounds",
    branch: "Inorganic",
    marks: 7,
    difficulty: "High Yield",
    summary:
      "Werner's theory, IUPAC nomenclature, structural & stereoisomerism, Valence Bond Theory, and Crystal Field Theory splitting.",
    ncertPart: "Part I",
    visualTheme: "coordination",
    lectureCount: 1,
    studyNote: "1 one-shot lecture",
    topics: [
      "Werner's coordination theory & primary vs secondary valency",
      "Definitions: Coordination entity, ligands, denticity & chelation",
      "IUPAC nomenclature of mononuclear coordination compounds",
      "Isomerism: Structural (ionization, hydrate, linkage, coordination) & Stereoisomerism",
      "Valence Bond Theory (VBT): Hybridization, inner/outer orbital & magnetic behaviour",
      "Crystal Field Theory (CFT): Splitting in octahedral & tetrahedral fields",
      "Spectrochemical series, CFSE & colour in coordination compounds",
      "Bonding in metal carbonyls & biological/industrial importance",
    ],
    keyFormulas: [
      { label: "Octahedral Splitting", expression: "Δ_o = E(e_g) - E(t₂g)" },
      { label: "Tetrahedral vs Octahedral", expression: "Δ_t ≈ (4 / 9) Δ_o" },
      { label: "CFSE (Octahedral)", expression: "CFSE = (-0.4 t₂g + 0.6 e_g) Δ_o + nP" },
    ],
    boardTips: [
      "IUPAC naming and VBT hybridization/magnetic nature questions appear almost every single year.",
      "Remember strong field ligands (CO, CN⁻, en, NH₃) pair electrons (low spin); weak field ligands (H₂O, F⁻, Cl⁻) form high spin.",
      "Draw clear cis/trans and fac/mer geometrical isomers for MA₂B₂, MA₄B₂, and MA₃B₃.",
    ],
  },
  {
    id: 6,
    unit: "Unit VI",
    title: "Haloalkanes and Haloarenes",
    branch: "Organic",
    marks: 6,
    difficulty: "Core",
    summary:
      "C-X bond nature, preparation methods, SN1 & SN2 mechanisms, stereochemistry, elimination, Grignard reagents, and aryl halides.",
    ncertPart: "Part II",
    visualTheme: "haloalkanes",
    lectureCount: 8,
    studyNote: "8 videos",
    topics: [
      "Classification, nomenclature & nature of C–X bond",
      "Preparation from alcohols (SOCl₂, PX₃), hydrocarbons & halogen exchange (Finkelstein, Swarts)",
      "Physical properties: boiling points, density & solubility",
      "Nucleophilic substitution reactions: SN1 vs SN2 mechanisms",
      "Stereochemical aspects: Optical activity, chirality, retention, inversion & racemization",
      "Elimination reactions (Saytzeff's rule) & reaction with metals (Wurtz, Grignard)",
      "Haloarenes: Resonance effect & low reactivity towards nucleophilic substitution",
      "Electrophilic substitution in haloarenes & polyhalogen compounds (DDT, Freons, CHCl₃)",
    ],
    keyFormulas: [
      { label: "SN2 Reactivity Order", expression: "CH₃X > 1° > 2° > 3° (Inversion)" },
      { label: "SN1 Reactivity Order", expression: "3° > 2° > 1° > CH₃X (Racemization)" },
      { label: "Finkelstein Reaction", expression: "R–X + NaI —(acetone)→ R–I + NaX" },
    ],
    boardTips: [
      "Understand why haloarenes are less reactive towards SN reactions (partial double bond character, sp² carbon, phenyl cation instability).",
      "Ambident nucleophiles (CN⁻ vs NC⁻, NO₂⁻ vs ONO⁻) are classic 1-mark conceptual questions.",
      "Use SOCl₂ (Darzen's process) for preparing pure alkyl chlorides since SO₂ and HCl escape as gases.",
    ],
  },
  {
    id: 7,
    unit: "Unit VII",
    title: "Alcohols, Phenols and Ethers",
    branch: "Organic",
    marks: 6,
    difficulty: "Scoring",
    summary:
      "Preparation, acidic nature of phenols, Lucas test, Kolbe's & Reimer-Tiemann reactions, dehydration mechanism, and Williamson synthesis.",
    ncertPart: "Part II",
    visualTheme: "alcohols",
    lectureCount: 8,
    studyNote: "8 videos",
    topics: [
      "Classification & IUPAC nomenclature of alcohols, phenols & ethers",
      "Preparation of alcohols (hydration, hydroboration-oxidation, Grignard, reduction)",
      "Preparation of phenols (cumene process, diazonium salts, Dow's process)",
      "Acidity of alcohols and phenols & substituent effects",
      "Reactions of alcohols: Esterification, Lucas test, Dehydration mechanism",
      "Electrophilic substitution in phenols: Kolbe's, Reimer-Tiemann & Bromination",
      "Williamson ether synthesis & limitations for 3° alkyl halides",
      "Cleavage of C–O bond in ethers by HI",
    ],
    keyFormulas: [
      { label: "Lucas Test Reactivity", expression: "3° (Immediate) > 2° (5 min) > 1° (No turbidity)" },
      { label: "Reimer-Tiemann", expression: "Phenol + CHCl₃ + aq. NaOH → Salicylaldehyde" },
      { label: "Williamson Synthesis", expression: "R–ONa + R'–X → R–O–R' + NaX (R' = 1°)" },
    ],
    boardTips: [
      "Practice the 3-step mechanism of acid-catalyzed dehydration of ethanol to ethene (443 K) vs ethoxyethane (413 K).",
      "In Williamson synthesis, always take the tertiary group as alkoxide and primary group as alkyl halide.",
      "Know why o-nitrophenol is steam volatile (intramolecular H-bonding) while p-nitrophenol has higher boiling point (intermolecular H-bonding).",
    ],
  },
  {
    id: 8,
    unit: "Unit VIII",
    title: "Aldehydes, Ketones and Carboxylic Acids",
    branch: "Organic",
    marks: 8,
    difficulty: "High Yield",
    summary:
      "Rosenmund, Stephen & Etard preparations, nucleophilic addition, Aldol & Cannizzaro reactions, Tollen's/Fehling's tests, and HVZ reaction.",
    ncertPart: "Part II",
    visualTheme: "carbonyls",
    lectureCount: 9,
    studyNote: "9 videos",
    topics: [
      "Structure & reactivity of the carbonyl group",
      "Preparation: Rosenmund, Stephen, Etard & Gattermann-Koch reactions",
      "Nucleophilic addition reactions (HCN, NaHSO₃, Grignard, alcohols, ammonia derivatives)",
      "Oxidation & Reduction (Clemmensen, Wolff-Kishner)",
      "Distinction tests: Tollen's reagent, Fehling's solution & Iodoform test",
      "Reactions due to α-hydrogen: Aldol & Cross-Aldol condensation",
      "Cannizzaro reaction (aldehydes without α-H)",
      "Carboxylic acids: Acidity, substituent effects & Hell-Volhard-Zelinsky (HVZ) reaction",
    ],
    keyFormulas: [
      { label: "Carbonyl Reactivity", expression: "HCHO > RCHO > R₂CO (Steric + +I)" },
      { label: "Aldol Condition", expression: "α-Hydrogen + dil. NaOH → β-Hydroxy aldehyde" },
      { label: "Cannizzaro Condition", expression: "No α-H + conc. NaOH → Alcohol + Salt" },
    ],
    boardTips: [
      "Highest weightage Organic chapter (8 Marks) — master named reactions, conversions, and A → B → C word problems.",
      "Acidity order: Electron-withdrawing groups (–NO₂, –F, –Cl) increase acidity of carboxylic acids; electron-donating groups decrease it.",
      "Remember benzaldehyde gives Tollen's test (silver mirror) but does NOT give Fehling's test.",
    ],
  },
  {
    id: 9,
    unit: "Unit IX",
    title: "Amines",
    branch: "Organic",
    marks: 6,
    difficulty: "Scoring",
    summary:
      "Gabriel phthalimide & Hoffmann bromamide reactions, basicity trends in gas vs aqueous phase, Hinsberg's test, and diazonium salts.",
    ncertPart: "Part II",
    visualTheme: "amines",
    lectureCount: 4,
    studyNote: "4 videos",
    topics: [
      "Structure, classification & IUPAC nomenclature of amines",
      "Preparation: Reduction of nitro/nitriles, Gabriel phthalimide & Hoffmann bromamide",
      "Basic character of aliphatic & aromatic amines (gas phase vs aqueous phase)",
      "Chemical reactions: Acylation, Carbylamine test & Hinsberg's test",
      "Electrophilic substitution in aniline (bromination, nitration, sulphonation)",
      "Why aniline does not undergo Friedel-Crafts reaction",
      "Diazonium salts: Preparation, Sandmeyer & Gattermann reactions",
      "Coupling reactions to form azo dyes",
    ],
    keyFormulas: [
      { label: "Basicity (Aqueous, R = CH₃)", expression: "2° > 1° > 3° > NH₃" },
      { label: "Basicity (Aqueous, R = C₂H₅)", expression: "2° > 3° > 1° > NH₃" },
      { label: "Hoffmann Bromamide", expression: "RCONH₂ + Br₂ + 4NaOH → RNH₂ (1 C less)" },
    ],
    boardTips: [
      "Aqueous basicity order for methyl vs ethyl amines is a favourite 1-mark / 2-mark reasoning question.",
      "Gabriel phthalimide synthesis prepares ONLY primary aliphatic amines, never arylamines.",
      "During nitration of aniline, significant meta-nitroaniline (47%) forms due to anilinium ion formation in strongly acidic medium.",
    ],
  },
  {
    id: 10,
    unit: "Unit X",
    title: "Biomolecules",
    branch: "Organic",
    marks: 7,
    difficulty: "Scoring",
    summary:
      "Carbohydrates (glucose, sucrose, starch), amino acids, peptide bonds, protein structure & denaturation, vitamins, and DNA/RNA.",
    ncertPart: "Part II",
    visualTheme: "biomolecules",
    lectureCount: 4,
    studyNote: "4 videos",
    topics: [
      "Carbohydrates: Classification, D/L configuration & Glucose open/cyclic structure",
      "Reactions of glucose (HI, Br₂ water, HNO₃, acetic anhydride)",
      "Disaccharides (Sucrose, Maltose, Lactose) & Polysaccharides (Starch, Cellulose, Glycogen)",
      "Proteins: Essential vs non-essential amino acids & Zwitter ion",
      "Peptide linkage, fibrous vs globular proteins & 1°–4° structures",
      "Denaturation of proteins & Enzymes as biocatalysts",
      "Vitamins: Fat-soluble (A, D, E, K) vs Water-soluble (B, C) & deficiency diseases",
      "Nucleic acids: DNA vs RNA, nucleotides, base pairing & double helix",
    ],
    keyFormulas: [
      { label: "Invert Sugar", expression: "Sucrose (+66.5°) → Glucose (+52.5°) + Fructose (-92.4°)" },
      { label: "DNA Base Pairing", expression: "A = T (2 H-bonds)  |  G ≡ C (3 H-bonds)" },
    ],
    boardTips: [
      "Pure NCERT theory chapter — 7 easy marks if you memorize glycosidic linkages (α-1,4 vs β-1,4) and vitamin deficiencies.",
      "Know why sucrose is a non-reducing sugar (anomeric carbons C1 of glucose and C2 of fructose are bonded).",
      "Denaturation destroys 2° and 3° structures of proteins while 1° structure remains intact.",
    ],
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    question: "How are the 70 Theory Marks distributed across Physical, Inorganic, and Organic Chemistry?",
    answer:
      "Physical Chemistry (Solutions, Electrochemistry, Chemical Kinetics) carries 23 marks. Inorganic Chemistry (d- & f-Block, Coordination Compounds) carries 14 marks. Organic Chemistry (Haloalkanes to Biomolecules) carries the highest share at 33 marks.",
  },
  {
    question: "Is NCERT enough to score 95+ in Class 12 CBSE Chemistry?",
    answer:
      "Yes! Over 90% of CBSE Board questions come directly from NCERT in-text examples, back exercises, and named reactions. Pair NCERT line-by-line reading with the last 5 years of CBSE Previous Year Questions (PYQs) and NCERT Exemplar MCQs.",
  },
  {
    question: "Which chapters are the most scoring for quick revision?",
    answer:
      "Biomolecules (7M), Solutions (7M), Chemical Kinetics (7M), and Amines (6M) are highly predictable and formula/concept-driven. Mastering these 4 chapters secures 27/70 marks with minimal surprises.",
  },
  {
    question: "How should I prepare Organic Chemistry named reactions and conversions?",
    answer:
      "Create a single-page reaction map connecting Haloalkanes → Alcohols → Aldehydes/Ketones → Carboxylic Acids → Amines. Practice 'A → B → C' word problems and distinction tests (Lucas, Tollen's, Fehling's, Iodoform, Carbylamine, Hinsberg).",
  },
  {
    question: "What is included in the 30-mark CBSE Chemistry Practical exam?",
    answer:
      "The 30 marks are split into Volumetric Analysis / Titration (8M), Salt Analysis (8M), Content-Based Experiment (6M), Investigatory Project (4M), and Class Record & Viva Voce (4M).",
  },
];
