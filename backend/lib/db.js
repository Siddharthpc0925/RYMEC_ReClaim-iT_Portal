// ============================================================================
// RYMEC ReClaim-iT: In-Memory / Persisted Campus Data Store & Engine
// ============================================================================

const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { scoreMatch } = require('./matching');
const { sendEmail } = require('./mailer');
const { sendWhatsAppNotification } = require('../services/whatsappService');

function hashPassword(password) {
  return bcrypt.hashSync(password, 10);
}

function sha256(text) {
  return crypto.createHash('sha256').update(text.trim().toLowerCase()).digest('hex');
}

function sha256CaseSensitive(text) {
  return crypto.createHash('sha256').update(String(text || '').trim()).digest('hex');
}

const HANDOVER_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';

function generateCaseSensitiveCode(length = 6) {
  let code = '';
  const bytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i++) {
    code += HANDOVER_ALPHABET[bytes[i] % HANDOVER_ALPHABET.length];
  }
  return code;
}

function deriveDeterministicCode(seedStr) {
  const hash = crypto.createHash('sha256').update(`${seedStr}:RYMEC-HANDOVER-2026`).digest();
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += HANDOVER_ALPHABET[hash[i] % HANDOVER_ALPHABET.length];
  }
  return code;
}

function levenshteinDistance(a, b) {
  const s1 = a.trim().toLowerCase();
  const s2 = b.trim().toLowerCase();
  const m = s1.length;
  const n = s2.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (s1[i - 1] === s2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }
  return dp[m][n];
}

// 1. Campus Locations
const locations = [
  { id: 'loc-1', slug: 'library', name: 'Central Library & Reading Hall', parent_zone: 'Academic Core', x: 28.5, y: 35.0 },
  { id: 'loc-2', slug: 'canteen', name: 'Campus Canteen & Cafeteria', parent_zone: 'Student Amenities', x: 62.0, y: 48.0 },
  { id: 'loc-3', slug: 'main-gate', name: 'RYMEC Main Arch Gate', parent_zone: 'Security & Entrance', x: 50.0, y: 92.0 },
  { id: 'loc-4', slug: 'bus-bay', name: 'College Bus Bay & Parking', parent_zone: 'Transit Zone', x: 82.0, y: 75.0 },
  { id: 'loc-5', slug: 'block-mech', name: 'Mechanical Block & Workshops', parent_zone: 'Engineering Wings', x: 22.0, y: 65.0 },
  { id: 'loc-6', slug: 'block-ee', name: 'Electrical & Electronics Block', parent_zone: 'Engineering Wings', x: 42.0, y: 60.0 },
  { id: 'loc-7', slug: 'cs-it-labs', name: 'CS & IT Laboratory Complex', parent_zone: 'Computing Center', x: 38.0, y: 25.0 },
  { id: 'loc-8', slug: 'auditorium', name: 'Sir M. Visvesvaraya Auditorium', parent_zone: 'Central Facility', x: 70.0, y: 28.0 },
  { id: 'loc-9', slug: 'sports-ground', name: 'Sports Pavilion & Cricket Ground', parent_zone: 'Athletics Zone', x: 80.0, y: 18.0 },
  { id: 'loc-10', slug: 'hostel-road', name: 'Hostel Avenue & Gym Block', parent_zone: 'Residential Zone', x: 15.0, y: 85.0 }
];

