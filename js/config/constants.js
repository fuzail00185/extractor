export const NA = 'NA';

export const SESSION_DEFAULT = '2025/2026';

export const CSV_COLUMNS = [
  { key: 'surname', label: 'Surname (Last Name)', header: 'Surname' },
  { key: 'firstName', label: 'First Name', header: 'First Name' },
  { key: 'otherName', label: 'Other Name (Optional)', header: 'Other Name' },
  { key: 'gender', label: 'Gender', header: 'Gender' },
  { key: 'dateOfBirth', label: 'Date of Birth', header: 'Date of Birth' },
  { key: 'religion', label: 'Religion', header: 'Religion' },
  { key: 'stateOfOrigin', label: 'State of Origin', header: 'State of Origin' },
  { key: 'lga', label: 'LGA', header: 'LGA' },
  { key: 'homeAddress', label: 'Home Address', header: 'Home Address' },
  { key: 'level', label: 'Level (auto-set)', header: 'Level' },
  { key: 'class', label: 'Class', header: 'Class' },
  { key: 'session', label: 'Session', header: 'Session' },
  { key: 'admissionNumber', label: 'Admission Number', header: 'Admission Number' },
  { key: 'guardianFullName', label: 'Guardian Full Name', header: 'Guardian Full Name' },
  { key: 'relationship', label: 'Relationship', header: 'Relationship' },
  { key: 'phoneNumber', label: 'Phone Number', header: 'Phone Number' },
  { key: 'email', label: 'Email (optional)', header: 'Email' },
  { key: 'guardianAddress', label: 'Guardian Address', header: 'Guardian Address' },
  { key: 'bloodGroup', label: 'Blood Group', header: 'Blood Group' },
  { key: 'genotype', label: 'Genotype', header: 'Genotype' },
  { key: 'allergiesSpecialNeeds', label: 'Allergies / Special Needs', header: 'Allergies / Special Needs' },
  { key: 'previousSchoolName', label: 'Previous School Name', header: 'Previous School Name' },
  { key: 'reasonForLeaving', label: 'Reason for Leaving', header: 'Reason for Leaving' }
];

export const CSV_HEADERS = CSV_COLUMNS.map((c) => c.header);

export const FIELD_KEYS = CSV_COLUMNS.map((c) => c.key);

export const GENDERS = ['Male', 'Female'];

export const RELIGIONS = ['Islam', 'Christianity', 'Traditional', 'Other'];

export const RELATIONSHIPS = [
  'Father',
  'Mother',
  'Guardian',
  'Uncle',
  'Aunt',
  'Grandparent',
  'Sibling',
  'Other'
];

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const GENOTYPES = ['AA', 'AS', 'SS', 'AC', 'Unknown'];

export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'Gombe', 'Imo', 'Jigawa',
  'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger',
  'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe',
  'Zamfara', 'FCT Abuja'
];

export const ROUTES = [
  { name: 'dashboard', label: 'Dashboard', icon: '\u25A1' },
  { name: 'import', label: 'PDF Import', icon: '\u2913' },
  { name: 'review', label: 'Student Review', icon: '\u270E' },
  { name: 'records', label: 'Student Records', icon: '\u263A' },
  { name: 'print', label: 'Print Center', icon: '\u2702' },
  { name: 'seed', label: 'Seed Settings', icon: '\u2699' },
  { name: 'settings', label: 'Settings', icon: '\u2699' }
];