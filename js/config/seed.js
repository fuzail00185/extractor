export const DEFAULT_SEED = {
  religion: 'Islam',
  session: '2025/2026',
  phoneNumber: '08012345678',
  gender: null,
  dateOfBirth: 'NA',
  stateOfOrigin: 'NA',
  lga: 'NA',
  homeAddress: 'NA',
  guardianFullName: 'NA',
  relationship: 'NA',
  email: 'NA',
  guardianAddress: 'NA',
  bloodGroup: 'NA',
  genotype: 'NA',
  allergiesSpecialNeeds: 'NA',
  previousSchoolName: 'NA',
  reasonForLeaving: 'NA'
};

export const DEFAULT_ADMISSION_CONFIG = {
  prefix: 'PUA/2025/',
  startingNumber: 1,
  padding: 4,
  enabled: false
};

export const DEFAULT_SEED_CONFIG = {
  religion: DEFAULT_SEED.religion,
  session: DEFAULT_SEED.session,
  phoneNumber: DEFAULT_SEED.phoneNumber,
  admission: { ...DEFAULT_ADMISSION_CONFIG }
};