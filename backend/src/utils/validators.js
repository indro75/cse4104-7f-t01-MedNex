const VALID_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const VALID_GENDERS = ['Male', 'Female', 'Other'];
const VALID_ROLES = ['patient', 'doctor', 'admin'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Validate registration input data
 * @param {Object} data - Registration request body
 * @returns {{ isValid: boolean, errors: string[] }}
 */
function validateRegisterInput(data = {}) {
  const errors = [];

  if (!data.name || typeof data.name !== 'string' || data.name.trim().length < 2) {
    errors.push('Full name is required and must be at least 2 characters.');
  }

  if (!data.email || typeof data.email !== 'string' || !EMAIL_REGEX.test(data.email.trim())) {
    errors.push('A valid email address is required.');
  }

  if (!data.password || typeof data.password !== 'string' || data.password.length < 6) {
    errors.push('Password is required and must be at least 6 characters long.');
  }

  if (data.blood_group && !VALID_BLOOD_GROUPS.includes(String(data.blood_group).toUpperCase())) {
    errors.push(`Blood group must be one of: ${VALID_BLOOD_GROUPS.join(', ')}.`);
  }

  if (data.gender && !VALID_GENDERS.includes(data.gender)) {
    errors.push(`Gender must be one of: ${VALID_GENDERS.join(', ')}.`);
  }

  if (data.age !== undefined && data.age !== null && data.age !== '') {
    const ageNum = Number(data.age);
    if (!Number.isInteger(ageNum) || ageNum < 0 || ageNum > 125) {
      errors.push('Age must be an integer between 0 and 125.');
    }
  }

  if (data.allergies !== undefined && !Array.isArray(data.allergies)) {
    errors.push('Allergies must be provided as an array of strings.');
  }

  if (data.chronic_conditions !== undefined && !Array.isArray(data.chronic_conditions)) {
    errors.push('Chronic conditions must be provided as an array of strings.');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validate login input data
 */
function validateLoginInput(data = {}) {
  const errors = [];

  if (!data.email || typeof data.email !== 'string' || !EMAIL_REGEX.test(data.email.trim())) {
    errors.push('A valid email address is required.');
  }

  if (!data.password || typeof data.password !== 'string') {
    errors.push('Password is required.');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validate profile update payload
 */
function validateProfileUpdate(data = {}) {
  const errors = [];

  if (data.name !== undefined && (typeof data.name !== 'string' || data.name.trim().length < 2)) {
    errors.push('Full name must be at least 2 characters.');
  }

  if (data.blood_group && !VALID_BLOOD_GROUPS.includes(String(data.blood_group).toUpperCase())) {
    errors.push(`Blood group must be one of: ${VALID_BLOOD_GROUPS.join(', ')}.`);
  }

  if (data.gender && !VALID_GENDERS.includes(data.gender)) {
    errors.push(`Gender must be one of: ${VALID_GENDERS.join(', ')}.`);
  }

  if (data.age !== undefined && data.age !== null && data.age !== '') {
    const ageNum = Number(data.age);
    if (!Number.isInteger(ageNum) || ageNum < 0 || ageNum > 125) {
      errors.push('Age must be an integer between 0 and 125.');
    }
  }

  if (data.allergies !== undefined && !Array.isArray(data.allergies)) {
    errors.push('Allergies must be an array.');
  }

  if (data.chronic_conditions !== undefined && !Array.isArray(data.chronic_conditions)) {
    errors.push('Chronic conditions must be an array.');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validate chamber serial appointment booking input
 */
function validateAppointmentInput(data = {}) {
  const errors = [];

  if (!data.doctor_id || typeof data.doctor_id !== 'string' || !data.doctor_id.trim()) {
    errors.push('doctor_id is required.');
  }

  if (!data.appointment_date || typeof data.appointment_date !== 'string' || !DATE_REGEX.test(data.appointment_date.trim())) {
    errors.push('appointment_date is required in YYYY-MM-DD format.');
  } else {
    const parsed = new Date(`${data.appointment_date.trim()}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime())) {
      errors.push('appointment_date is not a valid calendar date.');
    }
  }

  if (!data.patient_name || typeof data.patient_name !== 'string' || data.patient_name.trim().length < 2) {
    errors.push('patient_name is required and must be at least 2 characters.');
  }

  if (!data.patient_phone || typeof data.patient_phone !== 'string' || data.patient_phone.trim().length < 7) {
    errors.push('Valid patient_phone is required.');
  }

  const ageNum = Number(data.patient_age);
  if (data.patient_age === undefined || data.patient_age === null || !Number.isInteger(ageNum) || ageNum < 0 || ageNum > 125) {
    errors.push('patient_age must be an integer between 0 and 125.');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validate BMI & Fitness calculation input
 */
function validateBmiInput(data = {}) {
  const errors = [];

  const weight = Number(data.weight_kg);
  const height = Number(data.height_cm);

  if (data.weight_kg === undefined || Number.isNaN(weight) || weight <= 0 || weight > 500) {
    errors.push('weight_kg is required and must be a number between 0.1 and 500.');
  }

  if (data.height_cm === undefined || Number.isNaN(height) || height <= 30 || height > 300) {
    errors.push('height_cm is required and must be a number between 30.1 and 300.');
  }

  if (data.age !== undefined && data.age !== null) {
    const ageNum = Number(data.age);
    if (!Number.isInteger(ageNum) || ageNum < 1 || ageNum > 125) {
      errors.push('age must be an integer between 1 and 125.');
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validate Drug-Drug Interaction check payload
 */
function validateInteractionInput(data = {}) {
  const errors = [];

  if (!data.drug1 || typeof data.drug1 !== 'string' || !data.drug1.trim()) {
    errors.push('drug1 name (brand or generic) is required.');
  }

  if (!data.drug2 || typeof data.drug2 !== 'string' || !data.drug2.trim()) {
    errors.push('drug2 name (brand or generic) is required.');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

module.exports = {
  VALID_BLOOD_GROUPS,
  VALID_GENDERS,
  VALID_ROLES,
  validateRegisterInput,
  validateLoginInput,
  validateProfileUpdate,
  validateAppointmentInput,
  validateBmiInput,
  validateInteractionInput
};
