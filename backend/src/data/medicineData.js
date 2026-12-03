/**
 * Verified Bangladeshi Commercial Pharmaceutical Catalog & Drug Interaction Matrix
 * Sources: Directorate General of Drug Administration (DGDA) Bangladesh & BNF Reference
 */

const VERIFIED_MEDICINES = [
  {
    id: 'med-napa-500',
    brand_name: 'Napa',
    generic_name: 'Paracetamol',
    therapeutic_class: 'Analgesic & Antipyretic',
    manufacturer: 'Beximco Pharmaceuticals Ltd.',
    dosage_form: 'Tablet',
    strength: '500mg',
    price_bdt: 1.2,
    indications: ['Fever', 'Mild to moderate pain', 'Headache', 'Toothache', 'Body ache'],
    side_effects: ['Rare skin rash', 'Nausea', 'Liver toxicity in overdose'],
    precautions: [
      'Do not exceed 4,000 mg (8 tablets) in 24 hours',
      'Use with caution in severe hepatic impairment',
      'Avoid taking simultaneously with other Paracetamol products'
    ],
    pregnancy_category: 'B',
    food_relation: 'May be taken with or without food'
  },
  {
    id: 'med-napa-extend-665',
    brand_name: 'Napa Extend',
    generic_name: 'Paracetamol',
    therapeutic_class: 'Extended-Release Analgesic & Antipyretic',
    manufacturer: 'Beximco Pharmaceuticals Ltd.',
    dosage_form: 'Tablet (ER)',
    strength: '665mg',
    price_bdt: 2.0,
    indications: ['Osteoarthritis pain', 'Persistent joint pain', 'Fever', 'Muscular ache'],
    side_effects: ['Nausea', 'Allergic rash (rare)', 'Hepatotoxicity in high doses'],
    precautions: [
      'Swallow whole; do not crush or chew extended-release tablets',
      'Avoid combining with standard Paracetamol tablets'
    ],
    pregnancy_category: 'B',
    food_relation: 'Take with a full glass of water, with or without meals'
  },
  {
    id: 'med-seclo-20',
    brand_name: 'Seclo',
    generic_name: 'Omeprazole',
    therapeutic_class: 'Proton Pump Inhibitor (PPI)',
    manufacturer: 'Square Pharmaceuticals PLC',
    dosage_form: 'Capsule',
    strength: '20mg',
    price_bdt: 6.0,
    indications: ['Gastric ulcer', 'GERD / Acid reflux', 'Heartburn', 'Dyspepsia'],
    side_effects: ['Headache', 'Abdominal pain', 'Flatulence', 'Mild diarrhea'],
    precautions: [
      'Long-term unsupervised use may reduce Vitamin B12 or Magnesium levels',
      'Consult doctor if symptoms persist beyond 14 days'
    ],
    pregnancy_category: 'C',
    food_relation: 'Take 30-60 minutes before breakfast'
  },
  {
    id: 'med-sergel-20',
    brand_name: 'Sergel',
    generic_name: 'Esomeprazole',
    therapeutic_class: 'Proton Pump Inhibitor (PPI)',
    manufacturer: 'Healthcare Pharmaceuticals Ltd.',
    dosage_form: 'Capsule',
    strength: '20mg',
    price_bdt: 7.0,
    indications: ['Erosive esophagitis', 'GERD', 'Duodenal ulcer', 'H. pylori eradication'],
    side_effects: ['Headache', 'Nausea', 'Dry mouth', 'Dizziness'],
    precautions: [
      'Use caution in patients with severe liver disease',
      'Do not break or chew enteric-coated pellets'
    ],
    pregnancy_category: 'B',
    food_relation: 'Take at least 1 hour before meals'
  },
  {
    id: 'med-monas-10',
    brand_name: 'Monas 10',
    generic_name: 'Montelukast',
    therapeutic_class: 'Leukotriene Receptor Antagonist',
    manufacturer: 'ACME Laboratories Ltd.',
    dosage_form: 'Tablet',
    strength: '10mg',
    price_bdt: 17.5,
    indications: ['Asthma prophylaxis', 'Allergic rhinitis', 'Exercise-induced bronchospasm'],
    side_effects: ['Mild headache', 'Dizziness', 'Sleep disturbances', 'Fatigue'],
    precautions: [
      'Not intended for treating acute asthma attacks (use rescue inhaler instead)',
      'Monitor for mood or behavioral changes'
    ],
    pregnancy_category: 'B',
    food_relation: 'Usually taken once daily in the evening, with or without food'
  },
  {
    id: 'med-ciprocin-500',
    brand_name: 'Ciprocin',
    generic_name: 'Ciprofloxacin',
    therapeutic_class: 'Fluoroquinolone Antibiotic',
    manufacturer: 'Square Pharmaceuticals PLC',
    dosage_form: 'Tablet',
    strength: '500mg',
    price_bdt: 15.0,
    indications: ['Urinary tract infection (UTI)', 'Typhoid fever', 'Respiratory tract infection'],
    side_effects: ['Nausea', 'Diarrhea', 'Photosensitivity', 'Tendon discomfort (rare)'],
    precautions: [
      'Prescription antibiotic — complete the full prescribed course under physician guidance',
      'Avoid simultaneous intake with antacids, iron, or calcium supplements',
      'Maintain adequate hydration during therapy'
    ],
    pregnancy_category: 'C',
    food_relation: 'Take with water; avoid dairy-only meals at the exact dosing time'
  },
  {
    id: 'med-entacyd-plus',
    brand_name: 'Entacyd Plus',
    generic_name: 'Aluminium Hydroxide + Magnesium Hydroxide + Simethicone',
    therapeutic_class: 'Antacid & Anti-flatulent',
    manufacturer: 'Square Pharmaceuticals PLC',
    dosage_form: 'Chewable Tablet',
    strength: '400mg + 400mg + 30mg',
    price_bdt: 2.0,
    indications: ['Acute acidity', 'Heartburn', 'Gas & bloating', 'Indigestion'],
    side_effects: ['Mild constipation or loose stools', 'Chalky taste'],
    precautions: [
      'Avoid taking within 2 hours of antibiotics like Ciprofloxacin or iron supplements',
      'Use caution in patients with severe kidney disease'
    ],
    pregnancy_category: 'B',
    food_relation: 'Chew thoroughly 1 hour after meals or at bedtime'
  },
  {
    id: 'med-fexo-120',
    brand_name: 'Fexo',
    generic_name: 'Fexofenadine Hydrochloride',
    therapeutic_class: 'Non-Sedating Antihistamine',
    manufacturer: 'Square Pharmaceuticals PLC',
    dosage_form: 'Tablet',
    strength: '120mg',
    price_bdt: 9.0,
    indications: ['Seasonal allergic rhinitis', 'Sneezing & runny nose', 'Chronic urticaria (hives)'],
    side_effects: ['Mild headache', 'Dry mouth', 'Rare drowsiness'],
    precautions: [
      'Avoid taking with grapefruit, orange, or apple juice as they reduce absorption',
      'Separate from aluminium/magnesium antacids by at least 2 hours'
    ],
    pregnancy_category: 'C',
    food_relation: 'Take with plain water before or after meals'
  },
  {
    id: 'med-comet-500',
    brand_name: 'Comet',
    generic_name: 'Metformin Hydrochloride',
    therapeutic_class: 'Biguanide Antidiabetic',
    manufacturer: 'Square Pharmaceuticals PLC',
    dosage_form: 'Tablet',
    strength: '500mg',
    price_bdt: 4.0,
    indications: ['Type 2 Diabetes Mellitus', 'Insulin resistance management'],
    side_effects: ['Mild stomach upset', 'Nausea', 'Metallic taste'],
    precautions: [
      'Monitor kidney function regularly as advised by physician',
      'Do not skip meals while taking glucose-lowering medication'
    ],
    pregnancy_category: 'B',
    food_relation: 'Take during or immediately after meals to reduce stomach upset'
  },
  {
    id: 'med-ecosprin-75',
    brand_name: 'Ecosprin',
    generic_name: 'Aspirin',
    therapeutic_class: 'Antiplatelet Agent',
    manufacturer: 'ACME Laboratories Ltd.',
    dosage_form: 'Tablet (Enteric Coated)',
    strength: '75mg',
    price_bdt: 0.8,
    indications: ['Cardiovascular risk reduction', 'Post-MI secondary prevention'],
    side_effects: ['Gastric irritation', 'Easy bruising', 'Gastrointestinal bleeding risk'],
    precautions: [
      'Avoid in active peptic ulcer disease or bleeding disorders',
      'Disclose use prior to any surgical or dental procedure'
    ],
    pregnancy_category: 'D',
    food_relation: 'Take after meals with water'
  },
  {
    id: 'med-clopid-75',
    brand_name: 'Clopid',
    generic_name: 'Clopidogrel',
    therapeutic_class: 'P2Y12 Antiplatelet Inhibitor',
    manufacturer: 'Drug International Ltd.',
    dosage_form: 'Tablet',
    strength: '75mg',
    price_bdt: 12.0,
    indications: ['Coronary artery disease', 'Stroke prevention', 'Post-stent maintenance'],
    side_effects: ['Bruising', 'Minor nosebleed', 'Dyspepsia'],
    precautions: [
      'Do not discontinue abruptly without cardiologist supervision',
      'Concomitant Omeprazole may reduce antiplatelet activation'
    ],
    pregnancy_category: 'B',
    food_relation: 'May be taken with or without food'
  },
  {
    id: 'med-azithrocin-500',
    brand_name: 'Azithrocin',
    generic_name: 'Azithromycin',
    therapeutic_class: 'Macrolide Antibiotic',
    manufacturer: 'Square Pharmaceuticals PLC',
    dosage_form: 'Tablet',
    strength: '500mg',
    price_bdt: 35.0,
    indications: ['Community-acquired pneumonia', 'Acute pharyngitis', 'Bacterial bronchitis'],
    side_effects: ['Abdominal cramping', 'Nausea', 'Loose stools'],
    precautions: [
      'Prescription-only antibiotic; avoid unnecessary self-medication',
      'Use caution in patients with prolonged QT interval or liver disease'
    ],
    pregnancy_category: 'B',
    food_relation: 'May be taken with or without food once daily'
  }
];

