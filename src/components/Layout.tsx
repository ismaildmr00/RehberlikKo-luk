import { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Home, Users, BookOpen, List, BarChart2, Calendar, Clock,
  MessageSquare, Bell, BookMarked, Settings, LogOut, ChevronLeft, ChevronRight, GraduationCap, FileText
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  teacherOnly?: boolean;
  studentOnly?: boolean;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Ana Sayfa', icon: <Home size={18} /> },
  { id: 'students', label: 'Öğrencilerim', icon: <Users size={18} />, teacherOnly: true },
  { id: 'assignments', label: 'Ödevler', icon: <BookOpen size={18} /> },
  { id: 'topics', label: 'Konu Listesi', icon: <List size={18} /> },
  { id: 'exams', label: 'Sınavlar', icon: <BarChart2 size={18} /> },
  { id: 'program', label: 'Program', icon: <Calendar size={18} /> },
  { id: 'study', label: 'Çalışma Takibi', icon: <Clock size={18} /> },
  { id: 'meetings', label: 'Görüşmeler', icon: <FileText size={18} />, teacherOnly: true },
  { id: 'messages', label: 'Mesajlar', icon: <MessageSquare size={18} /> },
  { id: 'alarms', label: 'Alarmlar', icon: <Bell size={18} /> },
  { id: 'resources', label: 'Kaynaklar', icon: <BookMarked size={18} /> },
  { id: 'settings', label: 'Ayarlar', icon: <Settings size={18} /> },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { currentUser, setCurrentUser, activeTab, setActiveTab, theme, messages } = useApp();
  const [collapsed, setCollapsed] = useState(false);

  const unreadMessages = messages.filter(m => m.receiverId === currentUser?.id && !m.read).length;

  const filteredNav = navItems.filter(item => {
    if (item.teacherOnly && currentUser?.role !== 'teacher') return false;
    if (item.studentOnly && currentUser?.role !== 'student') return false;
    return true;
  });

  const isDark = theme === 'dark';

  return (
    <div className={`flex h-screen ${isDark ? 'bg-gray-950 text-white' : 'bg-gray-50 text-gray-900'}`}>
      {/* Sidebar */}
      <div className={`${collapsed ? 'w-16' : 'w-56'} flex-shrink-0 ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border-r flex flex-col transition-all duration-200`}>
        {/* Logo */}
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} p-4 border-b ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <GraduationCap size={16} className="text-white" />
              </div>
              <div>
                <div className="text-sm font-bold text-white leading-tight">Archis Academy</div>
                <div className="text-xs text-gray-500">{currentUser?.role === 'teacher' ? 'Öğretmen Paneli' : 'Öğrenci Paneli'}</div>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
              <GraduationCap size={16} className="text-white" />
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`${isDark ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'} transition-colors ${collapsed ? 'hidden' : ''}`}
          >
            <ChevronLeft size={16} />
          </button>
        </div>
        {collapsed && (
          <button onClick={() => setCollapsed(false)} className="flex justify-center py-2 text-gray-500 hover:text-gray-300">
            <ChevronRight size={16} />
          </button>
        )}

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-2">
          {filteredNav.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors relative
                ${activeTab === item.id
                  ? 'bg-purple-600 text-white'
                  : isDark ? 'text-gray-400 hover:text-white hover:bg-gray-800' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }
                ${collapsed ? 'justify-center' : ''}
              `}
            >
              <span className="flex-shrink-0">{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
              {item.id === 'messages' && unreadMessages > 0 && !collapsed && (
                <span className="ml-auto bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {unreadMessages}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* User */}
        <div className={`p-3 border-t ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
          {!collapsed && (
            <div className={`flex items-center gap-2 mb-2 px-1`}>
              <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                {currentUser?.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <div className={`text-xs font-medium truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>{currentUser?.name}</div>
                <div className="text-xs text-gray-500 truncate">{currentUser?.email}</div>
              </div>
            </div>
          )}
          <button
            onClick={() => { setCurrentUser(null); setActiveTab('dashboard'); }}
            className={`w-full flex items-center gap-2 px-2 py-2 rounded-lg text-xs ${isDark ? 'text-gray-500 hover:text-red-400 hover:bg-gray-800' : 'text-gray-500 hover:text-red-500 hover:bg-gray-100'} transition-colors ${collapsed ? 'justify-center' : ''}`}
          >
            <LogOut size={14} />
            {!collapsed && 'Çıkış Yap'}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className={`flex items-center justify-between px-6 py-3 border-b ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
          <h2 className={`font-semibold text-base ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {filteredNav.find(n => n.id === activeTab)?.label || 'Ana Sayfa'}
          </h2>
          <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Hoş Geldiniz, <span className="font-semibold text-purple-400">{currentUser?.name}</span>
          </span>
        </div>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
