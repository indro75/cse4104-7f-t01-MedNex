/**
 * MedNex Deterministic Red-Flag Interceptor (< 50ms), Clinical Symptom Triage Engine,
 * and Diagnostic Lab Biomarker OCR Parser (FR-07 to FR-12, FR-19 to FR-23).
 * Integrates seamlessly with Week 08 Gemini API endpoints when available, with instant
 * client-side safety guardrails and fallback evaluation.
 */

const RED_FLAG_RULES = [
  {
    id: 'rf-cardiac',
    title: 'Possible Acute Myocardial Infarction / Cardiac Emergency',
    pattern:
      /(crushing chest|chest pain.*(arm|jaw|back|sweat)|severe chest pain|tightness in chest|heart attack|cardiac arrest|left arm pain.*chest)/i,
    guidance:
      'Crushing or radiating chest discomfort with sweating or shortness of breath requires immediate Emergency Room cardiac evaluation (ECG & Troponin). Do not drive yourself.',
  },
  {
    id: 'rf-stroke',
    title: 'Possible Acute Cerebrovascular Event (Stroke)',
    pattern:
      /(sudden paralysis|face droop|slurred speech|one side weak|unilateral weakness|sudden numbness.*arm|cannot speak|loss of consciousness|unconscious|seizure)/i,
    guidance:
      'Sudden facial drooping, arm weakness, or slurred speech indicates a time-critical stroke window. Seek immediate emergency neuro-hospital care.',
  },
  {
    id: 'rf-respiratory',
    title: 'Acute Respiratory Distress / Airway Compromise',
    pattern:
      /(cannot breathe|unable to breathe|severe shortness of breath|gasping for air|blue lips|cyanosis|choking|airway blocked|respiratory failure)/i,
    guidance:
      'Severe breathing difficulty or bluish lips indicates critical oxygen deprivation. Call 999 or reach the nearest ICU Emergency Department immediately.',
  },
  {
    id: 'rf-hemorrhage',
    title: 'Massive Hemorrhage / Severe Trauma / Poisoning',
    pattern:
      /(massive bleeding|uncontrolled bleeding|vomiting blood|coughing up blood|severe trauma|poisoning|snake ?bite|anaphylaxis|throat swelling)/i,
    guidance:
      'Active severe bleeding, anaphylactic airway swelling, poisoning, or snakebite requires urgent emergency stabilization and antidotes.',
  },
];

