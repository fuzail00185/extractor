import { parseName } from './name-parser.js';
import { suggestGender } from './gender-detector.js';
import { DEFAULT_SEED } from '../config/seed.js';
import { getLevelForClass, isValidClass } from '../config/classes.js';
import { NA } from '../config/constants.js';

export function generateSeedRecord({ fullName, className, seed }) {
  const parsed = parseName(fullName);
  if (!parsed) return null;

  const s = Object.assign({}, DEFAULT_SEED, seed || {});

  const validClass = isValidClass(className) ? className : 'NA';

  const record = {
    id: null,
    surname: parsed.surname,
    firstName: parsed.firstName,
    otherName: parsed.otherName || '',
    originalFullName: parsed.originalFullName,
    gender: suggestGender(parsed.originalFullName) || NA,
    dateOfBirth: NA,
    religion: s.religion || DEFAULT_SEED.religion,
    stateOfOrigin: NA,
    lga: NA,
    homeAddress: NA,
    level: validClass !== 'NA' ? getLevelForClass(validClass) : NA,
    class: validClass,
    session: s.session || DEFAULT_SEED.session,
    admissionNumber: NA,
    guardianFullName: NA,
    relationship: NA,
    phoneNumber: s.phoneNumber || DEFAULT_SEED.phoneNumber,
    email: NA,
    guardianAddress: NA,
    bloodGroup: NA,
    genotype: NA,
    allergiesSpecialNeeds: NA,
    previousSchoolName: NA,
    reasonForLeaving: NA,
    sourceImportId: null,
    createdAt: null,
    updatedAt: null
  };

  return record;
}