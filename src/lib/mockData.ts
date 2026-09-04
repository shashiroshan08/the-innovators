import type { Student, Exemption, SessionState, Course, ProxyRecord, SessionHistoryRecord, AcademicRecord, NoteRecord } from './types';

export const UNIVERSITY_NAME = 'Sarala Birla University';
export const SUBJECT = 'Distributed Systems';
export const COURSE_LABEL = 'CS402 - Distributed Systems';
export const SESSION_DURATION_SEC = 300;

export const initialStudents: Student[] = [
  { id: 's1', rollNo: '21CS001', name: 'Aarav Sharma', department: 'CSE', batch: '2024', guardianName: 'Rajesh Sharma', guardianPhone: '+91 98100 11201', studentPhone: '+91 99001 20101', attendancePct: 92, spoofedContact: false, portalLocked: false },
  { id: 's2', rollNo: '21CS002', name: 'Diya Patel', department: 'CSE', batch: '2024', guardianName: 'Suresh Patel', guardianPhone: '+91 98100 11202', studentPhone: '+91 99001 20102', attendancePct: 88, spoofedContact: false, portalLocked: false },
  { id: 's3', rollNo: '21CS003', name: 'Kabir Singh', department: 'CSE', batch: '2024', guardianName: 'Manjeet Singh', guardianPhone: '+91 98100 11203', studentPhone: '+91 99001 20103', attendancePct: 74, spoofedContact: false, portalLocked: false },
  { id: 's4', rollNo: '21CS004', name: 'Ananya Iyer', department: 'CSE', batch: '2024', guardianName: 'Krishnan Iyer', guardianPhone: '+91 98100 11204', studentPhone: '+91 99001 20104', attendancePct: 96, spoofedContact: false, portalLocked: false },
  { id: 's5', rollNo: '21CS005', name: 'Rohan Verma', department: 'CSE', batch: '2024', guardianName: 'Dev Verma', guardianPhone: '+91 98100 11205', studentPhone: '+91 98100 11205', attendancePct: 68, spoofedContact: true, portalLocked: false },
  { id: 's6', rollNo: '21CS006', name: 'Ishita Nair', department: 'CSE', batch: '2024', guardianName: 'Prakash Nair', guardianPhone: '+91 98100 11206', studentPhone: '+91 99001 20106', attendancePct: 81, spoofedContact: false, portalLocked: false },
  { id: 's7', rollNo: '21CS007', name: 'Vivaan Gupta', department: 'CSE', batch: '2024', guardianName: 'Anil Gupta', guardianPhone: '+91 98100 11207', studentPhone: '+91 99001 20107', attendancePct: 79, spoofedContact: false, portalLocked: false },
  { id: 's8', rollNo: '21CS008', name: 'Sara Khan', department: 'CSE', batch: '2024', guardianName: 'Imran Khan', guardianPhone: '+91 98100 11208', studentPhone: '+91 99001 20108', attendancePct: 90, spoofedContact: false, portalLocked: false },
  { id: 's9', rollNo: '21CS009', name: 'Arjun Reddy', department: 'CSE', batch: '2024', guardianName: 'Naresh Reddy', guardianPhone: '+91 98100 11209', studentPhone: '+91 99001 20109', attendancePct: 71, spoofedContact: false, portalLocked: false },
  { id: 's10', rollNo: '21CS010', name: 'Meera Joshi', department: 'CSE', batch: '2024', guardianName: 'Uday Joshi', guardianPhone: '+91 98100 11210', studentPhone: '+91 99001 20110', attendancePct: 85, spoofedContact: false, portalLocked: false },
  { id: 's11', rollNo: '21CS011', name: 'Aditya Rao', department: 'CSE', batch: '2024', guardianName: 'Mohan Rao', guardianPhone: '+91 98100 11211', studentPhone: '+91 99001 20111', attendancePct: 77, spoofedContact: false, portalLocked: false },
  { id: 's12', rollNo: '21CS012', name: 'Kavya Desai', department: 'CSE', batch: '2024', guardianName: 'Sandeep Desai', guardianPhone: '+91 98100 11212', studentPhone: '+91 99001 20112', attendancePct: 94, spoofedContact: false, portalLocked: false },
  { id: 's13', rollNo: '21CS013', name: 'Reyansh Pillai', department: 'CSE', batch: '2024', guardianName: 'Vinod Pillai', guardianPhone: '+91 98100 11213', studentPhone: '+91 99001 20113', attendancePct: 69, spoofedContact: false, portalLocked: false },
  { id: 's14', rollNo: '21CS014', name: 'Anika Bose', department: 'CSE', batch: '2024', guardianName: 'Subhash Bose', guardianPhone: '+91 98100 11214', studentPhone: '+91 99001 20114', attendancePct: 83, spoofedContact: false, portalLocked: false },
  { id: 's15', rollNo: '21CS015', name: 'Vihaan Mehta', department: 'CSE', batch: '2024', guardianName: 'Harish Mehta', guardianPhone: '+91 98100 11215', studentPhone: '+91 98100 11215', attendancePct: 65, spoofedContact: true, portalLocked: false },
  { id: 's16', rollNo: '21CS016', name: 'Myra Agarwal', department: 'CSE', batch: '2024', guardianName: 'Rakesh Agarwal', guardianPhone: '+91 98100 11216', studentPhone: '+91 99001 20116', attendancePct: 87, spoofedContact: false, portalLocked: false },
  { id: 's17', rollNo: '21CS017', name: 'Sai Krishnan', department: 'CSE', batch: '2024', guardianName: 'Bala Krishnan', guardianPhone: '+91 98100 11217', studentPhone: '+91 99001 20117', attendancePct: 80, spoofedContact: false, portalLocked: false },
  { id: 's18', rollNo: '21CS018', name: 'Navya Chopra', department: 'CSE', batch: '2024', guardianName: 'Dinesh Chopra', guardianPhone: '+91 98100 11218', studentPhone: '+91 99001 20118', attendancePct: 91, spoofedContact: false, portalLocked: false },
  { id: 's19', rollNo: '21CS019', name: 'Dhruv Malhotra', department: 'CSE', batch: '2024', guardianName: 'Sushil Malhotra', guardianPhone: '+91 98100 11219', studentPhone: '+91 99001 20119', attendancePct: 73, spoofedContact: false, portalLocked: false },
  { id: 's20', rollNo: '21CS020', name: 'Tara Bhatia', department: 'CSE', batch: '2024', guardianName: 'Gaurav Bhatia', guardianPhone: '+91 98100 11220', studentPhone: '+91 99001 20120', attendancePct: 89, spoofedContact: false, portalLocked: false },
];

