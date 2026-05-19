import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, User } from 'lucide-react';

export default function Students() {
  const { getStudents, exams, assignments, setUsers, users, theme } = useApp();
  const isDark = theme === 'dark';
  const students = getStudents();

  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: '', email: '', goal: '' });

  const selectedStudent = students.find(s => s.id === selectedStudentId);

  const getStudentStats = (sid: string) => {
    const se = exams.filter(e => e.studentId === sid);
    const sa = assignments.filter(a => a.studentIds.includes(sid));
    const completed = assignments.filter(a => a.studentIds.includes(sid) && a.completedBy.includes(sid)).length;
    const avgNet = se.length ? (se.reduce((sum, e) => sum + e.net, 0) / se.length).toFixed(1) : '0.0';
    return { exams: se.length, assignments: sa.length, completed, avgNet };
  };

  const addStudent = () => {
    if (!newStudent.name || !newStudent.email) return;
    const s = {
      id: `student_${Date.now()}`,
      name: newStudent.name,
      email: newStudent.email,
      role: 'student' as const,
      goal: newStudent.goal,
      teacherId: 'teacher1',
    };
    setUsers([...users, s]);
    setNewStudent({ name: '', email: '', goal: '' });
    setShowAddModal(false);
  };

  return (
    <div className={`p-6 ${isDark ? 'text-white' : 'text-gray-900'} flex gap-6`}>
      {/* Student List */}
      <div className="w-80 flex-shrink-0">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">Öğrencilerim</h1>
          <button onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-lg text-sm font-medium">
            <Plus size={14} /> Ekle
          </button>
        </div>
        <div className="space-y-3">
          {students.map(s => {
            const stats = getStudentStats(s.id);
            const isSelected = selectedStudentId === s.id;
            return (
              <button key={s.id} onClick={() => setSelectedStudentId(s.id)}
                className={`w-full text-left rounded-xl p-4 border transition-all
                  ${isSelected ? 'border-purple-500 bg-purple-600/10' : isDark ? 'bg-gray-900 border-gray-800 hover:border-gray-700' : 'bg-white border-gray-200 hover:border-gray-300'}`}>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {s.name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{s.name}</div>
                    <div className="text-xs text-gray-500 truncate">{s.email}</div>
                    {(s as any).goal && (
                      <div className="text-xs text-purple-400 mt-0.5 truncate">🎯 {(s as any).goal}</div>
                    )}
                  </div>
                </div>
                <div className={`grid grid-cols-3 gap-2 mt-3 pt-3 border-t ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>
                  <div className="text-center">
                    <div className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{stats.completed}/{stats.assignments}</div>
                    <div className="text-xs text-gray-500">Ödev</div>
                  </div>
                  <div className="text-center">
                    <div className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{stats.exams}</div>
                    <div className="text-xs text-gray-500">Sınav</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-semibold text-purple-400">{stats.avgNet}</div>
                    <div className="text-xs text-gray-500">Net Ort.</div>
                  </div>
                </div>
                <div className={`text-xs mt-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Ödev tamamlama: {stats.assignments ? Math.round((stats.completed / stats.assignments) * 100) : 0}%
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Student Detail */}
      <div className="flex-1">
        {selectedStudent ? (
          <div>
            <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-6 mb-4`}>
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                  {selectedStudent.name.charAt(0)}
                </div>
                <div>
                  <h2 className="text-xl font-bold">{selectedStudent.name}</h2>
                  <p className="text-gray-500 text-sm">{selectedStudent.email}</p>
                  {(selectedStudent as any).goal && (
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-sm">🎯</span>
                      <span className="text-purple-400 text-sm">{(selectedStudent as any).goal}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Stats */}
              {(() => {
                const stats = getStudentStats(selectedStudent.id);
                const studentExams = exams.filter(e => e.studentId === selectedStudent.id);
                const tytExams = studentExams.filter(e => e.type === 'TYT');
                const aytExams = studentExams.filter(e => e.type === 'AYT');
                const tytAvg = tytExams.length ? (tytExams.reduce((s, e) => s + e.net, 0) / tytExams.length).toFixed(1) : '0.0';
                const aytAvg = aytExams.length ? (aytExams.reduce((s, e) => s + e.net, 0) / aytExams.length).toFixed(1) : '0.0';
                return (
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      { label: 'Ödev Tamamlama', value: `${stats.completed}/${stats.assignments}`, color: 'text-blue-400' },
                      { label: 'Toplam Sınav', value: stats.exams, color: 'text-green-400' },
                      { label: 'TYT Ort.', value: tytAvg, color: 'text-orange-400' },
                      { label: 'AYT Ort.', value: aytAvg, color: 'text-purple-400' },
                    ].map((s, i) => (
                      <div key={i} className={`${isDark ? 'bg-gray-800' : 'bg-gray-50'} rounded-lg p-3 text-center`}>
                        <div className={`text-lg font-bold ${s.color}`}>{s.value}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            {/* Recent Exams */}
            <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-5`}>
              <h3 className="font-semibold mb-4">Son Sınavlar</h3>
              <div className="space-y-2">
                {exams.filter(e => e.studentId === selectedStudent.id)
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .slice(0, 5)
                  .map(e => (
                    <div key={e.id} className={`flex items-center gap-4 px-4 py-2.5 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${e.type === 'TYT' ? 'bg-blue-600 text-white' : 'bg-orange-500 text-white'}`}>{e.type}</span>
                      <span className="text-sm flex-1">{e.examName}</span>
                      <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{e.date}</span>
                      <span className="text-purple-400 font-semibold text-sm">{e.net.toFixed(2)}</span>
                    </div>
                  ))}
                {exams.filter(e => e.studentId === selectedStudent.id).length === 0 && (
                  <div className="text-center py-4 text-gray-500 text-sm">Henüz sınav kaydı yok.</div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className={`flex-1 flex items-center justify-center h-64 ${isDark ? 'text-gray-500' : 'text-gray-400'} ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl`}>
            <div className="text-center">
              <User size={48} className="mx-auto mb-3 opacity-30" />
              <p>Detayları görmek için bir öğrenci seçin.</p>
            </div>
          </div>
        )}
      </div>

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className={`${isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} border rounded-2xl p-6 w-full max-w-md`}>
            <h3 className="font-bold text-lg mb-4">Öğrenci Ekle</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Ad Soyad</label>
                <input value={newStudent.name} onChange={e => setNewStudent({ ...newStudent, name: e.target.value })}
                  placeholder="Öğrenci adı"
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">E-posta</label>
                <input value={newStudent.email} onChange={e => setNewStudent({ ...newStudent, email: e.target.value })}
                  placeholder="email@example.com"
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Hedef</label>
                <input value={newStudent.goal} onChange={e => setNewStudent({ ...newStudent, goal: e.target.value })}
                  placeholder="Öğrencinin hedefi..."
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowAddModal(false)} className={`flex-1 py-2 rounded-lg text-sm ${isDark ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}>İptal</button>
                <button onClick={addStudent} className="flex-1 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium">Ekle</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
