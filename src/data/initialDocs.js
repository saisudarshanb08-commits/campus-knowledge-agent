export const CATEGORIES = [
  'Academics',
  'Exams & Attendance',
  'Hostel & Mess',
  'Library & Labs',
  'Clubs & Admin',
];

export const STORAGE_KEY = 'campus_knowledge_agent_docs_v1';

export const INITIAL_DOCS = [
  // 1. Academics: Academic Calendar 2026 (4 chunks)
  {
    id: 'acad-1',
    docTitle: 'Academic Calendar 2026',
    category: 'Academics',
    section: 'Section 1: Semester Commencement & Registration',
    content:
      'The Even Semester 2026 commences on January 12, 2026, with mandatory course registration and biometric verification open from January 8 to January 11, 2026 on the Student ERP portal. Odd Semester 2026 begins on August 3, 2026. Late registration up to January 19, 2026 incurs a late fee of ₹1,000, after which enrollment for the semester is frozen.',
  },
  {
    id: 'acad-2',
    docTitle: 'Academic Calendar 2026',
    category: 'Academics',
    section: 'Section 2: CIE-1, CIE-2 & SEE Examination Schedule',
    content:
      'Continuous Internal Evaluation 1 (CIE-1) is scheduled from February 23 to February 28, 2026, covering Units 1 and 2. CIE-2 is scheduled from April 6 to April 11, 2026, covering Units 3 and 4. Last working day for Even Semester classes is May 2, 2026. Semester End Examinations (SEE) will be conducted from May 11 to May 27, 2026, with results declared on June 15, 2026.',
  },
  {
    id: 'acad-3',
    docTitle: 'Academic Calendar 2026',
    category: 'Academics',
    section: 'Section 3: Course Add, Drop & Withdrawal Deadlines',
    content:
      'Students may add or swap elective courses within the first two weeks of instruction, closing on January 24, 2026. Course drop without academic penalty (no "W" grade on transcript) is permitted until February 14, 2026. Late course withdrawal with a "W" grade is allowed up to March 28, 2026, subject to maintaining a minimum load of 16 credits and Faculty Advisor approval.',
  },
  {
    id: 'acad-4',
    docTitle: 'Academic Calendar 2026',
    category: 'Academics',
    section: 'Section 4: Official Academic Holidays 2026',
    content:
      'The institute observes the following official holidays in Even Semester 2026: Makara Sankranti (January 15), Republic Day (January 26), Maha Shivaratri (February 15), Holi (March 4), Ugadi (March 19), Eid-ul-Fitr (March 21, subject to moon sighting), Good Friday (April 3), Dr. B.R. Ambedkar Jayanti (April 14), and May Day (May 1). Summer recess runs from May 28 to August 2, 2026.',
  },

  // 2. Exams & Attendance: Attendance & Examination Ordinance (4 chunks)
  {
    id: 'exam-1',
    docTitle: 'Attendance & Examination Ordinance',
    category: 'Exams & Attendance',
    section: 'Section 1: Mandatory 75% Attendance Requirement',
    content:
      'Every student must maintain a minimum of 75% attendance in each registered theory and laboratory course to be eligible to appear for the Semester End Examination (SEE). Attendance is calculated from the first day of classes until the last instructional day. Students falling below 65% in any course are automatically detained ("NE" / Not Eligible grade) and must re-register for the course in a subsequent semester.',
  },
  {
    id: 'exam-2',
    docTitle: 'Attendance & Examination Ordinance',
    category: 'Exams & Attendance',
    section: 'Section 2: Medical Condonation (65%–74% Band)',
    content:
      'Students with attendance between 65% and 74% due to genuine medical emergencies or hospitalization may apply for condonation. Applications must be submitted to the Dean of Academics within 5 working days of resuming classes, accompanied by a registered medical practitioner certificate, discharge summary/lab reports, and a non-refundable condonation processing fee of ₹500 per course.',
  },
  {
    id: 'exam-3',
    docTitle: 'Attendance & Examination Ordinance',
    category: 'Exams & Attendance',
    section: 'Section 3: CIE Eligibility, Makeup & Passing Criteria',
    content:
      'To pass a course, a student must score at least 40% in Continuous Internal Evaluation (CIE) and at least 35% in the Semester End Examination (SEE), with a combined aggregate of 40% (40/100). A single Makeup CIE is permitted only for students representing the institute in national-level competitions or hospitalized during CIE-1/CIE-2, with prior Dean approval.',
  },
  {
    id: 'exam-4',
    docTitle: 'Attendance & Examination Ordinance',
    category: 'Exams & Attendance',
    section: 'Section 4: Paper Seeing & Revaluation Timeline',
    content:
      'Within 3 working days of SEE result declaration, students can apply online for Answer Script Viewing ("Paper Seeing") at ₹300 per paper. Following script viewing, students may apply for formal Revaluation within 5 working days of result publication by paying ₹1,000 per course. If the revaluation score increases by 10 or more marks, 50% of the revaluation fee is refunded.',
  },

  // 3. Hostel & Mess: Hostel & Dining Rules (4 chunks)
  {
    id: 'hostel-1',
    docTitle: 'Hostel & Dining Rules',
    category: 'Hostel & Mess',
    section: 'Section 1: Hostel Curfew & Biometric Roll-Call',
    content:
      'All residential students must return to their respective hostel blocks before 9:30 PM on weekdays (Monday to Friday) and before 10:30 PM on weekends (Saturday, Sunday, and institute holidays). Night biometric attendance is recorded between 9:30 PM and 10:00 PM on weekdays. Unauthorized late entry after curfew results in a ₹500 fine and parent notification on the second offense.',
  },
  {
    id: 'hostel-2',
    docTitle: 'Hostel & Dining Rules',
    category: 'Hostel & Mess',
    section: 'Section 2: Digital Gate Pass & Overnight Leave',
    content:
      'Students leaving campus overnight or on weekends must apply for a Digital Gate Pass through the CampusConnect app at least 12 hours prior to departure. Approval is granted by the Assistant Warden after automated SMS confirmation from the registered parent/guardian. Emergency same-day passes require in-person verification by the Chief Warden at the Hostel Office.',
  },
  {
    id: 'hostel-3',
    docTitle: 'Hostel & Dining Rules',
    category: 'Hostel & Mess',
    section: 'Section 3: Central Mess Meal Timings',
    content:
      'The Central Dining Hall serves four meals daily: Breakfast from 7:30 AM to 9:15 AM (until 9:45 AM on Sundays), Lunch from 12:15 PM to 2:00 PM, Evening Snacks and Tea from 4:45 PM to 5:45 PM, and Dinner from 7:30 PM to 9:15 PM. Students must tap their RFID ID card at the mess counter; outside food delivery is permitted only up to the main security gate.',
  },
  {
    id: 'hostel-4',
    docTitle: 'Hostel & Dining Rules',
    category: 'Hostel & Mess',
    section: 'Section 4: Sick-Diet Request & Room Regulations',
    content:
      'Unwell students residing in the hostel may request a customized Sick-Diet (khichdi, boiled vegetables, toast, and warm milk) by submitting a Sick-Diet request on the Mess Portal before 9:00 AM for lunch or before 4:00 PM for dinner, endorsed by the Campus Health Centre nurse. Electrical cooking appliances such as induction stoves, heaters, and kettles are strictly prohibited inside hostel rooms.',
  },

  // 4. Library & Labs: Central Library & Computing Facilities (4 chunks)
  {
    id: 'lib-1',
    docTitle: 'Central Library & Computing Facilities',
    category: 'Library & Labs',
    section: 'Section 1: Book Borrowing Limits & Overdue Fines',
    content:
      'Undergraduate students may borrow up to 4 books simultaneously for a loan period of 14 days (postgraduate and research scholars may borrow 6 books for 21 days). Books can be renewed once online if no reservation is pending. Overdue items incur a fine of ₹5 per day per book. Reference textbooks, journals, and bound theses are strictly for in-library consultation.',
  },
  {
    id: 'lib-2',
    docTitle: 'Central Library & Computing Facilities',
    category: 'Library & Labs',
    section: 'Section 2: Library Hours & 24/7 Exam-Week Reading Hall',
    content:
      'During regular academic weeks, the Central Library operates from 8:00 AM to 10:00 PM (Monday to Saturday) and 10:00 AM to 6:00 PM on Sundays. Starting 10 days before CIE-1, CIE-2, and SEE examinations, the Ground Floor Reading Hall transitions to 24/7 operation with valid Student ID entry, quiet-zone enforcement, and free midnight tea/coffee.',
  },
  {
    id: 'lib-3',
    docTitle: 'Central Library & Computing Facilities',
    category: 'Library & Labs',
    section: 'Section 3: GPU Computing Lab Booking Policy',
    content:
      'The High-Performance GPU Computing Lab (Room CS-304, equipped with NVIDIA A100 and RTX 4090 nodes) is available to students for coursework, capstones, and funded research. Slots must be booked at least 24 hours in advance via the Lab Scheduler portal, capped at 4 continuous hours per day and 12 hours per week per student, with faculty advisor sign-off for overnight training jobs.',
  },
  {
    id: 'lib-4',
    docTitle: 'Central Library & Computing Facilities',
    category: 'Library & Labs',
    section: 'Section 4: Acceptable Use & Lab Conduct',
    content:
      'All campus lab workstations require individual LDAP login credentials; sharing passwords or running cryptocurrency mining, unauthorized port scanning, or unlicensed software is prohibited and leads to immediate account suspension. Food and open beverages are barred inside computing labs, and students must save work to cloud/home drives before logging out.',
  },

  // 5. Clubs & Admin: Student Clubs, Events & Anti-Ragging Policy (4 chunks)
  {
    id: 'club-1',
    docTitle: 'Student Clubs, Events & Anti-Ragging Policy',
    category: 'Clubs & Admin',
    section: 'Section 1: Event Proposal & 15-Day Prior Approval',
    content:
      'All student-led technical workshops, cultural nights, hackathons, and guest talks must submit a formal Event Proposal through the Student Affairs Portal at least 15 days prior to the scheduled date. Proposals must include a faculty coordinator endorsement, venue booking request, itemized budget, and external speaker bio for security clearance.',
  },
  {
    id: 'club-2',
    docTitle: 'Student Clubs, Events & Anti-Ragging Policy',
    category: 'Clubs & Admin',
    section: 'Section 2: Club Registration & ₹25,000 Seed Grant Rules',
    content:
      'New student clubs require at least 20 founding student members, a drafted charter, and a permanent faculty mentor to be recognized by the Student Council. Approved clubs are eligible for an annual seed grant of up to ₹25,000 for equipment, competition travel, or event logistics. All expenditure requires original GST invoices submitted within 10 days of event completion.',
  },
  {
    id: 'club-3',
    docTitle: 'Student Clubs, Events & Anti-Ragging Policy',
    category: 'Clubs & Admin',
    section: 'Section 3: Auditorium & Open-Air Sound Cutoff',
    content:
      'Amplified music, PA systems, and stage performances in the Main Auditorium and Open-Air Amphitheatre are subject to a strict sound cutoff at 8:00 PM on all days to respect hostel study hours and neighborhood noise norms. Only during the annual 3-day cultural fest (with prior District Administration permission) is the cutoff extended to 10:00 PM.',
  },
  {
    id: 'club-4',
    docTitle: 'Student Clubs, Events & Anti-Ragging Policy',
    category: 'Clubs & Admin',
    section: 'Section 4: Zero-Tolerance Anti-Ragging Policy',
    content:
      'In compliance with UGC Regulations, ragging in any form—physical, verbal, psychological, or cyber-bullying—is strictly prohibited on campus, in hostels, and on digital platforms. Every student and parent must sign an annual Anti-Ragging Undertaking. Violations carry immediate suspension, expulsion, forfeiture of scholarship, and mandatory filing of an FIR with local police.',
  },
];

export function loadDocsFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DOCS));
      return INITIAL_DOCS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_DOCS;
  } catch {
    return INITIAL_DOCS;
  }
}

export function saveDocsToStorage(docs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
  } catch (err) {
    console.error('Failed to save docs to localStorage:', err);
  }
}

export function resetDefaultDocs() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DOCS));
  } catch (err) {
    console.error('Failed to reset docs in localStorage:', err);
  }
  return INITIAL_DOCS;
}
