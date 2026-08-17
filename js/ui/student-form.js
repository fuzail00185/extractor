import { CLASS_NAMES } from '../config/classes.js';
import {
  GENDERS,
  RELIGIONS,
  RELATIONSHIPS,
  BLOOD_GROUPS,
  GENOTYPES,
  NIGERIAN_STATES
} from '../config/constants.js';
import { getLevelForClass } from '../config/classes.js';
import { section, fieldRow, textField, selectField, dateField, textareaField, hiddenValueField } from './components.js';
import { NA } from '../config/constants.js';

export function buildStudentForm(student) {
  const s = student;
  const level = getLevelForClass(s.class) || s.level || 'NA';

  return `
    ${section('Personal Information')}
    ${fieldRow([
      textField({ id: 'f-surname', label: 'Surname (Last Name)', value: s.surname, required: true }),
      textField({ id: 'f-firstName', label: 'First Name', value: s.firstName, required: true })
    ])}
    ${fieldRow([
      textField({ id: 'f-otherName', label: 'Other Name (Optional)', value: s.otherName }),
      selectField({ id: 'f-gender', label: 'Gender', value: s.gender, options: ['NA', ...GENDERS], required: true })
    ])}
    ${fieldRow([
      dateField({ id: 'f-dateOfBirth', label: 'Date of Birth', value: s.dateOfBirth && s.dateOfBirth !== NA ? s.dateOfBirth : '' }),
      selectField({ id: 'f-religion', label: 'Religion', value: s.religion, options: RELIGIONS })
    ])}
    ${fieldRow([
      selectField({ id: 'f-stateOfOrigin', label: 'State of Origin', value: s.stateOfOrigin, options: ['NA', ...NIGERIAN_STATES] }),
      textField({ id: 'f-lga', label: 'LGA', value: s.lga })
    ])}
    ${textareaField({ id: 'f-homeAddress', label: 'Home Address', value: s.homeAddress, rows: 2 })}

    ${section('Academic Information')}
    ${fieldRow([
      hiddenValueField({ id: 'f-level', label: 'Level (auto-set)', value: level }),
      selectField({ id: 'f-class', label: 'Class', value: s.class, options: CLASS_NAMES, required: true })
    ])}
    ${fieldRow([
      textField({ id: 'f-session', label: 'Session', value: s.session, required: true }),
      textField({ id: 'f-admissionNumber', label: 'Admission Number', value: s.admissionNumber })
    ])}

    ${section('Parent / Guardian Information')}
    ${fieldRow([
      textField({ id: 'f-guardianFullName', label: 'Guardian Full Name', value: s.guardianFullName }),
      selectField({ id: 'f-relationship', label: 'Relationship', value: s.relationship, options: ['NA', ...RELATIONSHIPS] })
    ])}
    ${fieldRow([
      textField({ id: 'f-phoneNumber', label: 'Phone Number', value: s.phoneNumber }),
      textField({ id: 'f-email', label: 'Email (optional)', value: s.email })
    ])}
    ${textareaField({ id: 'f-guardianAddress', label: 'Guardian Address', value: s.guardianAddress, rows: 2 })}

    ${section('Health Information')}
    ${fieldRow([
      selectField({ id: 'f-bloodGroup', label: 'Blood Group', value: s.bloodGroup, options: ['NA', ...BLOOD_GROUPS] }),
      selectField({ id: 'f-genotype', label: 'Genotype', value: s.genotype, options: ['NA', ...GENOTYPES] })
    ])}
    ${textareaField({ id: 'f-allergiesSpecialNeeds', label: 'Allergies / Special Needs', value: s.allergiesSpecialNeeds, rows: 2 })}

    ${section('Previous School')}
    ${fieldRow([
      textField({ id: 'f-previousSchoolName', label: 'Previous School Name', value: s.previousSchoolName }),
      textField({ id: 'f-reasonForLeaving', label: 'Reason for Leaving', value: s.reasonForLeaving })
    ])}
  `;
}

export function readStudentForm(student) {
  const val = (id) => {
    const el = document.getElementById(id);
    if (!el) return 'NA';
    const v = el.value === undefined ? '' : el.value;
    return v === '' ? 'NA' : v;
  };
  const valRaw = (id) => {
    const el = document.getElementById(id);
    if (!el) return '';
    return el.value === undefined ? '' : el.value;
  };
  const selectedClass = val('f-class');
  return {
    ...student,
    surname: val('f-surname'),
    firstName: val('f-firstName'),
    otherName: valRaw('f-otherName'),
    gender: val('f-gender'),
    dateOfBirth: val('f-dateOfBirth'),
    religion: val('f-religion'),
    stateOfOrigin: val('f-stateOfOrigin'),
    lga: val('f-lga'),
    homeAddress: val('f-homeAddress'),
    level: getLevelForClass(selectedClass) || val('f-level'),
    class: selectedClass,
    session: val('f-session'),
    admissionNumber: val('f-admissionNumber'),
    guardianFullName: val('f-guardianFullName'),
    relationship: val('f-relationship'),
    phoneNumber: val('f-phoneNumber'),
    email: val('f-email'),
    guardianAddress: val('f-guardianAddress'),
    bloodGroup: val('f-bloodGroup'),
    genotype: val('f-genotype'),
    allergiesSpecialNeeds: val('f-allergiesSpecialNeeds'),
    previousSchoolName: val('f-previousSchoolName'),
    reasonForLeaving: val('f-reasonForLeaving')
  };
}