export const initialExemptions: Exemption[] = [
  { id: 'e1', studentId: 's3', rollNo: '21CS003', name: 'Kabir Singh', category: 'NCC / NSS Camp', fromDate: '2026-08-20', toDate: '2026-08-22', lectures: 'All CS402 lectures', referenceId: 'NCC-2026-0820', status: 'Approved' },
  { id: 'e2', studentId: 's9', rollNo: '21CS009', name: 'Arjun Reddy', category: 'Sports Tournament', fromDate: '2026-08-21', toDate: '2026-08-23', lectures: 'All CS402 lectures', referenceId: 'SPT-2026-0821', status: 'Approved' },
  { id: 'e3', studentId: 's14', rollNo: '21CS014', name: 'Anika Bose', category: 'Cultural Fest / Tech Symposium', fromDate: '2026-08-19', toDate: '2026-08-21', lectures: 'All CS402 lectures', referenceId: 'CUL-2026-0819', status: 'Approved' },
  { id: 'e4', studentId: 's13', rollNo: '21CS013', name: 'Reyansh Pillai', category: 'Medical / Authorized Leave', fromDate: '2026-08-18', toDate: '2026-08-20', lectures: 'All CS402 lectures', referenceId: 'MED-2026-0818', status: 'Approved' },
];

export const initialSession: SessionState = {
  active: true,
  course: COURSE_LABEL,
  subject: SUBJECT,
  department: 'Computer Science & Engineering',
  semester: 'Semester 7',
  section: 'A',
  roomNo: 'LH-204',
  startedAt: Date.now(),
  durationSec: SESSION_DURATION_SEC,
  remainingSec: SESSION_DURATION_SEC,
  rotationMs: 10000,
};

export const STUDENT_USER_ID = 's1';

export const studentCourses: Course[] = [
  { code: 'CS402', name: 'Distributed Systems', conducted: 48, attended: 44 },
  { code: 'CS403', name: 'Operating Systems', conducted: 40, attended: 35 },
  { code: 'CS404', name: 'Computer Networks', conducted: 36, attended: 26 },
  { code: 'CS405', name: 'Database Management Systems', conducted: 42, attended: 40 },
];

