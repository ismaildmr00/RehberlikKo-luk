import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Topic, Assignment, ExamResult, StudySession, Meeting, Message, Alarm, Resource, ProgramTask } from '../types';
import { USERS, TYT_TOPICS, AYT_TOPICS, INITIAL_EXAMS, INITIAL_MEETINGS, INITIAL_MESSAGES, INITIAL_ALARMS, INITIAL_ASSIGNMENTS, INITIAL_PROGRAM_TASKS } from '../data/initialData';

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  users: User[];
  setUsers: (users: User[]) => void;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  topics: Topic[];
  setTopics: (topics: Topic[]) => void;
  assignments: Assignment[];
  setAssignments: (assignments: Assignment[]) => void;
  exams: ExamResult[];
  setExams: (exams: ExamResult[]) => void;
  studySessions: StudySession[];
  setStudySessions: (sessions: StudySession[]) => void;
  meetings: Meeting[];
  setMeetings: (meetings: Meeting[]) => void;
  messages: Message[];
  setMessages: (messages: Message[]) => void;
  alarms: Alarm[];
  setAlarms: (alarms: Alarm[]) => void;
  resources: Resource[];
  setResources: (resources: Resource[]) => void;
  programTasks: ProgramTask[];
  setProgramTasks: (tasks: ProgramTask[]) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  getStudents: () => User[];
  getStudentById: (id: string) => User | undefined;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(USERS);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [topics, setTopics] = useState<Topic[]>([...TYT_TOPICS, ...AYT_TOPICS]);
  const [assignments, setAssignments] = useState<Assignment[]>(INITIAL_ASSIGNMENTS);
  const [exams, setExams] = useState<ExamResult[]>(INITIAL_EXAMS);
  const [studySessions, setStudySessions] = useState<StudySession[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>(INITIAL_MEETINGS);
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [alarms, setAlarms] = useState<Alarm[]>(INITIAL_ALARMS);
  const [resources, setResources] = useState<Resource[]>([]);
  const [programTasks, setProgramTasks] = useState<ProgramTask[]>(INITIAL_PROGRAM_TASKS);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const getStudents = () => users.filter(u => u.role === 'student');
  const getStudentById = (id: string) => users.find(u => u.id === id);

  return (
    <AppContext.Provider value={{
      currentUser, setCurrentUser,
      users, setUsers,
      theme, setTheme,
      topics, setTopics,
      assignments, setAssignments,
      exams, setExams,
      studySessions, setStudySessions,
      meetings, setMeetings,
      messages, setMessages,
      alarms, setAlarms,
      resources, setResources,
      programTasks, setProgramTasks,
      activeTab, setActiveTab,
      getStudents, getStudentById,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