// 2. Profiles (Populated with Neon Cloud PostgreSQL Institutional Users)
const initialNeonUsers = [
  {
    id: '1',
    name: 'Campus Security Desk',
    full_name: 'Campus Security Desk',
    email: 'admin@college.edu',
    password_hash: '$2a$10$wE9K9q1eN7kS1vL7jR6XseM4YqJb7z2rD8gM9y3oZ1vP8wQ0qK2aW',
    role: 'ADMIN',
    roll_no: 'ADM-001',
    usn_roll: 'ADM-001',
    department: 'Campus Security Core',
    branch: 'Security & Safety',
    section: 'Main',
    academic_year: 'All Years',
    hostel_block: 'Security Desk Terminal',
    accommodation: 'Security Desk Terminal',
    is_verified: true,
    points: 100,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-20T01:46:14.450Z'
  },
  {
    id: '2',
    name: 'Rahul Sharma',
    full_name: 'Rahul Sharma',
    email: 'student.rahul@rymec.edu.in',
    password_hash: '$2a$10$PzOIMn0Nb.pwcG8zh7iuHOg.Nf7YvRd5enolejTnaoPWS.ZQCWTq2',
    role: 'STUDENT',
    roll_no: '3BR21CS045',
    usn_roll: '3BR21CS045',
    department: 'Computer Science & Engineering',
    branch: 'Computer Science & Engineering',
    section: 'A',
    academic_year: 'Final Year (2025-2026)',
    hostel_block: 'Aryabhata Block-B Room 304',
    accommodation: 'Aryabhata Block-B Room 304',
    is_verified: true,
    points: 10,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-01T14:23:47.825Z'
  },
  {
    id: '3',
    name: 'Prof. Anita Deshmukh',
    full_name: 'Prof. Anita Deshmukh',
    email: 'lecturer.anita@rymec.edu.in',
    password_hash: '$2a$10$PzOIMn0Nb.pwcG8zh7iuHOg.Nf7YvRd5enolejTnaoPWS.ZQCWTq2',
    role: 'FACULTY',
    roll_no: 'FAC-002',
    usn_roll: 'FAC-002',
    department: 'Computer Science & Engineering',
    branch: 'Computer Science & Engineering',
    section: 'A',
    academic_year: 'All Years',
    hostel_block: 'Day Scholar',
    accommodation: 'Day Scholar',
    is_verified: true,
    points: 20,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-01T14:23:48.425Z'
  },
  {
    id: '4',
    name: 'Dr. Mallikarjun G.',
    full_name: 'Dr. Mallikarjun G.',
    email: 'warden.mallikarjun@rymec.edu.in',
    password_hash: '$2a$10$PzOIMn0Nb.pwcG8zh7iuHOg.Nf7YvRd5enolejTnaoPWS.ZQCWTq2',
    role: 'ADMIN',
    roll_no: 'WRD-003',
    usn_roll: 'WRD-003',
    department: 'Hostel Administration',
    branch: 'Administration',
    section: 'Hostel',
    academic_year: 'All Years',
    hostel_block: 'Aryabhata Boys Hostel Block-B',
    accommodation: 'Aryabhata Boys Hostel Block-B',
    is_verified: true,
    points: 20,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-01T14:23:49.000Z'
  },
  {
    id: '5',
    name: 'Dr. Veerendra Kumar',
    full_name: 'Dr. Veerendra Kumar',
    email: 'hod.cse@rymec.edu.in',
    password_hash: '$2a$10$PzOIMn0Nb.pwcG8zh7iuHOg.Nf7YvRd5enolejTnaoPWS.ZQCWTq2',
    role: 'ADMIN',
    roll_no: 'HOD-CSE',
    usn_roll: 'HOD-CSE',
    department: 'Computer Science & Engineering',
    branch: 'Computer Science & Engineering',
    section: 'A',
    academic_year: 'All Years',
    hostel_block: 'Faculty Quarters',
    accommodation: 'Faculty Quarters',
    is_verified: true,
    points: 25,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-01T14:23:49.680Z'
  },
  {
    id: '6',
    name: 'Dr. Priya Kulkarni',
    full_name: 'Dr. Priya Kulkarni',
    email: 'mentor.priya@rymec.edu.in',
    password_hash: '$2a$10$PzOIMn0Nb.pwcG8zh7iuHOg.Nf7YvRd5enolejTnaoPWS.ZQCWTq2',
    role: 'FACULTY',
    roll_no: 'MNT-005',
    usn_roll: 'MNT-005',
    department: 'Student Welfare & Mentorship',
    branch: 'Student Affairs',
    section: 'A',
    academic_year: 'All Years',
    hostel_block: 'Day Scholar',
    accommodation: 'Day Scholar',
    is_verified: true,
    points: 15,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-01T14:23:50.245Z'
  },
  {
    id: '7',
    name: 'Dr. T. Hanumantha Reddy',
    full_name: 'Dr. T. Hanumantha Reddy',
    email: 'principal@rymec.edu.in',
    password_hash: '$2a$10$PzOIMn0Nb.pwcG8zh7iuHOg.Nf7YvRd5enolejTnaoPWS.ZQCWTq2',
    role: 'ADMIN',
    roll_no: 'PRIN-001',
    usn_roll: 'PRIN-001',
    department: 'Principal Secretariat',
    branch: 'Executive',
    section: 'Admin',
    academic_year: 'All Years',
    hostel_block: 'Campus Residence',
    accommodation: 'Campus Residence',
    is_verified: true,
    points: 50,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-01T14:23:50.990Z'
  },
  {
    id: '8',
    name: 'V NAGA PHANENDRA',
    full_name: 'V NAGA PHANENDRA',
    email: 'naga.v.np.vakkalagadda.4532@gmail.com',
    password_hash: '$2a$10$E1FpxiPIKGgeRRsksNMro.Bl4cbTQwfqXmZw.P4u.sYfnZng.0puS',
    role: 'STUDENT',
    roll_no: '3VC24CS144',
    usn_roll: '3VC24CS144',
    department: 'Computer Science & Engineering',
    branch: 'Computer Science & Engineering',
    section: 'C',
    academic_year: '3rd Year',
    hostel_block: 'Day Scholar',
    accommodation: 'Day Scholar',
    is_verified: true,
    points: 10,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-10T15:07:37.051Z'
  },
  {
    id: '9',
    name: 'Vikram Joshi',
    full_name: 'Vikram Joshi',
    email: 'student.vikram1794669410796@rymec.edu.in',
    password_hash: '$2a$10$6eqEdqH2zMugidzYgaWaP.RGPY5pO1eTf3AfaOdy/pSnlg3nNFqdq',
    role: 'STUDENT',
    roll_no: '3BR21CS108',
    usn_roll: '3BR21CS108',
    department: 'Artificial Intelligence & ML',
    branch: 'Artificial Intelligence & ML',
    section: 'A',
    academic_year: '4th Year',
    hostel_block: 'Aryabhata Block-A',
    accommodation: 'Aryabhata Block-A',
    is_verified: true,
    points: 10,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-14T15:17:14.404Z'
  },
  {
    id: '10',
    name: 'SUMANTH GODINAL',
    full_name: 'SUMANTH GODINAL',
    email: 'sumanthgodinal369@gmail.com',
    password_hash: '$2a$10$ZWkO2WQyCWqUHjIti35CYehh37xsLTlN0ASHJV6YI0Pe.V.Xq3gLu',
    role: 'STUDENT',
    roll_no: '3VC24CS135',
    usn_roll: '3VC24CS135',
    department: 'Computer Science & Engineering',
    branch: 'Computer Science & Engineering',
    section: 'C',
    academic_year: '3rd Year',
    hostel_block: 'Day Scholar',
    accommodation: 'Day Scholar',
    is_verified: true,
    points: 10,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-15T08:56:32.587Z'
  },
  {
    id: '11',
    name: 'Akshay G',
    full_name: 'Akshay G',
    email: 'akshaygakshay24@gmail.com',
    password_hash: '$2a$10$Ss6RLQKsiAIC4igM6flfz.q4ucds6wpXSRnvuEGyiigBDbWpgH7au',
    role: 'STUDENT',
    roll_no: '3VC24CS007',
    usn_roll: '3VC24CS007',
    department: 'Computer Science & Engineering',
    branch: 'Computer Science & Engineering',
    section: 'B',
    academic_year: '3rd Year',
    hostel_block: 'Day Scholar',
    accommodation: 'Day Scholar',
    is_verified: true,
    points: 10,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-16T08:05:00.167Z'
  },
  {
    id: '12',
    name: 'Shashank c',
    full_name: 'Shashank c',
    email: 'cshashank403@gmail.com',
    password_hash: '$2a$10$T/muw/oykcXTF./5LCDo9Oylu8xEfXdhbp1BYS9.157OmEKhHW8AO',
    role: 'STUDENT',
    roll_no: '3VC24IS071',
    usn_roll: '3VC24IS071',
    department: 'Computer Science & Engineering',
    branch: 'Computer Science & Engineering',
    section: 'A',
    academic_year: '3rd Year',
    hostel_block: 'Day Scholar',
    accommodation: 'Day Scholar',
    is_verified: true,
    points: 10,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-16T13:23:24.703Z'
  },
  {
    id: '13',
    name: 'Akash',
    full_name: 'Akash',
    email: 'akashagalur45@gmail.com',
    password_hash: '$2a$10$ceGS4zdLIGfTbc2zWNmYneeVhL3wJILK0XwS3Tuk5ceGY.6CIUkPO',
    role: 'STUDENT',
    roll_no: '3VC24CI040',
    usn_roll: '3VC24CI040',
    department: 'Artificial Intelligence & ML',
    branch: 'Artificial Intelligence & ML',
    section: 'A',
    academic_year: '3rd Year',
    hostel_block: 'PG',
    accommodation: 'PG',
    is_verified: true,
    points: 10,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-16T15:20:01.360Z'
  },
  {
    id: '14',
    name: 'Srujan Gondbal',
    full_name: 'Srujan Gondbal',
    email: 'srujangondbal584101@gmail.com',
    password_hash: '$2a$10$QHOWaqBF5R9.pgeY9Rp4dOGWmAG1jdZKiPxs3l.LVF8J4VrJtzokq',
    role: 'STUDENT',
    roll_no: '3VC24IS077',
    usn_roll: '3VC24IS077',
    department: 'Information Science & Engineering',
    branch: 'Information Science & Engineering',
    section: 'A',
    academic_year: '3rd Year',
    hostel_block: 'PG',
    accommodation: 'PG',
    is_verified: true,
    points: 10,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-16T15:26:05.116Z'
  },
  {
    id: '15',
    name: 'VINAY REDDY.B',
    full_name: 'VINAY REDDY.B',
    email: 'vinaybdh.rymec@gmail.com',
    password_hash: '$2a$10$ShHSSzRI5jmBUhgguEKMOu6vzGnfOEysr3cV4SgDkNsZfAWIyByAu',
    role: 'STUDENT',
    roll_no: '3VC24CS149',
    usn_roll: '3VC24CS149',
    department: 'Computer Science & Engineering',
    branch: 'Computer Science & Engineering',
    section: 'C',
    academic_year: '3rd Year',
    hostel_block: 'Day Scholar',
    accommodation: 'Day Scholar',
    is_verified: true,
    points: 10,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-17T08:07:30.266Z'
  },
  {
    id: '16',
    name: 'SIDDHARTH CHIKKALLI',
    full_name: 'SIDDHARTH CHIKKALLI',
    email: 'siddupcking06@gmail.com',
    password_hash: '$2a$10$8qUBs0Meu.YL.PcmuyoVj.ReXT9JNJxcKHPaXe69u0cjJAN9O96Ge',
    role: 'STUDENT',
    roll_no: '3VC24CS127',
    usn_roll: '3VC24CS127',
    department: 'Computer Science & Engineering',
    branch: 'Computer Science & Engineering',
    section: 'C',
    academic_year: '3rd Year',
    hostel_block: 'Day Scholar',
    accommodation: 'Day Scholar',
    is_verified: true,
    points: 0,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-22T12:30:49.069Z'
  },
  {
    id: '17',
    name: 'Akashgouda',
    full_name: 'Akashgouda',
    email: 'akashgoudagoudra@gmail.com',
    password_hash: '$2a$10$QaxwYLYG38RASbi83PMwH.egqqHqmK9/86PyTDyza.HO.CxIfC6m.',
    role: 'STUDENT',
    roll_no: '3VC25CS400',
    usn_roll: '3VC25CS400',
    department: 'Computer Science & Engineering',
    branch: 'Computer Science & Engineering',
    section: 'C',
    academic_year: '3rd Year',
    hostel_block: 'Day Scholar',
    accommodation: 'Day Scholar',
    is_verified: true,
    points: 0,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-22T12:54:02.982Z'
  },
  {
    id: '18',
    name: 'sagar',
    full_name: 'sagar',
    email: 'sgsagar572@gmail.com',
    password_hash: '$2a$10$Cmjk.96Z2ovlAq/ehlVML.97RfWoGn82gUaaPjzU7rAsxIMVdvQl6',
    role: 'STUDENT',
    roll_no: '3VC24CS414',
    usn_roll: '3VC24CS414',
    department: 'Computer Science & Engineering',
    branch: 'Computer Science & Engineering',
    section: 'C',
    academic_year: '3rd Year',
    hostel_block: 'Day Scholar',
    accommodation: 'Day Scholar',
    is_verified: true,
    points: 0,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-23T15:19:38.784Z'
  },
  {
    id: '19',
    name: 'H.KARTHIK',
    full_name: 'H.KARTHIK',
    email: 'karthikhkarthik92@gmail.com',
    password_hash: '$2a$10$tmjfKGnD.NcPHG6jXhjc4O3yL3RXVPnEVnXfPzoKh.eFED8Cyw2Um',
    role: 'STUDENT',
    roll_no: '3VC25CS407',
    usn_roll: '3VC25CS407',
    department: 'Computer Science & Engineering',
    branch: 'Computer Science & Engineering',
    section: 'C',
    academic_year: '3rd Year',
    hostel_block: 'Day Scholar',
    accommodation: 'Day Scholar',
    is_verified: true,
    points: 0,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-26T05:10:08.519Z'
  },
  {
    id: '20',
    name: 'Veeresh mugali',
    full_name: 'Veeresh mugali',
    email: 'veereshmugali8@gmail.com',
    password_hash: '$2a$10$CUK3hRuQJ/Df2Ly.8eOY6.anzqNhW3cLoyRZHLtveCljur9ZubXEC',
    role: 'STUDENT',
    roll_no: '3VC24CS148',
    usn_roll: '3VC24CS148',
    department: 'Computer Science & Engineering',
    branch: 'Computer Science & Engineering',
    section: 'C',
    academic_year: '3rd Year',
    hostel_block: 'Hostel',
    accommodation: 'Hostel',
    is_verified: true,
    points: 0,
    fraud_claims: 0,
    flagged: false,
    created_at: '2026-11-26T05:14:25.513Z'
  }
];