export const initialProxyRecords: ProxyRecord[] = [
  { id: 'p1', studentId: 's5', studentName: 'Rohan Verma', rollNo: '21CS005', status: 'Blocked', reason: 'Guardian/student number conflict', timestamp: '09:42:15' },
  { id: 'p2', studentId: 's15', studentName: 'Vihaan Mehta', rollNo: '21CS015', status: 'Blocked', reason: 'Guardian/student number conflict', timestamp: '09:38:02' },
  { id: 'p3', studentId: 's3', studentName: 'Kabir Singh', rollNo: '21CS003', status: 'Suspicious', reason: 'Duplicate device detected', timestamp: '09:35:48' },
  { id: 'p4', studentId: 's7', studentName: 'Vivaan Gupta', rollNo: '21CS007', status: 'Suspicious', reason: 'Repeated QR attempt', timestamp: '09:31:22' },
  { id: 'p5', studentId: 's1', studentName: 'Aarav Sharma', rollNo: '21CS001', status: 'Verified', reason: 'Normal check-in', timestamp: '09:28:10' },
  { id: 'p6', studentId: 's4', studentName: 'Ananya Iyer', rollNo: '21CS004', status: 'Verified', reason: 'Normal check-in', timestamp: '09:27:45' },
];

export const FACULTY_INFO = {
  name: 'Dr. Rajesh Kumar',
  id: 'FAC-2018-042',
  department: 'Computer Science & Engineering',
};

export const sessionHistory: SessionHistoryRecord[] = [
  { id: 'h1', course: 'CS402 - Distributed Systems', date: '2026-08-22', time: '09:00 - 09:50', room: 'LH-204', totalStudents: 20, present: 18, absent: 2, methods: { qr: 12, pin: 4, ble: 2, manual: 0 } },
  { id: 'h2', course: 'CS402 - Distributed Systems', date: '2026-08-21', time: '09:00 - 09:50', room: 'LH-204', totalStudents: 20, present: 17, absent: 3, methods: { qr: 10, pin: 5, ble: 1, manual: 1 } },
  { id: 'h3', course: 'CS402 - Distributed Systems', date: '2026-08-20', time: '09:00 - 09:50', room: 'LH-204', totalStudents: 20, present: 19, absent: 1, methods: { qr: 14, pin: 3, ble: 2, manual: 0 } },
  { id: 'h4', course: 'CS402 - Distributed Systems', date: '2026-08-19', time: '09:00 - 09:50', room: 'LH-204', totalStudents: 20, present: 16, absent: 4, methods: { qr: 9, pin: 4, ble: 2, manual: 1 } },
  { id: 'h5', course: 'CS402 - Distributed Systems', date: '2026-08-18', time: '09:00 - 09:50', room: 'LH-204', totalStudents: 20, present: 20, absent: 0, methods: { qr: 15, pin: 3, ble: 2, manual: 0 } },
];

export const academicRecords: AcademicRecord[] = [
  {
    semester: 'Semester 7 (Current)',
    sgpa: 8.4,
    credits: 24,
    subjects: [
      { code: 'CS402', name: 'Distributed Systems', grade: 'A', credits: 4 },
      { code: 'CS403', name: 'Operating Systems', grade: 'A+', credits: 4 },
      { code: 'CS404', name: 'Computer Networks', grade: 'B+', credits: 3 },
      { code: 'CS405', name: 'Database Management Systems', grade: 'A', credits: 4 },
      { code: 'HS401', name: 'Professional Ethics', grade: 'A+', credits: 3 },
      { code: 'CS406', name: 'Cloud Computing Lab', grade: 'A', credits: 3 },
      { code: 'CS407', name: 'Minor Project', grade: 'A+', credits: 3 },
    ],
  },
  {
    semester: 'Semester 6',
    sgpa: 8.7,
    credits: 26,
    subjects: [
      { code: 'CS301', name: 'Compiler Design', grade: 'A', credits: 4 },
      { code: 'CS302', name: 'Theory of Computation', grade: 'A+', credits: 4 },
      { code: 'CS303', name: 'Software Engineering', grade: 'A', credits: 3 },
      { code: 'CS304', name: 'Computer Graphics', grade: 'B+', credits: 3 },
      { code: 'CS305', name: 'Data Mining', grade: 'A', credits: 4 },
      { code: 'HS301', name: 'Engineering Economics', grade: 'A+', credits: 3 },
      { code: 'CS306', name: 'DBMS Lab', grade: 'A+', credits: 3 },
      { code: 'CS307', name: 'Industrial Training', grade: 'A', credits: 2 },
    ],
  },
  {
    semester: 'Semester 5',
    sgpa: 8.2,
    credits: 25,
    subjects: [
      { code: 'CS201', name: 'Design and Analysis of Algorithms', grade: 'A', credits: 4 },
      { code: 'CS202', name: 'Database Management Systems', grade: 'A+', credits: 4 },
      { code: 'CS203', name: 'Java Programming', grade: 'A', credits: 3 },
      { code: 'CS204', name: 'Web Technologies', grade: 'A', credits: 3 },
      { code: 'CS205', name: 'Operating Systems', grade: 'B+', credits: 3 },
      { code: 'MA201', name: 'Discrete Mathematics', grade: 'A+', credits: 4 },
      { code: 'CS206', name: 'Algorithms Lab', grade: 'A+', credits: 3 },
      { code: 'HS201', name: 'Communication Skills', grade: 'A', credits: 1 },
    ],
  },
];

