export interface User {
  id: number;
  name: string;
  email: string;
  university: string;
  degree?: string;
  branch: string;
  semester: string;
  fontSize?: 'small' | 'medium' | 'large';
  language?: string;
  dailyGoalMinutes: number;
  theme: 'dark' | 'light';
  aiEnabled: boolean;
  minAttendancePct: number;
  gradingScaleJson: string;
  dashboardWidgetsJson: string;
}

export interface Note {
  id?: number;
  title: string;
  subject: string;
  semester: string;
  unit: string;
  content: string;
  tags: string;
  bookmarked: boolean;
  aiGenerated: boolean;
  highlightsJson: string;
  attachmentsJson: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TaskItem {
  id?: number;
  title: string;
  description: string;
  dueDate: string | null;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  category: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  recurring: 'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
  labels: string;
  completedAt?: string | null;
}

export interface AcademicEvent {
  id?: number;
  title: string;
  eventType: 'EXAM' | 'ASSIGNMENT' | 'CLASS' | 'HACKATHON' | 'HOLIDAY';
  subject: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  location: string;
  notes: string;
}

export interface MindMap {
  id?: number;
  title: string;
  subject: string;
  nodesJson: string;
  edgesJson: string;
  updatedAt?: string;
}

export interface StudyPlan {
  id?: number;
  title: string;
  subject: string;
  examDate: string;
  dailyHours: number;
  topicsJson: string;
  scheduleJson: string;
  updatedAt?: string;
}

export interface SubjectRecord {
  id?: number;
  code: string;
  name: string;
  semester: string;
  credits: number;
  attendedClasses: number;
  totalClasses: number;
  internalMarks: number;
  maxInternalMarks: number;
  examMarks: number;
  maxExamMarks: number;
  timetableSlot: string;
}

export interface CodeFile {
  name: string;
  content: string;
}

export interface CodeProject {
  id?: number;
  title: string;
  language: 'python' | 'java' | 'c' | 'cpp' | 'web';
  filesJson: string;
  stdin: string;
  lastOutput: string;
  updatedAt?: string;
}

export interface FlashcardDeck {
  id?: number;
  title: string;
  subject: string;
  cardsJson: string;
}

export interface Quiz {
  id?: number;
  title: string;
  subject: string;
  questionsJson: string;
  bestScore: number;
  attempts: number;
}

export interface ProjectWorkspace {
  id?: number;
  title: string;
  description: string;
  projectType: string;
  repoUrl: string;
  milestonesJson: string;
  tasksJson: string;
  notes: string;
  filesJson: string;
  membersJson: string;
}

export interface ResourceItem {
  id?: number;
  userId?: number | null;
  title: string;
  category: string;
  university: string;
  branch: string;
  semester: string;
  subject: string;
  unit: string;
  url: string;
  description: string;
  bookmarked: boolean;
  official: boolean;
}

export interface FocusSession {
  id?: number;
  subject: string;
  durationMinutes: number;
  sessionType: string;
  completedAt?: string;
}

export type NavSection =
  | 'dashboard'
  | 'notes'
  | 'tasks'
  | 'calendar'
  | 'code'
  | 'mindmaps'
  | 'study-planner'
  | 'academics'
  | 'tools'
  | 'resources'
  | 'focus'
  | 'projects'
  | 'settings';
