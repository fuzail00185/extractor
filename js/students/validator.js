import { isValidClass } from '../config/classes.js';
import { GENDERS } from '../config/constants.js';
import { isNA, isValidEmail, isValidDate, isValidPhone } from '../utils/validation.js';

export function validateStudent(student) {
  const errors = [];
  const warnings = [];

  if (isNA(student.surname)) errors.push('Surname is missing.');
  if (isNA(student.firstName)) errors.push('First Name is missing.');
  if (!GENDERS.includes(student.gender)) errors.push('Gender must be Male or Female.');
  if (!isValidClass(student.class)) errors.push(`Class "${student.class || 'NA'}" is not a valid official class.`);
  if (isNA(student.session)) errors.push('Session is missing.');
  if (isNA(student.admissionNumber)) warnings.push('Admission Number is NA.');

  if (student.phoneNumber && !isNA(student.phoneNumber) && !isValidPhone(student.phoneNumber)) {
    warnings.push('Phone Number does not look valid.');
  }
  if (student.email && !isValidEmail(student.email)) warnings.push('Email address looks invalid.');

  if (isNA(student.dateOfBirth)) warnings.push('Date of Birth is NA.');
  if (isNA(student.guardianFullName)) warnings.push('Guardian Full Name is NA.');
  if (isNA(student.bloodGroup)) warnings.push('Blood Group is NA.');
  if (isNA(student.genotype)) warnings.push('Genotype is NA.');

  return { errors, warnings };
}

export function validateBatch(students) {
  const report = { errors: [], warnings: [], valid: true };
  const seenAdmission = new Set();

  students.forEach((student, index) => {
    const v = validateStudent(student);
    v.errors.forEach((e) => report.errors.push(`Row ${index + 1}: ${e}`));
    v.warnings.forEach((w) => report.warnings.push(`Row ${index + 1}: ${w}`));

    const adm = student.admissionNumber;
    if (adm && adm !== 'NA') {
      if (seenAdmission.has(adm)) {
        report.errors.push(`Row ${index + 1}: Duplicate admission number ${adm}.`);
      }
      seenAdmission.add(adm);
    }
  });

  report.valid = report.errors.length === 0;
  return report;
}