export const classNotes: NoteRecord[] = [
  { id: 'n1', subjectCode: 'CS402', subjectName: 'Distributed Systems', topic: 'Distributed Mutual Exclusion', date: '2026-08-22', content: 'Lamport\'s Algorithm: Uses logical timestamps to order requests. Ricart-Agrawala optimization reduces message complexity. Token-based approaches (Suzuki-Kasami) use a circulating token. Key tradeoff: message complexity vs. waiting time.' },
  { id: 'n2', subjectCode: 'CS402', subjectName: 'Distributed Systems', topic: 'Consistency Models', date: '2026-08-21', content: 'Strong consistency: linearizability, sequential consistency. Weak consistency: eventual consistency (Dynamo), causal consistency, read-your-writes. CAP theorem: in presence of partition, choose between C and A. PACELC extends CAP.' },
  { id: 'n3', subjectCode: 'CS402', subjectName: 'Distributed Systems', topic: 'Leader Election', date: '2026-08-20', content: 'Bully Algorithm: highest ID process becomes coordinator. Ring Algorithm: messages circulate around ring, O(n^2) messages. Chang-Roberts optimization. Comparison of message complexity and failure detection.' },
  { id: 'n4', subjectCode: 'CS403', subjectName: 'Operating Systems', topic: 'Process Scheduling', date: '2026-08-22', content: 'FCFS, SJF (preemptive/non-preemptive), Round Robin, Priority scheduling, Multilevel feedback queue. Context switching overhead. Starvation and aging. CPU utilization vs. throughput vs. turnaround time.' },
  { id: 'n5', subjectCode: 'CS403', subjectName: 'Operating Systems', topic: 'Memory Management', date: '2026-08-21', content: 'Paging: page table, TLB, multi-level paging. Segmentation: logical view vs. physical. Virtual memory: demand paging, page replacement (FIFO, LRU, Optimal). Thrashing and working set model.' },
  { id: 'n6', subjectCode: 'CS404', subjectName: 'Computer Networks', topic: 'TCP Congestion Control', date: '2026-08-22', content: 'Slow start, congestion avoidance, fast retransmit, fast recovery. cwnd and ssthresh. Tahoe vs. Reno vs. NewReno vs. Cubic. BBR: congestion-based vs. loss-based.' },
  { id: 'n7', subjectCode: 'CS404', subjectName: 'Computer Networks', topic: 'Routing Protocols', date: '2026-08-21', content: 'Distance vector (RIP): Bellman-Ford, count-to-infinity. Link state (OSPF): Dijkstra, LSA flooding. Path vector (BGP): policy routing. Comparison of convergence time and overhead.' },
  { id: 'n8', subjectCode: 'CS405', subjectName: 'Database Management Systems', topic: 'Transaction Concurrency', date: '2026-08-22', content: 'ACID properties. Serializability: conflict, view. 2PL: strict, rigorous. Timestamp ordering. MVCC: snapshot isolation. Deadlock detection and prevention.' },
  { id: 'n9', subjectCode: 'CS405', subjectName: 'Database Management Systems', topic: 'Normalization', date: '2026-08-21', content: '1NF, 2NF, 3NF, BCNF, 4NF. Functional dependencies. Decomposition: lossless join, dependency preservation. Denormalization tradeoffs for performance.' },
];