const profiles = [...initialNeonUsers];

// 3. Badges Initial Table (Clean)
const badges = [];

// 4. Points Ledger (Clean)
const pointsLedger = [];

// 5. Items (Pre-seeded with Campus Records and synchronized with Neon Database)
const initialSeedItems = [
  {
    id: 'item-seed-1',
    user_id: '1',
    type: 'FOUND',
    title: 'Blue Titan Fastrack Water Bottle',
    category: 'Bottles & Lunchboxes',
    description: 'Found on Desk 14, 2nd floor reading hall. Deep blue metallic flask with a small dent on lid.',
    colour: 'Blue',
    brand: 'Fastrack',
    location_id: 'loc-1',
    location_name: 'Central Library & Reading Hall',
    location_slug: 'library',
    location_parent: 'Academic Core',
    occurred_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    image_path: '/images/rymec-campus.png',
    held_at: 'Central Library Security Counter',
    verify_question: 'What color is the strap on the cap?',
    verify_answer_hash: sha256('black'),
    is_anonymous: false,
    is_private: false,
    status: 'RETURNED',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'item-seed-2',
    user_id: '2',
    type: 'LOST',
    title: 'Casio FX-991CW Scientific Calculator',
    category: 'Electronics',
    description: 'Misplaced during Mathematics internal exam in CS Lab 3. Has a white sticker on the back cover with initials SK.',
    colour: 'Black',
    brand: 'Casio',
    location_id: 'loc-7',
    location_name: 'CS & IT Laboratory Complex',
    location_slug: 'cs-it-labs',
    location_parent: 'Computing Center',
    occurred_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    image_path: '/images/rymec-building.png',
    held_at: null,
    verify_question: 'What is written on the battery lid inside?',
    verify_answer_hash: sha256('3BR21CS045'),
    is_anonymous: false,
    is_private: false,
    id_roll_no: '3BR21CS045',
    status: 'RETURNED',
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'item-seed-3',
    user_id: '1',
    type: 'FOUND',
    title: 'Brown Leather RFID Wallet with College ID',
    category: 'Wallets & Bags',
    description: 'Handed over to Security Desk near Main Arch Gate. Contains bus pass and student ID card.',
    colour: 'Brown',
    brand: 'Wildcraft',
    location_id: 'loc-3',
    location_name: 'RYMEC Main Arch Gate',
    location_slug: 'main-gate',
    location_parent: 'Security & Entrance',
    occurred_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    image_path: '/images/rymec-campus.png',
    held_at: 'RYMEC Main Gate Security Desk',
    verify_question: 'What is the brand logo emblem color on the front?',
    verify_answer_hash: sha256('silver'),
    is_anonymous: false,
    is_private: true,
    id_roll_no: '3VC24CS148',
    status: 'OPEN',
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'item-seed-4',
    user_id: '2',
    type: 'LOST',
    title: 'Boat Airdopes 141 ANC Case',
    category: 'Electronics',
    description: 'Lost near Campus Canteen outdoor benches around 1:30 PM lunch break.',
    colour: 'White',
    brand: 'Boat',
    location_id: 'loc-2',
    location_name: 'Campus Canteen & Cafeteria',
    location_slug: 'canteen',
    location_parent: 'Student Amenities',
    occurred_at: new Date().toISOString(),
    image_path: '/images/rymec-building.png',
    held_at: null,
    verify_question: 'What color is the silicone protective case?',
    verify_answer_hash: sha256('blue'),
    is_anonymous: false,
    is_private: false,
    status: 'OPEN',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

const items = [...initialSeedItems];

// 6. Pre-computed Matches (Clean)
const matches = [];

// 7. Claims (Clean)
const claims = [];

// 8. Custody Events (Clean)
const custodyEvents = [];

// 9. Messages (Clean)
const messages = [];

// 10. Saved Searches (Clean)
const savedSearches = [];

// 11. Notifications (Clean)
const notifications = [];

// 12. Abuse Reports (Clean)
const abuseReports = [];

// 13. Audit & Activity Logs (Records every user step with campus location)
const auditLogs = [
  {
    id: 'log-seed-1',
    timestamp: new Date().toISOString(),
    user_id: 'user-admin',
    user_name: 'Campus Security Desk',
    user_email: 'admin@college.edu',
    role: 'ADMIN',
    action: 'SYSTEM_STARTUP',
    location_name: 'RYMEC Main Arch Gate',
    campus_zone: 'Security & Entrance',
    details: 'Security desk monitoring initialized and online',
    ip_address: '10.37.146.1'
  }
];

function logUserActivity(payload) {
  const logEntry = {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    user_id: payload.user_id || 'guest',
    user_name: payload.user_name || 'Anonymous User',
    user_email: payload.user_email || 'N/A',
    role: payload.role || 'STUDENT',
    action: payload.action || 'PORTAL_ACTION',
    location_name: payload.location_name || 'Online Portal',
    campus_zone: payload.campus_zone || 'Campus Web Gateway',
    details: payload.details || '',
    ip_address: payload.ip_address || '127.0.0.1'
  };
  auditLogs.unshift(logEntry);
  if (auditLogs.length > 500) auditLogs.pop();
  return logEntry;
}

// Database Helper methods
const db = {
  locations,
  profiles,
  badges,
  pointsLedger,
  items,
  matches,
  claims,
  custodyEvents,
  messages,
  savedSearches,
  notifications,
  abuseReports,
  auditLogs,
  logUserActivity,

  // Public items view generator (filters private, masks anonymous)
  getPublicItems(currentUser = null) {
    return items
      .filter(item => {
        if (item.status === 'REMOVED') return false;
        if (item.is_private) {
          if (!currentUser) return false;
          const isAdmin = currentUser.role === 'ADMIN';
          const isOwner = item.user_id === currentUser.id;
          const isTargetedStudent = item.id_roll_no && item.id_roll_no === currentUser.roll_no;
          return isAdmin || isOwner || isTargetedStudent;
        }
        return true;
      })
      .map(item => {
        const loc = locations.find(l => l.id === item.location_id);
        const owner = profiles.find(p => p.id === item.user_id);
        const isAnon = Boolean(item.is_anonymous);
        const showOwner = currentUser && (currentUser.role === 'ADMIN' || currentUser.id === item.user_id);

        return {
          id: item.id,
          user_id: isAnon && !showOwner ? null : item.user_id,
          reporter_name: isAnon && !showOwner ? 'Anonymous Student' : (owner ? owner.name : 'Campus Member'),
          reporter_roll: isAnon && !showOwner ? null : (owner ? owner.roll_no : null),
          type: item.type,
          title: item.title,
          category: item.category,
          description: item.description,
          colour: item.colour,
          brand: item.brand,
          location_id: item.location_id,
          location_name: loc ? loc.name : (item.location_other || 'Campus Grounds'),
          location_slug: loc ? loc.slug : 'general',
          location_parent: loc ? loc.parent_zone : 'Campus',
          location_other: item.location_other,
          occurred_at: item.occurred_at,
          image_path: item.image_path,
          held_at: item.held_at,
          verify_question: item.verify_question, // question is public
          handover_code: showOwner ? (item.handover_code || deriveDeterministicCode(item.id)) : undefined,
          is_anonymous: item.is_anonymous,
          is_private: item.is_private,
          status: item.status,
          created_at: item.created_at,
          updated_at: item.updated_at
        };
      });
  },

  getItemById(id, currentUser = null) {
    const item = items.find(i => i.id === id);
    if (!item) return null;
    if (item.status === 'REMOVED') return null;

    if (item.is_private) {
      if (!currentUser) return null;
      const isAdmin = currentUser.role === 'ADMIN';
      const isOwner = item.user_id === currentUser.id;
      const isTargeted = item.id_roll_no && item.id_roll_no === currentUser.roll_no;
      if (!isAdmin && !isOwner && !isTargeted) return null;
    }

    const loc = locations.find(l => l.id === item.location_id);
    const owner = profiles.find(p => p.id === item.user_id);
    const isAnon = Boolean(item.is_anonymous);
    const showOwner = currentUser && (currentUser.role === 'ADMIN' || currentUser.id === item.user_id);

    return {
      ...item,
      reporter_name: isAnon && !showOwner ? 'Anonymous Student' : (owner ? owner.name : 'Campus Member'),
      reporter_roll: isAnon && !showOwner ? null : (owner ? owner.roll_no : null),
      reporter_phone: showOwner && owner ? owner.phone : null,
      location_name: loc ? loc.name : (item.location_other || 'Campus Grounds'),
      location_slug: loc ? loc.slug : 'general',
      location_parent: loc ? loc.parent_zone : 'Campus',
      // Strictly protect verify_answer_hash from client
      verify_answer_hash: undefined,
      handover_code: showOwner ? (item.handover_code || deriveDeterministicCode(item.id)) : undefined,
      id_roll_no: currentUser && (currentUser.role === 'ADMIN' || currentUser.roll_no === item.id_roll_no) ? item.id_roll_no : undefined
    };
  },

  // Run match engine when an item is created
  runMatchingForNewItem(newItem) {
    const oppositeType = newItem.type === 'LOST' ? 'FOUND' : 'LOST';
    const loc = locations.find(l => l.id === newItem.location_id);
    const candidates = items.filter(i => i.type === oppositeType && (i.status === 'OPEN' || i.status === 'MATCHED'));

    const createdMatches = [];

    for (const candidate of candidates) {
      const candLoc = locations.find(l => l.id === candidate.location_id);
      const lostItem = newItem.type === 'LOST' ? newItem : candidate;
      const foundItem = newItem.type === 'FOUND' ? newItem : candidate;

      const scored = scoreMatch(
        {
          ...lostItem,
          location_parent: (newItem.type === 'LOST' ? loc : candLoc)?.parent_zone
        },
        {
          ...foundItem,
          location_parent: (newItem.type === 'FOUND' ? loc : candLoc)?.parent_zone
        }
      );

      if (scored.score >= 50) {
        // Upsert match
        const existingIdx = matches.findIndex(
          m => m.lost_item_id === lostItem.id && m.found_item_id === foundItem.id
        );
        const matchObj = {
          id: existingIdx >= 0 ? matches[existingIdx].id : `match-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          lost_item_id: lostItem.id,
          found_item_id: foundItem.id,
          score: scored.score,
          reasons: scored.reasons,
          created_at: new Date().toISOString()
        };

        if (existingIdx >= 0) {
          matches[existingIdx] = matchObj;
        } else {
          matches.push(matchObj);
        }

        // Update item statuses to MATCHED if OPEN
        if (lostItem.status === 'OPEN') lostItem.status = 'MATCHED';
        if (foundItem.status === 'OPEN') foundItem.status = 'MATCHED';

        createdMatches.push(matchObj);

        // Notify both owners
        notifications.push({
          id: `notif-${Date.now()}-lost`,
          user_id: lostItem.user_id,
          message: `Match Found (${scored.score}%): A matching item "${foundItem.title}" was reported.`,
          link: `/items/${foundItem.id}`,
          is_read: false,
          created_at: new Date().toISOString()
        });

        notifications.push({
          id: `notif-${Date.now()}-found`,
          user_id: foundItem.user_id,
          message: `Match Found (${scored.score}%): A matching report "${lostItem.title}" was reported.`,
          link: `/items/${lostItem.id}`,
          is_read: false,
          created_at: new Date().toISOString()
        });

        // Mock email
        const lostOwner = profiles.find(p => p.id === lostItem.user_id);
        const foundOwner = profiles.find(p => p.id === foundItem.user_id);
        if (lostOwner) {
          sendEmail({
            to: lostOwner.email,
            subject: `[RYMEC ReClaim-iT] Possible Match for ${lostItem.title} (${scored.score}%)`,
            body: `A found item matching your lost report was posted. Reasons: ${scored.reasons.join(', ')}`,
            itemTitle: lostItem.title
          });
        }
        if (foundOwner) {
          sendEmail({
            to: foundOwner.email,
            subject: `[RYMEC ReClaim-iT] Match Notification (${scored.score}%)`,
            body: `A lost report matching your found item was registered.`,
            itemTitle: foundItem.title
          });
        }
      }
    }

    // U6: Match against saved searches if newItem is FOUND
    if (newItem.type === 'FOUND') {
      for (const search of savedSearches) {
        let matchesSearch = false;
        if (search.category && search.category.toLowerCase() === newItem.category.toLowerCase()) {
          matchesSearch = true;
        }
        if (search.location_id && search.location_id === newItem.location_id) {
          matchesSearch = true;
        }
        if (search.keywords && (
          newItem.title.toLowerCase().includes(search.keywords.toLowerCase()) ||
          newItem.description.toLowerCase().includes(search.keywords.toLowerCase())
        )) {
          matchesSearch = true;
        }

        if (matchesSearch) {
          notifications.push({
            id: `notif-${Date.now()}-watch`,
            user_id: search.user_id,
            message: `Watchlist Alert! A found item matching your saved alert "${search.keywords || search.category}" was posted.`,
            link: `/items/${newItem.id}`,
            is_read: false,
            created_at: new Date().toISOString()
          });
        }
      }
    }

    return createdMatches;
  },

  // Handover Verification (U3 - Case-Sensitive 6-Character Code)
  async verifyHandover(enteredCode, verifierUser) {
    const cleanCode = String(enteredCode || '').trim();
    const caseHash = sha256CaseSensitive(cleanCode);
    const legacyHash = sha256(cleanCode);
    const now = new Date();

    if (typeof this.getAllItemsFromDatabase === 'function') {
      await this.getAllItemsFromDatabase();
    }

    let claim = claims.find(
      c => (c.handover_code === cleanCode || c.handover_code_hash === caseHash || c.handover_code_hash === legacyHash) && c.status === 'APPROVED'
    );

    let item = null;
    if (claim) {
      if (claim.handover_expires_at && new Date(claim.handover_expires_at) < now) {
        return { success: false, error: 'This handover code has expired (valid for 48 hours). Please request a new claim approval.' };
      }
      item = items.find(i => i.id === claim.item_id);
      if (!item) {
        return { success: false, error: 'Associated item record not found.' };
      }
    } else {
      // Also support direct item handover pass verification (case-sensitive 6-char code)
      item = items.find(i => {
        const itemCode = i.handover_code || deriveDeterministicCode(i.id);
        return itemCode === cleanCode && i.status !== 'REMOVED';
      });
      if (!item) {
        return { success: false, error: 'Invalid case-sensitive handover code. Please check uppercase/lowercase letters and digits on the QR pass.' };
      }
      if (item.status === 'RETURNED') {
        return { success: false, error: 'This item has already been verified and marked as RETURNED.' };
      }
    }

    // Update statuses
    item.status = 'RETURNED';
    item.updated_at = now.toISOString();
    await this.saveItemToDatabase(item);

    // Log custody events
    custodyEvents.push({
      id: `ce-${Date.now()}-hv`,
      item_id: item.id,
      claim_id: claim ? claim.id : null,
      actor_id: verifierUser ? verifierUser.id : null,
      action: 'HANDOVER_VERIFIED',
      note: `6-character case-sensitive handover code verified in person by ${verifierUser ? verifierUser.name : 'Desk Officer'}.`,
      created_at: now.toISOString()
    });

    custodyEvents.push({
      id: `ce-${Date.now()}-ret`,
      item_id: item.id,
      claim_id: claim ? claim.id : null,
      actor_id: claim ? claim.claimant_id : (verifierUser ? verifierUser.id : null),
      action: 'RETURNED',
      note: 'Item successfully returned & case resolved.',
      created_at: now.toISOString()
    });

    // U12: Award points and badges
    const finder = profiles.find(p => String(p.id) === String(item.user_id));
    if (finder) {
      finder.points = (finder.points || 0) + 20;
      pointsLedger.push({
        id: `pl-${Date.now()}-f`,
        user_id: finder.id,
        reason: `Returned item: ${item.title} (+20 pts)`,
        points: 20,
        created_at: now.toISOString()
      });

      const totalReturns = pointsLedger.filter(p => p.user_id === finder.id && p.reason.startsWith('Returned item')).length;
      if (totalReturns >= 1 && !badges.some(b => b.user_id === finder.id && b.badge === 'FIRST_RETURN')) {
        badges.push({ user_id: finder.id, badge: 'FIRST_RETURN', awarded_at: now.toISOString() });
      }
      if (totalReturns >= 5 && !badges.some(b => b.user_id === finder.id && b.badge === 'HELPER')) {
        badges.push({ user_id: finder.id, badge: 'HELPER', awarded_at: now.toISOString() });
      }
      if (totalReturns >= 10 && !badges.some(b => b.user_id === finder.id && b.badge === 'CAMPUS_HERO')) {
        badges.push({ user_id: finder.id, badge: 'CAMPUS_HERO', awarded_at: now.toISOString() });
      }

      await sendEmail({
        to: finder.email,
        subject: `Case Resolved & Handover Verified: ${item.title}`,
        body: `Your reported item "${item.title}" has been verified via handover code (${cleanCode}) and marked as RETURNED (Resolved). You earned +20 Good Samaritan Trust Points!`,
        itemTitle: item.title,
        metadata: { eventType: 'resolved', status: 'RETURNED', code: cleanCode }
      });

      if (finder.phone) {
        await sendWhatsAppNotification({
          toPhone: finder.phone,
          message: `✅ *RYMEC ReClaim-iT Case Resolved:* "${item.title}" was verified with code \`${cleanCode}\` and marked *RETURNED*. You earned +20 Trust Points!`
        });
      }
    }

    if (claim) {
      const claimant = profiles.find(p => String(p.id) === String(claim.claimant_id));
      if (claimant) {
        claimant.points = (claimant.points || 0) + 2;
        pointsLedger.push({
          id: `pl-${Date.now()}-c`,
          user_id: claimant.id,
          reason: `Completed handover for: ${item.title} (+2 pts)`,
          points: 2,
          created_at: now.toISOString()
        });
        await sendEmail({
          to: claimant.email,
          subject: `Handover Completed: ${item.title}`,
          body: `Your claim handover for "${item.title}" is complete and the case is now marked as RETURNED.`,
          itemTitle: item.title,
          metadata: { eventType: 'resolved', status: 'RETURNED', code: cleanCode }
        });
      }

      notifications.push({
        id: `notif-${Date.now()}-ret2`,
        user_id: claim.claimant_id,
        message: `🎉 You received "${item.title}". Case marked RESOLVED!`,
        link: `/items/${item.id}`,
        is_read: false,
        created_at: now.toISOString()
      });
    }

    // Notify item owner
    notifications.push({
      id: `notif-${Date.now()}-ret1`,
      user_id: item.user_id,
      message: `🎉 Handover complete! "${item.title}" marked as RETURNED (Resolved). You earned +20 points!`,
      link: `/items/${item.id}`,
      is_read: false,
      created_at: now.toISOString()
    });

    return {
      success: true,
      item,
      claim: claim || null,
      pointsAwarded: { finder: 20, claimant: claim ? 2 : 0 }
    };
  },

  // Asynchronous Neon Cloud PostgreSQL Integration Helpers
  async findUser(identifier) {
    if (!identifier) return null;
    const clean = identifier.trim().toLowerCase();

    // 1. Try querying Neon Postgres live
    try {
      const p = getPool();
      if (p) {
        const res = await p.query(
          'SELECT * FROM public.users WHERE LOWER(TRIM(email)) = $1 OR LOWER(TRIM(usn_roll)) = $1 LIMIT 1',
          [clean]
        );
        if (res.rows.length > 0) {
          const profile = mapNeonRowToProfile(res.rows[0]);
          const idx = profiles.findIndex(u => u.id === profile.id || u.email.toLowerCase() === profile.email.toLowerCase());
          if (idx >= 0) {
            profiles[idx] = { ...profiles[idx], ...profile };
            return profiles[idx];
          } else {
            profiles.push(profile);
            return profile;
          }
        }
      }
    } catch (err) {
      // Offline or network error: fallback gracefully
    }

    // 2. Fallback to in-memory profiles (preloaded with all Neon database users)
    return profiles.find(
      p => (p.email && p.email.toLowerCase() === clean) ||
           (p.roll_no && p.roll_no.toLowerCase() === clean) ||
           (p.usn_roll && p.usn_roll.toLowerCase() === clean)
    ) || null;
  },

  async saveUserToDatabase(user) {
    // 1. Upsert into in-memory profiles immediately
    const existingIdx = profiles.findIndex(p => p.email.toLowerCase() === user.email.toLowerCase());
    if (existingIdx >= 0) {
      profiles[existingIdx] = { ...profiles[existingIdx], ...user };
    } else {
      profiles.push(user);
    }

    // 2. Persist to Neon Postgres
    try {
      const p = getPool();
      if (p) {
        let dbRole = 'student';
        const r = (user.role || '').toLowerCase();
        if (r === 'admin') dbRole = 'principal';
        else if (r === 'faculty') dbRole = 'lecturer';
        else if (['student', 'lecturer', 'warden', 'hod', 'mentor', 'principal'].includes(r)) dbRole = r;

        const res = await p.query(
          `INSERT INTO public.users (
            full_name, email, password_hash, role, usn_roll, department, branch, section, academic_year, hostel_block, phone, is_verified, verification_code, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW(), NOW())
          ON CONFLICT (email) DO UPDATE SET
            full_name = EXCLUDED.full_name,
            password_hash = EXCLUDED.password_hash,
            usn_roll = EXCLUDED.usn_roll,
            branch = EXCLUDED.branch,
            section = EXCLUDED.section,
            academic_year = EXCLUDED.academic_year,
            hostel_block = EXCLUDED.hostel_block,
            phone = COALESCE(EXCLUDED.phone, public.users.phone),
            is_verified = EXCLUDED.is_verified,
            verification_code = EXCLUDED.verification_code,
            updated_at = NOW()
          RETURNING *`,
          [
            user.name || user.full_name,
            user.email.toLowerCase().trim(),
            user.password_hash,
            dbRole,
            user.roll_no || user.usn_roll,
            user.department || user.branch || 'Computer Science & Engineering',
            user.branch || 'Computer Science & Engineering',
            user.section || 'A',
            user.academic_year || '3rd Year',
            user.accommodation || user.hostel_block || 'Day Scholar',
            user.phone || null,
            Boolean(user.is_verified),
            user.verification_code || null
          ]
        );
        if (res.rows.length > 0) {
          const saved = mapNeonRowToProfile(res.rows[0]);
          user.id = saved.id;
        }
      }
    } catch (err) {
      console.warn('[DB] Live Neon insert warning:', err.message);
    }
    return user;
  },

  async updateUserVerification(email, isVerified, verificationCode) {
    const cleanEmail = email.toLowerCase().trim();
    const user = profiles.find(p => p.email.toLowerCase() === cleanEmail);
    if (user) {
      user.is_verified = isVerified;
      user.verification_code = verificationCode;
    }

    try {
      const p = getPool();
      if (p) {
        await p.query(
          'UPDATE public.users SET is_verified = $1, verification_code = $2, updated_at = NOW() WHERE LOWER(TRIM(email)) = $3',
          [Boolean(isVerified), verificationCode || null, cleanEmail]
        );
      }
    } catch (err) {
      console.warn('[DB] Update verification in Neon warning:', err.message);
    }
    return user;
  },

  async getAllDatabaseUsers() {
    try {
      const p = getPool();
      if (p) {
        const res = await p.query(
          'SELECT id, full_name, email, role, usn_roll, department, branch, section, academic_year, hostel_block, phone, is_verified, created_at FROM public.users ORDER BY id ASC'
        );
        if (res.rows.length > 0) {
          return res.rows.map(mapNeonRowToProfile);
        }
      }
    } catch (err) {
      console.warn('[DB] getAllDatabaseUsers Neon query warning:', err.message);
    }
    return profiles;
  },

  async saveItemToDatabase(item) {
    try {
      const p = getPool();
      if (p) {
        const dateLostFound = item.occurred_at ? new Date(item.occurred_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
        await p.query(
          `INSERT INTO public.items (
            id, type, title, category, description, location_id, location_other,
            date_lost_found, primary_color, brand, status, is_high_value,
            is_sensitive, id_roll_no, verify_question, verify_answer_hash,
            images, user_id, handover_code, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, NOW(), NOW())
          ON CONFLICT (id) DO UPDATE SET
            title = EXCLUDED.title,
            category = EXCLUDED.category,
            description = EXCLUDED.description,
            primary_color = EXCLUDED.primary_color,
            status = EXCLUDED.status,
            handover_code = COALESCE(EXCLUDED.handover_code, public.items.handover_code),
            updated_at = NOW()`,
          [
            item.id,
            item.type,
            item.title,
            item.category,
            item.description,
            item.location_id || null,
            item.location_other || null,
            dateLostFound,
            item.colour || item.color || 'Unspecified',
            item.brand || null,
            item.status || 'OPEN',
            Boolean(item.is_high_value),
            Boolean(item.is_sensitive),
            item.id_roll_no || null,
            item.verify_question || null,
            item.verify_answer_hash || null,
            JSON.stringify(item.image_path ? [item.image_path] : []),
            String(item.user_id),
            item.handover_code || deriveDeterministicCode(item.id),
          ]
        );
      }
    } catch (err) {
      console.warn('[DB] Live Neon item insert warning:', err.message);
    }
    return item;
  },

  async getAllItemsFromDatabase() {
    try {
      const p = getPool();
      if (p) {
        const res = await p.query(`SELECT * FROM public.items ORDER BY created_at DESC`);
        if (res && res.rows) {
          for (const row of res.rows) {
            const loc = locations.find(l => l.id === row.location_id);
            let imgList = [];
            try {
              imgList = Array.isArray(row.images) ? row.images : JSON.parse(row.images || '[]');
            } catch (e) {
              imgList = [];
            }
            const mappedItem = {
              id: row.id,
              user_id: String(row.user_id),
              type: row.type,
              title: row.title,
              category: row.category,
              description: row.description || '',
              colour: row.primary_color || 'Not specified',
              brand: row.brand || null,
              location_id: row.location_id || null,
              location_other: row.location_other || null,
              location_name: loc ? loc.name : (row.location_other || 'Campus Grounds'),
              location_slug: loc ? loc.slug : undefined,
              location_parent: loc ? loc.parent_zone : 'General Campus',
              occurred_at: row.date_lost_found ? new Date(row.date_lost_found).toISOString() : (row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString()),
              image_path: imgList[0] || (row.type === 'LOST' ? '/images/rymec-building.png' : '/images/rymec-campus.png'),
              held_at: row.type === 'FOUND' ? 'With finder / Security Desk' : null,
              verify_question: row.verify_question || null,
              secret_question: row.verify_question || null,
              verify_answer_hash: row.verify_answer_hash || null,
              handover_code: row.handover_code || deriveDeterministicCode(row.id),
              is_anonymous: false,
              is_private: Boolean(row.is_sensitive),
              id_roll_no: row.id_roll_no || null,
              status: row.status || 'OPEN',
              created_at: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
              updated_at: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString()
            };

            const existingIdx = items.findIndex(i => i.id === mappedItem.id);
            if (existingIdx >= 0) {
              items[existingIdx] = mappedItem;
            } else {
              items.push(mappedItem);
            }
          }
        }
      }
    } catch (err) {
      console.warn('[DB] getAllItemsFromDatabase warning:', err.message);
    }
    return items;
  },

  async getPublicItemsAsync(currentUser = null) {
    await this.getAllItemsFromDatabase();
    return this.getPublicItems(currentUser);
  }
};

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
require('dotenv').config();

const { Pool } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_v6jYWOA8ygeX@ep-floral-resonance-bfbsw5as-pooler.c-5.us-west-2.aws.neon.tech/neondb?sslmode=require';

let pool = null;
function getPool() {
  if (!pool) {
    try {
      pool = new Pool({
        connectionString: DATABASE_URL,
        ssl: { rejectUnauthorized: false },
        connectionTimeoutMillis: 5000,
        idleTimeoutMillis: 10000,
        max: 5
      });
      pool.on('error', (err) => {
        console.warn('[Postgres Pool Warning]:', err.message);
      });
    } catch (e) {
      console.warn('[Postgres Pool Init Error]:', e.message);
    }
  }
  return pool;
}

function normalizeRole(role) {
  const r = (role || '').toLowerCase();
  if (['admin', 'principal', 'hod', 'warden'].includes(r)) return 'ADMIN';
  if (['lecturer', 'mentor', 'faculty'].includes(r)) return 'FACULTY';
  return 'STUDENT';
}

function mapNeonRowToProfile(row) {
  return {
    id: String(row.id),
    name: row.full_name,
    full_name: row.full_name,
    roll_no: (row.usn_roll || (row.email ? row.email.split('@')[0] : `USER-${row.id}`)).trim().toUpperCase(),
    usn_roll: (row.usn_roll || (row.email ? row.email.split('@')[0] : `USER-${row.id}`)).trim().toUpperCase(),
    email: (row.email || '').toLowerCase().trim(),
    password_hash: row.password_hash,
    phone: row.phone || null,
    role: normalizeRole(row.role),
    original_role: row.role,
    department: row.department,
    branch: row.branch || row.department || 'Computer Science & Engineering',
    section: row.section || 'A',
    academic_year: row.academic_year || '3rd Year',
    accommodation: row.hostel_block || 'Day Scholar',
    points: 10,
    fraud_claims: 0,
    flagged: false,
    is_verified: row.is_verified === true || row.is_verified === 'true' || row.is_verified === 1,
    verification_code: row.verification_code || null,
    created_at: row.created_at || new Date().toISOString()
  };
}

module.exports = {
  db,
  sha256,
  sha256CaseSensitive,
  generateCaseSensitiveCode,
  deriveDeterministicCode,
  levenshteinDistance,
  sendEmail
};