const DRUG_INTERACTIONS = [
  {
    drug1: 'Ciprofloxacin',
    drug2: 'Aluminium Hydroxide + Magnesium Hydroxide + Simethicone',
    severity: 'Moderate / Caution',
    effect:
      'Polyvalent cations (Aluminium/Magnesium) in antacids chelate Ciprofloxacin in the GI tract, reducing antibiotic absorption by up to 75%.',
    recommendation:
      'Administer Ciprofloxacin at least 2 hours before or 4–6 hours after taking Antacids (Entacyd Plus).'
  },
  {
    drug1: 'Omeprazole',
    drug2: 'Clopidogrel',
    severity: 'Moderate / Caution',
    effect:
      'Omeprazole inhibits CYP2C19 enzyme activity required to convert Clopidogrel into its active antiplatelet metabolite, potentially decreasing cardioprotection.',
    recommendation:
      'Discuss with a cardiologist; Pantoprazole or an H2-blocker is generally preferred alongside Clopidogrel.'
  },
  {
    drug1: 'Aspirin',
    drug2: 'Clopidogrel',
    severity: 'Moderate / Caution',
    effect:
      'Dual antiplatelet therapy synergistically increases the risk of gastrointestinal and mucosal bleeding.',
    recommendation:
      'Only combine under explicit cardiologist supervision (e.g., post-ACS/stent protocols) and monitor for dark stools or unusual bruising.'
  },
  {
    drug1: 'Metformin Hydrochloride',
    drug2: 'Ciprofloxacin',
    severity: 'Moderate / Caution',
    effect:
      'Fluoroquinolones can alter insulin release and cause unpredictable fluctuations in blood glucose (hypoglycemia or hyperglycemia).',
    recommendation:
      'Monitor blood glucose closely during concurrent therapy and inform your physician if dizziness or sweating occurs.'
  },
  {
    drug1: 'Fexofenadine Hydrochloride',
    drug2: 'Aluminium Hydroxide + Magnesium Hydroxide + Simethicone',
    severity: 'Minor / Monitor',
    effect:
      'Antacids containing aluminium or magnesium hydroxide can bind Fexofenadine in the gut and reduce peak antihistamine bioavailability.',
    recommendation:
      'Separate Fexofenadine (Fexo) and antacid administration by at least 2 hours.'
  },
  {
    drug1: 'Paracetamol',
    drug2: 'Paracetamol',
    severity: 'Severe / Contraindicated',
    effect:
      'Duplicate Paracetamol intake (e.g., combining Napa 500mg with Napa Extend 665mg) risks exceeding the safe 4g/day hepatic threshold, risking acute liver injury.',
    recommendation:
      'Never stack multiple Paracetamol brands/strengths together. Maintain strict total daily dose limits under physician guidance.'
  }
];

module.exports = {
  VERIFIED_MEDICINES,
  DRUG_INTERACTIONS
};
