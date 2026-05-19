export type UserRole = 'teacher' | 'student';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  goal?: string;
}

export interface Student extends User {
  role: 'student';
  goal: string;
  teacherId: string;
}

export interface Teacher extends User {
  role: 'teacher';
}

export interface Topic {
  id: string;
  name: string;
  subject: string;
  examType: 'TYT' | 'AYT';
  order: number;
  completedBy: string[]; // student ids
}

export interface Assignment {
  id: string;
  title: string;
  description?: string;
  studentIds: string[];
  dueDate?: string;
  createdAt: string;
  completedBy: string[]; // student ids
  photoSubmissions?: { studentId: string; photoUrl: string; submittedAt: string }[];
  missingCount?: { studentId: string; count: number }[];
  fromProgram?: boolean;
  dayOfWeek?: number;
  examAssignment?: boolean;
  examType?: 'TYT' | 'AYT';
}

export interface ExamResult {
  id: string;
  studentId: string;
  examName: string;
  date: string;
  type: 'TYT' | 'AYT';
  correct: number;
  wrong: number;
  empty: number;
  net: number;
  assignedByTeacher?: boolean;
}

export interface StudySession {
  id: string;
  studentId: string;
  subject: string;
  topic?: string;
  examType: 'TYT' | 'AYT' | 'Branş';
  branchSubject?: string;
  duration: number; // seconds
  date: string;
}

export interface Meeting {
  id: string;
  studentId: string;
  title: string;
  date: string;
  time: string;
  duration: number; // minutes
  status: 'planned' | 'completed' | 'cancelled';
  type: 'online' | 'face-to-face';
  link?: string;
  notes?: string;
  rating?: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
  read: boolean;
}

export interface Alarm {
  id: string;
  userId: string;
  title: string;
  datetime: string;
  type: string;
  active: boolean;
}

export interface Resource {
  id: string;
  uploadedBy: string;
  title: string;
  description?: string;
  fileType: string;
  fileUrl: string;
  uploadedAt: string;
  sharedWith: string[]; // student ids or 'all'
}

export interface ProgramTask {
  id: string;
  text: string;
  studentIds: string[];
  dayOfWeek: number; // 0=Mon, 6=Sun
  weekDate: string; // ISO date of Monday of that week
  completed: boolean;
  completedBy: string[];
  isExam?: boolean;
  examType?: 'TYT' | 'AYT';
}

export interface Book {
  id: string;
  studentId: string;
  title: string;
  author: string;
  totalPages: number;
  currentPage: number;
  startDate: string;
  finishDate?: string;
}
