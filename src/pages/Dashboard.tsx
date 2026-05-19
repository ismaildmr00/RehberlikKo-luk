import { useApp } from '../context/AppContext';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Users, Calendar, BookOpen, Bell, Trophy, TrendingUp, CheckSquare } from 'lucide-react';

export default function Dashboard() {
  const { currentUser } = useApp();

  if (currentUser?.role === 'teacher') return <TeacherDashboard />;
  return <StudentDashboard />;
}

function TeacherDashboard() {
  const { getStudents, exams, assignments, meetings, alarms, theme, setActiveTab } = useApp();
  const isDark = theme === 'dark';
  const students = getStudents();
  const pendingAssignments = assignments.filter(a => a.completedBy.length < a.studentIds.length).length;
  const upcomingMeetings = meetings.filter(m => m.status === 'planned').length;
  const activeAlarms = alarms.filter(a => a.active).length;

  // Chart data - all students net averages over time
  const chartData = [
    { date: '04-10', net: 75 }, { date: '04-11', net: 82 }, { date: '04-12', net: 79 },
    { date: '04-15', net: 88 }, { date: '04-18', net: 72 }, { date: '04-20', net: 80 },
    { date: '04-22', net: 85 }, { date: '05-05', net: 88 }, { date: '05-10', net: 84 },
  ];

  const recentExams = [...exams].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  const getStudentName = (id: string) => {
    const s = getStudents().find(s => s.id === id);
    return s?.name || id;
  };

  return (
    <div className={`p-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Ana Sayfa</h1>
        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{new Date().toLocaleDateString('tr-TR', { year:'numeric', month:'long', day:'numeric' })} · Öğretmen Paneli</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Öğrencilerim', value: students.length, icon: <Users size={20}/>, color: 'text-purple-400', bg: 'bg-purple-500/10', tab: 'students' },
          { label: 'Planlandı Görüşme', value: upcomingMeetings, icon: <Calendar size={20}/>, color: 'text-blue-400', bg: 'bg-blue-500/10', tab: 'meetings' },
          { label: 'Bekleyen Ödev', value: pendingAssignments, icon: <BookOpen size={20}/>, color: 'text-orange-400', bg: 'bg-orange-500/10', tab: 'assignments' },
          { label: 'Aktif Alarm', value: activeAlarms, icon: <Bell size={20}/>, color: 'text-green-400', bg: 'bg-green-500/10', tab: 'alarms' },
        ].map((stat, i) => (
          <button key={i} onClick={() => setActiveTab(stat.tab)}
            className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-4 text-left hover:border-purple-500 transition-colors`}>
            <div className={`${stat.bg} w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${stat.color}`}>
              {stat.icon}
            </div>
            <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{stat.value}</div>
            <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} mt-1`}>{stat.label}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Chart */}
        <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-5`}>
          <h3 className="font-semibold mb-4 flex items-center gap-2"><TrendingUp size={16} className="text-purple-400"/>Genel Net Gelişim</h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
              <XAxis dataKey="date" tick={{ fill: isDark ? '#9ca3af' : '#6b7280', fontSize: 10 }} />
              <YAxis tick={{ fill: isDark ? '#9ca3af' : '#6b7280', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: isDark ? '#1f2937' : '#fff', border: 'none', borderRadius: 8 }} />
              <Line type="monotone" dataKey="net" stroke="#a855f7" strokeWidth={2} dot={{ fill: '#a855f7', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Student Overview */}
        <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-5`}>
          <h3 className="font-semibold mb-4 flex items-center gap-2"><Users size={16} className="text-blue-400"/>Öğrenci Özeti</h3>
          <div className="space-y-3">
            {students.map(s => {
              const studentExams = exams.filter(e => e.studentId === s.id);
              const avgNet = studentExams.length ? (studentExams.reduce((sum, e) => sum + e.net, 0) / studentExams.length).toFixed(1) : '0.0';
              const studentAssignments = assignments.filter(a => a.studentIds.includes(s.id));
              const completed = assignments.filter(a => a.studentIds.includes(s.id) && a.completedBy.includes(s.id)).length;
              const pct = studentAssignments.length ? Math.round((completed / studentAssignments.length) * 100) : 0;
              return (
                <div key={s.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    {s.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{s.name}</span>
                      <span className="text-xs text-purple-400 font-semibold">Net: {avgNet}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className={`flex-1 h-1.5 rounded-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'} mr-2`}>
                        <div className="h-1.5 rounded-full bg-purple-500" style={{ width: `${pct}%` }}></div>
                      </div>
                      <span className="text-xs text-gray-500">{completed}/{studentAssignments.length} ödev ({pct}%)</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Exams */}
      <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-5`}>
        <h3 className="font-semibold mb-4">Son Sınavlar</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className={`${isDark ? 'text-gray-400 border-gray-800' : 'text-gray-500 border-gray-200'} border-b text-left`}>
                <th className="pb-2 font-medium">Öğrenci</th>
                <th className="pb-2 font-medium">Sınav</th>
                <th className="pb-2 font-medium">Tarih</th>
                <th className="pb-2 font-medium">Tür</th>
                <th className="pb-2 font-medium text-green-400">D</th>
                <th className="pb-2 font-medium text-red-400">Y</th>
                <th className="pb-2 font-medium">B</th>
                <th className="pb-2 font-medium text-purple-400">Net</th>
              </tr>
            </thead>
            <tbody>
              {recentExams.map(e => (
                <tr key={e.id} className={`border-b ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>
                  <td className="py-2">{getStudentName(e.studentId)}</td>
                  <td className="py-2">{e.examName}</td>
                  <td className={`py-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{e.date}</td>
                  <td className="py-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${e.type === 'TYT' ? 'bg-blue-600 text-white' : 'bg-orange-500 text-white'}`}>
                      {e.type}
                    </span>
                  </td>
                  <td className="py-2 text-green-400">{e.correct}</td>
                  <td className="py-2 text-red-400">{e.wrong}</td>
                  <td className={`py-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{e.empty}</td>
                  <td className="py-2 text-purple-400 font-semibold">{e.net.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StudentDashboard() {
  const { currentUser, exams, assignments, programTasks, theme, setActiveTab, users } = useApp();
  const isDark = theme === 'dark';
  const sid = currentUser!.id;

  const myExams = exams.filter(e => e.studentId === sid);
  const tytExams = myExams.filter(e => e.type === 'TYT');
  const aytExams = myExams.filter(e => e.type === 'AYT');
  const tytAvg = tytExams.length ? (tytExams.reduce((s, e) => s + e.net, 0) / tytExams.length).toFixed(1) : '0.0';
  const aytAvg = aytExams.length ? (aytExams.reduce((s, e) => s + e.net, 0) / aytExams.length).toFixed(1) : '0.0';

  const myAssignments = assignments.filter(a => a.studentIds.includes(sid));
  const pendingAssignments = myAssignments.filter(a => !a.completedBy.includes(sid));

  // Today's tasks from program
  const today = new Date();
  const dayOfWeek = (today.getDay() + 6) % 7;
  const todayTasks = programTasks.filter(t => t.studentIds.includes(sid) && t.dayOfWeek === dayOfWeek);

  // Ranking: sort students by avg net
  const students = users.filter(u => u.role === 'student');
  const ranked = students.map(s => {
    const se = exams.filter(e => e.studentId === s.id);
    const avg = se.length ? se.reduce((sum, e) => sum + e.net, 0) / se.length : 0;
    return { ...s, avg };
  }).sort((a, b) => b.avg - a.avg);
  const myRank = ranked.findIndex(s => s.id === sid) + 1;

  // Chart
  const chartData = [...myExams].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(e => ({
    date: e.date.slice(5),
    net: e.net,
    type: e.type,
  }));

  return (
    <div className={`p-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Hoş Geldiniz, {currentUser!.name}! 👋</h1>
          <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'} mt-1`}>
            🎯 Hedef: <span className="text-purple-400 font-medium">{(currentUser as any).goal || 'Hedefinizi belirleyin'}</span>
          </p>
        </div>
        <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl px-5 py-3 text-center`}>
          <div className="flex items-center gap-2">
            <Trophy size={20} className="text-yellow-400"/>
            <div>
              <div className="text-2xl font-bold text-yellow-400">#{myRank}</div>
              <div className="text-xs text-gray-400">Sıralama</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'TYT Ort.', value: tytAvg, icon: '📘', color: 'text-blue-400' },
          { label: 'AYT Ort.', value: aytAvg, icon: '📙', color: 'text-orange-400' },
          { label: 'Toplam Sınav', value: myExams.length, icon: '📝', color: 'text-green-400' },
          { label: 'Bekleyen Ödev', value: pendingAssignments.length, icon: '📋', color: 'text-red-400' },
        ].map((s, i) => (
          <div key={i} className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-4`}>
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
            <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} mt-1`}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Today's Tasks */}
        <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-5`}>
          <h3 className="font-semibold mb-4 flex items-center gap-2"><CheckSquare size={16} className="text-green-400"/>Bugün Ne Yapmalıyım?</h3>
          {todayTasks.length === 0 && pendingAssignments.length === 0 ? (
            <div className="text-center text-gray-500 py-6">
              <div className="text-3xl mb-2">🎉</div>
              <p className="text-sm">Bugün için görev yok!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {todayTasks.map(task => (
                <div key={task.id} className={`flex items-center gap-3 p-3 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                  <div className={`w-3 h-3 rounded-full ${task.completedBy.includes(sid) ? 'bg-green-500' : 'bg-purple-500'}`}></div>
                  <span className={`text-sm ${task.completedBy.includes(sid) ? 'line-through text-gray-500' : isDark ? 'text-white' : 'text-gray-800'}`}>
                    {task.text}
                  </span>
                </div>
              ))}
              {pendingAssignments.slice(0, 3).map(a => (
                <div key={a.id} className={`flex items-center gap-3 p-3 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                  <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                  <span className={`text-sm ${isDark ? 'text-white' : 'text-gray-800'}`}>{a.title}</span>
                  <span className="ml-auto text-xs text-orange-400">Ödev</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ranking */}
        <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-5`}>
          <h3 className="font-semibold mb-4 flex items-center gap-2"><Trophy size={16} className="text-yellow-400"/>Sınıf Sıralaması</h3>
          <div className="space-y-2">
            {ranked.map((s, i) => (
              <div key={s.id} className={`flex items-center gap-3 p-2 rounded-lg ${s.id === sid ? 'bg-purple-600/20 border border-purple-500/30' : ''}`}>
                <span className={`text-sm font-bold w-6 ${i === 0 ? 'text-yellow-400' : i === 1 ? 'text-gray-300' : i === 2 ? 'text-amber-600' : isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  #{i + 1}
                </span>
                <div className="w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold">
                  {s.name.charAt(0)}
                </div>
                <span className={`text-sm flex-1 ${s.id === sid ? 'font-semibold text-purple-300' : isDark ? 'text-gray-300' : 'text-gray-600'}`}>{s.name}</span>
                <span className={`text-xs font-semibold ${s.id === sid ? 'text-purple-400' : 'text-gray-400'}`}>{s.avg.toFixed(1)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-5`}>
          <h3 className="font-semibold mb-4 flex items-center gap-2"><TrendingUp size={16} className="text-purple-400"/>Net Gelişimim</h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
              <XAxis dataKey="date" tick={{ fill: isDark ? '#9ca3af' : '#6b7280', fontSize: 10 }} />
              <YAxis tick={{ fill: isDark ? '#9ca3af' : '#6b7280', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: isDark ? '#1f2937' : '#fff', border: 'none', borderRadius: 8 }} />
              <Line type="monotone" dataKey="net" stroke="#a855f7" strokeWidth={2} dot={{ fill: '#a855f7', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