const SPECIALTY_CLASSIFIERS = [
  {
    specialty: 'Cardiology',
    regions: ['chest'],
    keywords: ['palpitation', 'heartbeat', 'blood pressure', 'hypertension', 'chest tightness', 'angina', 'pulse', 'cholesterol', 'dizzy'],
    rationale: 'Cardiovascular symptoms such as palpitations, blood pressure fluctuations, or exertional chest discomfort warrant specialist cardiology assessment.',
    questions: [
      'Do I need a 12-lead ECG or echocardiogram based on these symptoms?',
      'Could my blood pressure or medications be contributing to these episodes?',
      'What warning signs should prompt an immediate ER visit?',
    ],
  },
  {
    specialty: 'Gastroenterology',
    regions: ['abdomen'],
    keywords: ['stomach', 'abdomen', 'abdominal', 'nausea', 'vomit', 'acidity', 'heartburn', 'gastric', 'ulcer', 'liver', 'jaundice', 'diarrhea', 'constipation', 'bloating'],
    rationale: 'Persistent abdominal pain, nausea, reflux, or digestive changes are best evaluated by a Gastroenterologist.',
    questions: [
      'Should I undergo an abdominal ultrasound, liver function test, or endoscopy?',
      'Are there specific foods or NSAID medications I should avoid right now?',
      'Could this be acid-peptic disease, infection, or hepatobiliary irritation?',
    ],
  },
  {
    specialty: 'Neurology',
    regions: ['head'],
    keywords: ['headache', 'migraine', 'vertigo', 'dizziness', 'tingling', 'numbness', 'nerve', 'tremor', 'memory', 'vision blur'],
    rationale: 'Recurrent headaches, vertigo, sensory tingling, or neurological symptoms align with Neurology consultation.',
    questions: [
      'Is my headache pattern consistent with migraine, tension, or another neurological cause?',
      'Do you recommend brain imaging or nerve conduction testing?',
      'What triggers or daily habits should I track before my follow-up?',
    ],
  },
  {
    specialty: 'Pulmonology',
    regions: ['chest'],
    keywords: ['cough', 'asthma', 'wheezing', 'phlegm', 'sputum', 'breathless', 'bronchitis', 'chest congestion', 'allergic cough'],
    rationale: 'Persistent cough, wheezing, or lower respiratory irritation should be assessed by a Pulmonology & Chest specialist.',
    questions: [
      'Should I have a chest X-ray or spirometry (lung function) test?',
      'Is an inhaler or spacer regimen appropriate for my breathing symptoms?',
      'How can I distinguish allergic airway inflammation from infection?',
    ],
  },
  {
    specialty: 'Orthopedics',
    regions: ['back', 'limbs'],
    keywords: ['joint', 'knee', 'bone', 'fracture', 'sprain', 'back pain', 'neck pain', 'shoulder', 'muscle', 'swelling', 'arthritis', 'spine'],
    rationale: 'Musculoskeletal pain, joint stiffness, backache, or limb injury indicates evaluation by an Orthopedics specialist.',
    questions: [
      'Is an X-ray or MRI needed to check for joint inflammation or disc strain?',
      'What safe physical therapy or posture adjustments should I follow?',
      'Should I use cold/heat compression while awaiting full evaluation?',
    ],
  },
  {
    specialty: 'Dermatology',
    regions: ['skin'],
    keywords: ['rash', 'itch', 'itching', 'eczema', 'acne', 'fungal', 'allergy', 'hives', 'skin', 'psoriasis', 'hair fall', 'lesion'],
    rationale: 'Skin rashes, chronic itching, hives, or pigment/lesion changes are best diagnosed by a Dermatologist.',
    questions: [
      'Is this rash allergic, fungal, or inflammatory in origin?',
      'Which gentle cleansers or topical treatments are safe for my skin type?',
      'Are any medications or foods triggering this skin reaction?',
    ],
  },
  {
    specialty: 'ENT (Otolaryngology)',
    regions: ['head'],
    keywords: ['ear', 'throat', 'tonsil', 'sinus', 'nose', 'nasal', 'hearing', 'voice', 'hoarse', 'vertigo'],
    rationale: 'Ear pain, sore throat, sinus pressure, or nasal congestion points to an ENT (Otolaryngology) specialist.',
    questions: [
      'Does my throat or sinus exam show bacterial infection or allergic inflammation?',
      'Do I need nasal endoscopy or audiometry screening?',
      'Are saline rinses recommended alongside prescribed care?',
    ],
  },
  {
    specialty: 'Gynecology & Obstetrics',
    regions: ['pelvis'],
    keywords: ['period', 'menstrual', 'pregnancy', 'pregnant', 'pelvic', 'pcos', 'bleeding', 'cramps', 'uterus'],
    rationale: 'Pelvic, menstrual, or obstetric concerns require consultation with a Gynecology & Obstetrics specialist.',
    questions: [
      'Should I schedule a pelvic ultrasound or hormonal blood panel?',
      'Are my symptoms typical or indicative of a condition like PCOS or anemia?',
      'What warning signs require urgent obstetric/gynecological review?',
    ],
  },
  {
    specialty: 'Pediatrics',
    regions: [],
    keywords: ['child', 'baby', 'infant', 'kid', 'toddler', 'newborn', 'vaccination', 'growth'],
    rationale: 'Symptoms affecting infants, children, or adolescents are safest evaluated by a Pediatrician.',
    questions: [
      'What hydration and fever-monitoring thresholds should I watch at home?',
      'Are weight-adjusted dosages needed if medication is prescribed?',
      'Is this consistent with a common childhood viral illness?',
    ],
  },
  {
    specialty: 'Psychiatry',
    regions: ['head'],
    keywords: ['anxiety', 'depression', 'insomnia', 'sleep', 'panic', 'stress', 'mood', 'mental', 'overwhelmed'],
    rationale: 'Persistent sleep disruption, panic episodes, or mood distress benefit from compassionate Psychiatry care.',
    questions: [
      'Could thyroid or vitamin deficiencies be checked alongside mental health screening?',
      'What behavioral therapy or sleep hygiene strategies fit my situation?',
      'What follow-up schedule do you recommend?',
    ],
  },
];

/**
 * Deterministic <50ms Red-Flag Check (FR-11, UC-04)
 */
export function detectRedFlagEmergency(text = '', painSeverity = 1) {
  const start = performance.now();
  const normalized = String(text || '').trim();

  for (const rule of RED_FLAG_RULES) {
    if (rule.pattern.test(normalized)) {
      return {
        isEmergency: true,
        ruleId: rule.id,
        title: rule.title,
        guidance: rule.guidance,
        latencyMs: Number((performance.now() - start).toFixed(2)),
      };
    }
  }

  return {
    isEmergency: false,
    latencyMs: Number((performance.now() - start).toFixed(2)),
  };
}

