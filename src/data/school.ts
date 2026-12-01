export const SCHOOL = {
  name: 'Saraswati Public School',
  shortName: 'SPS',
  tagline: 'One platform for attendance, fees, homework, examinations, teachers, students and parent communication.',
  village: 'Chimnawas',
  address: 'Village Chimnawas, Tehsil Narnaul, District Mahendragarh, Haryana — 123001',
  phone: '+91 98123 45678',
  email: 'office@saraswatischool.edu.in',
  affiliation: 'Affiliated to BSEH, Bhiwani',
  principalName: 'Dr. Ramesh Chandra Sharma',
  established: 1998,
  session: '2026-27',
  motto: 'विद्या ददाति विनयम्',
} as const

export const SUBJECTS_BY_STANDARD: Record<number, string[]> = {
  6: ['English', 'Hindi', 'Mathematics', 'Science', 'Social Science'],
  7: ['English', 'Hindi', 'Mathematics', 'Science', 'Social Science'],
  8: ['English', 'Hindi', 'Mathematics', 'Science', 'Social Science'],
  9: ['English', 'Hindi', 'Mathematics', 'Science', 'Social Science', 'Computer Science'],
  10: ['English', 'Hindi', 'Mathematics', 'Science', 'Social Science', 'Computer Science'],
}

export const STANDARDS = [6, 7, 8, 9, 10]
export const SECTIONS = ['A', 'B']

/** Monthly tuition fee (₹) by standard. */
export const FEE_BY_STANDARD: Record<number, number> = {
  6: 1200,
  7: 1400,
  8: 1500,
  9: 1800,
  10: 2000,
}
