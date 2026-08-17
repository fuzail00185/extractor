const FEMALE_NAMES = new Set([
  'Aisha', 'Aishatu', 'Amina', 'Aminatu', 'Aminah', 'Fatima', 'Fatimah', 'Fatimat',
  'Hauwa', 'Hauwau', 'Hafsat', 'Hadiza', 'Hajara', 'Halima', 'Halimah', 'Hassana',
  'Hussaina', 'Khadija', 'Khadijah', 'Khadijat', 'Ladi', 'Laraba', 'Maimuna', 'Maryam',
  'Maryamu', 'Maryama', 'Mariam', 'Nana', 'Nafisa', 'Nafisat', 'Nasiha', 'Rabi', 'Rabiat',
  'Rahma', 'Rahmat', 'Rukayya', 'Rukayyah', 'Rukayat', 'Saadatu', 'Sadiya', 'Safiya',
  'Safiyya', 'Salamatu', 'Saudatu', 'Sultana', 'Sumayya', 'Zainab', 'Zainabu', 'Zahra',
  'Zahrah', 'Zainat', 'Bilkisu', 'Binta', 'Adaeze', 'Chiamaka', 'Chidinma', 'Chioma',
  'Ngozi', 'Nkechi', 'Nneka', 'Ogechi', 'Chinyere', 'Adanna', 'Amara', 'Ifeoma',
  'Ummi', 'Ummu', 'Ummul', 'Amina', 'Zuwaira', 'Yusra', 'Yasmin', 'Yasmina', 'Asma',
  'Asmau', 'Awa', 'Balaraba', 'Gambo', 'Hajiya', 'Iya', 'Mairo', 'Talatu',
  'Habiba', 'Habibah', 'Hasana', 'Ibrahimah', 'Jummai', 'Kande', 'Laila', 'Layla',
  'Magajiya', 'Maimunatu', 'Marya', 'Mustafa', 'Rabi', 'Rukayya', 'Safina', 'Sakina',
  'Salma', 'Salimah', 'Saniya', 'Saratu', 'Shaheeda', 'Shamsiya', 'Zahrau', 'Zulai',
  'Zulaikha', 'Zuwaira'
]);

const FEMALE_SUFFIXES = ['-atu', '-ima', '-ama'];
const FEMALE_SUFFIX_WORDS = ['atu'];

const MALE_NAMES = new Set([
  'Muhammad', 'Mohammed', 'Mohammad', 'Muhammadu', 'Musa', 'Ibrahim', 'Ibraheem',
  'Abdullahi', 'Abdullah', 'Abdul', 'Abdulkadir', 'Abdulrahman', 'Abdulrahim',
  'Abdulaziz', 'Abdulhamid', 'Abubakar', 'Bello', 'Umar', 'Umaru', 'Omar', 'Yusuf',
  'Yusufu', 'Ali', 'Aliyu', 'Sani', 'Suleiman', 'Suleman', 'Sule', 'Kabiru', 'Adamu',
  'Adam', 'Haruna', 'Ismail', 'Ismaila', 'Isah', 'Isa', 'Salisu', 'Sarkin', 'Ahmad',
  'Ahmadu', 'Ahmed', 'Auwal', 'Auwalu', 'Bala', 'Danladi', 'Danjuma', 'Garba', 'Hassan',
  'Hassanu', 'Hussaini', 'Hussain', 'Jibril', 'Jibrin', 'Kabir', 'Khalid', 'Lawan',
  'Mahmud', 'Malami', 'Mansur', 'Nasiru', 'Nasir', 'Nuhu', 'Nurudeen', 'Rabi', 'Rafiu',
  'Rasheed', 'Rashid', 'Saadu', 'Sa\'idu', 'Saidu', 'Salihu', 'Shehu', 'Suleimanu',
  'Tijjani', 'Tijani', 'Wada', 'Yakubu', 'Yau', 'Yaya', 'Zubairu', 'Zubair', 'Zakari',
  'Zakariyya', 'Chibuzor', 'Chukwudi', 'Emeka', 'Ikechukwu', 'Obinna', 'Chinedu',
  'Nnamdi', 'Oluwaseun', 'Olawale', 'Oluwatobi', 'Tunde', 'Kunle', 'Segun', 'Femi',
  'Damilare', 'Ayodeji', 'Ayoola', 'Abdulkarim', 'Abdulfatai', 'Abdulkabir', 'Abiodun'
]);

const MALE_TITLES = ['Alhaji', 'Malam', 'Mallam'];
const FEMALE_TITLES = ['Hajiya', 'Hajja', 'Umm'];

const FEMALE_PREFIXES = ['umm', 'ummul', 'ummah'];

function tokenize(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function cleanToken(token) {
  return token.toLowerCase().replace(/[^a-z]/g, '');
}

function capFirst(token) {
  return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
}

export function suggestGender(fullName) {
  const raw = String(fullName || '').trim();
  if (!raw) return null;

  const tokens = tokenize(raw);

  for (const t of tokens) {
    if (FEMALE_TITLES.includes(capFirst(t))) return 'Female';
    if (MALE_TITLES.includes(capFirst(t))) return 'Male';
  }

  for (const t of tokens) {
    for (const p of FEMALE_PREFIXES) {
      if (t.startsWith(p)) return 'Female';
    }
  }

  for (const t of tokens) {
    const c = cleanToken(t);
    if (c.length > 3 && (c.endsWith('atu') || c.endsWith('ima') || c.endsWith('atu') || c.endsWith('ama'))) {
      return 'Female';
    }
  }

  for (const t of tokens) {
    if (FEMALE_NAMES.has(capFirst(t))) return 'Female';
  }
  for (const t of tokens) {
    if (MALE_NAMES.has(capFirst(t))) return 'Male';
  }

  return null;
}