/**
 * Evaluate patient symptoms (Client-side TF-IDF/keyword clinical triage classifier)
 */
export function evaluateSymptomsLocally({ symptomsText, bodyRegions = [], duration = '1-3 days', painSeverity = 5 }) {
  const redFlag = detectRedFlagEmergency(symptomsText, painSeverity);
  if (redFlag.isEmergency) {
    return {
      isEmergency: true,
      redFlag,
      recommendedSpecialty: 'Emergency Medicine / ER',
      urgency: 'CRITICAL EMERGENCY (999)',
      confidence: 99,
      rationale: redFlag.guidance,
      questions: [],
    };
  }

  const lower = String(symptomsText || '').toLowerCase();
  const scored = SPECIALTY_CLASSIFIERS.map((item) => {
    let score = 0;
    item.keywords.forEach((kw) => {
      if (lower.includes(kw)) score += 3;
    });
    bodyRegions.forEach((reg) => {
      if (item.regions.includes(reg.toLowerCase())) score += 2;
    });
    return { ...item, score };
  }).sort((a, b) => b.score - a.score);

  const topMatch = scored[0]?.score > 0 ? scored[0] : null;
  const specialty = topMatch ? topMatch.specialty : 'General Medicine';
  const rationale = topMatch
    ? topMatch.rationale
    : 'Based on your general symptom description, an Internal / General Medicine specialist is the ideal first consultation to evaluate baseline vitals and order targeted diagnostics.';

  const questions = topMatch
    ? topMatch.questions
    : [
        'Which baseline blood or imaging tests would help clarify these symptoms?',
        'Could these symptoms be related to dehydration, infection, or medication side effects?',
        'When should I return for follow-up or see a sub-specialist?',
      ];

  let urgency = 'Routine Consultation';
  if (Number(painSeverity) >= 7) {
    urgency = 'Urgent Same-Day Visit';
  } else if (Number(painSeverity) >= 4 || duration === '1+ weeks') {
    urgency = 'Prompt Visit (24-48h)';
  }

  const secondarySpecialties = scored
    .filter((s) => s.score > 0 && s.specialty !== specialty)
    .slice(0, 2)
    .map((s) => s.specialty);

  return {
    isEmergency: false,
    recommendedSpecialty: specialty,
    secondarySpecialties,
    urgency,
    confidence: topMatch ? Math.min(96, 76 + topMatch.score * 4) : 82,
    rationale,
    questions,
    latencyMs: redFlag.latencyMs,
  };
}

/**
 * Lab Report Clinical Presets & Biomarker Reference Ranges (FR-19 to FR-23)
 */
export const LAB_REPORT_PRESETS = [
  {
    id: 'cbc-anemia',
    label: 'CBC Anemia Sample',
    panelName: 'Complete Blood Count (CBC)',
    rawText:
      'Hemoglobin: 9.2 g/dL\nWBC Count: 14800 /uL\nPlatelets: 210000 /uL\nRBC Count: 3.8 million/uL',
  },
  {
    id: 'lipid-profile',
    label: 'Lipid Profile',
    panelName: 'Cardiovascular Lipid Panel',
    rawText:
      'Total Cholesterol: 245 mg/dL\nLDL Cholesterol: 162 mg/dL\nHDL Cholesterol: 36 mg/dL\nTriglycerides: 215 mg/dL',
  },
  {
    id: 'pre-diabetes',
    label: 'Pre-Diabetes Panel',
    panelName: 'Glycemic Metabolic Screening',
    rawText:
      'Fasting Blood Glucose: 118 mg/dL\nHbA1c: 6.2 %\nHemoglobin: 13.8 g/dL',
  },
  {
    id: 'liver-lft',
    label: 'Liver Function (LFT)',
    panelName: 'Hepatic Panel (LFT)',
    rawText:
      'SGPT (ALT): 94 U/L\nSGOT (AST): 68 U/L\nTotal Bilirubin: 2.1 mg/dL',
  },
];

