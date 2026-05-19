import { AppProvider, useApp } from './context/AppContext';
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Assignments from './pages/Assignments';
import Topics from './pages/Topics';
import Exams from './pages/Exams';
import Program from './pages/Program';
import StudyTracker from './pages/StudyTracker';
import Meetings from './pages/Meetings';
import Messages from './pages/Messages';
import Alarms from './pages/Alarms';
import Resources from './pages/Resources';
import Settings from './pages/Settings';

function AppContent() {
  const { currentUser, activeTab } = useApp();

  if (!currentUser) return <Login />;

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'students': return currentUser.role === 'teacher' ? <Students /> : <Dashboard />;
      case 'assignments': return <Assignments />;
      case 'topics': return <Topics />;
      case 'exams': return <Exams />;
      case 'program': return <Program />;
      case 'study': return <StudyTracker />;
      case 'meetings': return currentUser.role === 'teacher' ? <Meetings /> : <Dashboard />;
      case 'messages': return <Messages />;
      case 'alarms': return <Alarms />;
      case 'resources': return <Resources />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <Layout>
      {renderPage()}
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