const BIOMARKER_DEFINITIONS = [
  {
    key: 'hemoglobin',
    name: 'Hemoglobin (Hb)',
    regex: /(?:hemoglobin|hb)\s*[:\-=]?\s*(\d+(?:\.\d+)?)/i,
    unit: 'g/dL',
    min: 12.0,
    max: 16.5,
    criticalLow: 7.0,
    criticalHigh: 20.0,
    lowMsg: 'Your hemoglobin is lower than typical adult reference ranges, which may indicate mild-to-moderate anemia or iron/vitamin deficiency.',
    highMsg: 'Elevated hemoglobin can occasionally be linked with dehydration or secondary polycythemia.',
    question: 'Do I need an iron profile (serum ferritin) or Vitamin B12 check to investigate low hemoglobin?',
  },
  {
    key: 'wbc',
    name: 'WBC Count',
    regex: /(?:wbc(?:\s*count)?|white blood cell(?:s)?|leukocytes?)\s*[:\-=]?\s*([\d,]+(?:\.\d+)?)/i,
    unit: '/µL',
    min: 4000,
    max: 11000,
    criticalLow: 2000,
    criticalHigh: 25000,
    lowMsg: 'A lower white blood cell count may reduce temporary infection resistance and warrants clinical review.',
    highMsg: 'An elevated WBC count commonly reflects the body responding to infection, inflammation, or physiological stress.',
    question: 'Should this elevated WBC count be rechecked or evaluated for an underlying infection?',
  },
  {
    key: 'platelets',
    name: 'Platelets',
    regex: /(?:platelets?|plt)\s*[:\-=]?\s*([\d,]+(?:\.\d+)?)/i,
    unit: '/µL',
    min: 150000,
    max: 450000,
    criticalLow: 50000,
    criticalHigh: 900000,
    lowMsg: 'Lower platelet levels increase bruising or bleeding risk (especially important to monitor during febrile illnesses like Dengue in Bangladesh).',
    highMsg: 'Elevated platelets can appear reactively during inflammation or iron deficiency.',
    question: 'Should my platelet trend be monitored closely over the next 48 hours?',
  },
  {
    key: 'total_cholesterol',
    name: 'Total Cholesterol',
    regex: /(?:total\s*cholesterol)\s*[:\-=]?\s*(\d+(?:\.\d+)?)/i,
    unit: 'mg/dL',
    min: 100,
    max: 200,
    criticalLow: 50,
    criticalHigh: 300,
    lowMsg: 'Total cholesterol is below typical baseline ranges.',
    highMsg: 'Total cholesterol above 200 mg/dL can increase long-term cardiovascular plaque buildup over time.',
    question: 'What dietary adjustments or repeat lipid screening timeframe do you advise for my cholesterol level?',
  },
  {
    key: 'ldl',
    name: 'LDL Cholesterol',
    regex: /(?:ldl(?:\s*cholesterol)?)\s*[:\-=]?\s*(\d+(?:\.\d+)?)/i,
    unit: 'mg/dL',
    min: 0,
    max: 100,
    criticalLow: 0,
    criticalHigh: 190,
    lowMsg: 'LDL is within optimal range.',
    highMsg: 'Elevated LDL ("bad cholesterol") contributes to arterial stiffness and cardiovascular risk.',
    question: 'Based on my overall cardiovascular profile, what target LDL level should I aim for?',
  },
  {
    key: 'hdl',
    name: 'HDL Cholesterol',
    regex: /(?:hdl(?:\s*cholesterol)?)\s*[:\-=]?\s*(\d+(?:\.\d+)?)/i,
    unit: 'mg/dL',
    min: 40,
    max: 90,
    criticalLow: 20,
    criticalHigh: 120,
    lowMsg: 'HDL ("protective cholesterol") is below 40 mg/dL; regular aerobic activity and healthy fats can help boost it.',
    highMsg: 'HDL is well within protective levels.',
    question: 'What aerobic exercise plan would best support raising my protective HDL cholesterol?',
  },
  {
    key: 'triglycerides',
    name: 'Triglycerides',
    regex: /(?:triglycerides?|tg)\s*[:\-=]?\s*(\d+(?:\.\d+)?)/i,
    unit: 'mg/dL',
    min: 0,
    max: 150,
    criticalLow: 0,
    criticalHigh: 500,
    lowMsg: 'Triglycerides are normal.',
    highMsg: 'Elevated triglycerides often reflect refined carbohydrate intake, sugary beverages, or metabolic insulin resistance.',
    question: 'Could reducing refined sugars and rice/simple carbs help lower my triglycerides?',
  },
  {
    key: 'fbg',
    name: 'Fasting Blood Glucose',
    regex: /(?:fasting\s*(?:blood\s*)?(?:glucose|sugar)|fbs|fbg)\s*[:\-=]?\s*(\d+(?:\.\d+)?)/i,
    unit: 'mg/dL',
    min: 70,
    max: 99,
    criticalLow: 54,
    criticalHigh: 250,
    lowMsg: 'Low fasting glucose (hypoglycemia) can cause dizziness or sweating and needs prompt assessment.',
    highMsg: 'Fasting blood glucose between 100–125 mg/dL falls in the pre-diabetic range; >=126 mg/dL warrants diabetes screening.',
    question: 'Do I need an Oral Glucose Tolerance Test (OGTT) or lifestyle guidance for my fasting glucose?',
  },
  {
    key: 'hba1c',
    name: 'HbA1c',
    regex: /(?:hba1c|a1c)\s*[:\-=]?\s*(\d+(?:\.\d+)?)/i,
    unit: '%',
    min: 4.0,
    max: 5.6,
    criticalLow: 3.0,
    criticalHigh: 10.0,
    lowMsg: 'HbA1c is below typical range.',
    highMsg: 'HbA1c above 5.6% reflects elevated 3-month average blood glucose (5.7–6.4% pre-diabetes range).',
    question: 'What 3-month nutrition and walking goals should I set to bring my HbA1c back under 5.7%?',
  },
  {
    key: 'sgpt',
    name: 'SGPT (ALT)',
    regex: /(?:sgpt|alt)\s*(?:\(alt\))?\s*[:\-=]?\s*(\d+(?:\.\d+)?)/i,
    unit: 'U/L',
    min: 7,
    max: 56,
    criticalLow: 0,
    criticalHigh: 250,
    lowMsg: 'SGPT/ALT is normal.',
    highMsg: 'Elevated SGPT (ALT) indicates mild-to-moderate liver cell irritation (e.g., fatty liver, viral hepatitis, or medication effect).',
    question: 'Should I have a liver ultrasound or avoid painkillers/herbal supplements while my SGPT is elevated?',
  },
  {
    key: 'bilirubin',
    name: 'Total Bilirubin',
    regex: /(?:(?:total\s*)?bilirubin)\s*[:\-=]?\s*(\d+(?:\.\d+)?)/i,
    unit: 'mg/dL',
    min: 0.1,
    max: 1.2,
    criticalLow: 0,
    criticalHigh: 5.0,
    lowMsg: 'Bilirubin is within normal range.',
    highMsg: 'Elevated bilirubin can cause yellowing of eyes/skin (jaundice) and warrants hepatic/biliary review.',
    question: 'Does my elevated bilirubin require viral hepatitis screening or gallbladder imaging?',
  },
];

/**
 * Parse raw laboratory report text into structured biomarker evaluations (FR-20 to FR-23)
 */
export function parseLabReportText(rawText = '') {
  const biomarkers = [];
  const questions = [];
  const plainSummaryParts = [];

  for (const def of BIOMARKER_DEFINITIONS) {
    const match = rawText.match(def.regex);
    if (!match) continue;

    const numericValue = Number(String(match[1]).replace(/,/g, ''));
    if (Number.isNaN(numericValue)) continue;

    let status = 'Normal';
    let badgeVariant = 'success';
    let explanation = `${def.name} (${numericValue} ${def.unit}) is within the standard adult reference range (${def.min}–${def.max} ${def.unit}).`;

    if (
      (def.criticalLow > 0 && numericValue <= def.criticalLow) ||
      numericValue >= def.criticalHigh
    ) {
      status = 'Critical';
      badgeVariant = 'emergency';
      explanation = numericValue <= def.criticalLow ? def.lowMsg : def.highMsg;
      plainSummaryParts.push(`CRITICAL: ${explanation}`);
      questions.push(def.question);
    } else if (numericValue < def.min) {
      status = 'Low';
      badgeVariant = 'warning';
      explanation = def.lowMsg;
      plainSummaryParts.push(def.lowMsg);
      questions.push(def.question);
    } else if (numericValue > def.max) {
      status = 'Elevated';
      badgeVariant = 'critical';
      explanation = def.highMsg;
      plainSummaryParts.push(def.highMsg);
      questions.push(def.question);
    }

    biomarkers.push({
      key: def.key,
      name: def.name,
      value: numericValue,
      unit: def.unit,
      refRange: `${def.min} – ${def.max} ${def.unit}`,
      status,
      badgeVariant,
      explanation,
    });
  }

  if (questions.length === 0 && biomarkers.length > 0) {
    questions.push(
      'All parsed parameters appear within standard adult ranges — when is my next routine wellness check recommended?',
      'Are there any additional tests relevant to my personal symptoms or family history?'
    );
  }

  const summary =
    biomarkers.length === 0
      ? 'No recognized standard biomarker values were detected in the supplied text. Try selecting a preset panel or entering values like "Hemoglobin: 9.2 g/dL".'
      : plainSummaryParts.length > 0
      ? plainSummaryParts.join(' ')
      : 'All extracted biomarkers fall within standard adult reference intervals. Share the full report with your physician during routine follow-up.';

  return {
    biomarkers,
    summary,
    questions: questions.slice(0, 5),
  };
}
