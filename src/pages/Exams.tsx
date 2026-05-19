import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Plus, Trash2, BookOpen } from 'lucide-react';

export default function Exams() {
  const { currentUser, exams, setExams, getStudents, theme, assignments, setAssignments } = useApp();
  const isDark = theme === 'dark';
  const isTeacher = currentUser?.role === 'teacher';
  const students = getStudents();

  const [filter, setFilter] = useState<'Tümü' | 'TYT' | 'AYT'>('Tümü');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAssignExamModal, setShowAssignExamModal] = useState(false);
  const [newExam, setNewExam] = useState({
    studentId: '',
    examName: '',
    date: new Date().toISOString().slice(0, 10),
    type: 'TYT' as 'TYT' | 'AYT',
    correct: 0,
    wrong: 0,
    empty: 0,
  });
  const [assignExam, setAssignExam] = useState({
    studentIds: [] as string[],
    examName: '',
    date: '',
    type: 'TYT' as 'TYT' | 'AYT',
  });

  const sid = currentUser?.role === 'student' ? currentUser.id : selectedStudentId;

  let displayExams = isTeacher
    ? exams.filter(e => sid ? e.studentId === sid : true)
    : exams.filter(e => e.studentId === currentUser!.id);

  if (filter !== 'Tümü') displayExams = displayExams.filter(e => e.type === filter);
  displayExams = [...displayExams].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Chart data
  const tytExams = (isTeacher && sid ? exams.filter(e => e.studentId === sid) : exams.filter(e => e.studentId === currentUser!.id))
    .filter(e => e.type === 'TYT')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const aytExams = (isTeacher && sid ? exams.filter(e => e.studentId === sid) : exams.filter(e => e.studentId === currentUser!.id))
    .filter(e => e.type === 'AYT')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const tytChartData = tytExams.map(e => ({ date: e.date.slice(5), net: e.net }));
  const aytChartData = aytExams.map(e => ({ date: e.date.slice(5), net: e.net }));

  const tytAvg = tytExams.length ? (tytExams.reduce((s, e) => s + e.net, 0) / tytExams.length).toFixed(2) : '0.00';
  const aytAvg = aytExams.length ? (aytExams.reduce((s, e) => s + e.net, 0) / aytExams.length).toFixed(2) : '0.00';
  const allNets = displayExams.map(e => e.net);
  const highestNet = allNets.length ? Math.max(...allNets).toFixed(2) : '0.00';
  const totalExams = displayExams.length;

  const addExam = () => {
    if (!newExam.examName || (!isTeacher && !newExam.studentId && currentUser?.role === 'teacher')) return;
    const sid2 = isTeacher ? newExam.studentId : currentUser!.id;
    if (!sid2) return;
    const net = newExam.correct - newExam.wrong / 4;
    const exam = {
      id: `ex_${Date.now()}`,
      studentId: sid2,
      examName: newExam.examName,
      date: newExam.date,
      type: newExam.type,
      correct: newExam.correct,
      wrong: newExam.wrong,
      empty: newExam.empty,
      net: Math.max(0, net),
    };
    setExams([...exams, exam]);
    setShowAddModal(false);
    setNewExam({ studentId: '', examName: '', date: new Date().toISOString().slice(0, 10), type: 'TYT', correct: 0, wrong: 0, empty: 0 });
  };

  const assignExamToStudents = () => {
    if (!assignExam.examName || !assignExam.date || assignExam.studentIds.length === 0) return;
    const newAssignment = {
      id: `a_${Date.now()}`,
      title: `${assignExam.type} Denemesi: ${assignExam.examName}`,
      studentIds: assignExam.studentIds,
      createdAt: new Date().toISOString().slice(0, 10),
      completedBy: [],
      examAssignment: true,
      examType: assignExam.type,
      dueDate: assignExam.date,
    };
    setAssignments([...assignments, newAssignment]);
    setShowAssignExamModal(false);
    setAssignExam({ studentIds: [], examName: '', date: '', type: 'TYT' });
  };

  const deleteExam = (id: string) => setExams(exams.filter(e => e.id !== id));

  const getStudentName = (id: string) => students.find(s => s.id === id)?.name || id;

  return (
    <div className={`p-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Sınavlar</h1>
        <div className="flex items-center gap-3">
          {isTeacher && (
            <select value={selectedStudentId} onChange={e => setSelectedStudentId(e.target.value)}
              className={`${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`}>
              <option value="">Tüm Öğrenciler</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          )}
          {isTeacher && (
            <button onClick={() => setShowAssignExamModal(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
              <BookOpen size={16} /> Deneme Ata
            </button>
          )}
          <button onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
            <Plus size={16} /> Sınav Ekle
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Toplam Sınav', value: totalExams, icon: '📚', color: 'text-blue-400' },
          { label: 'TYT Ort.', value: tytAvg, icon: '🎯', color: 'text-green-400' },
          { label: 'AYT Ort.', value: aytAvg, icon: '🎯', color: 'text-orange-400' },
          { label: 'En Yüksek Net', value: highestNet, icon: '🏆', color: 'text-yellow-400' },
        ].map((s, i) => (
          <div key={i} className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-4`}>
            <div className="text-2xl mb-2">{s.icon}</div>
            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
            <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} mt-1`}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-6">
        {(['Tümü', 'TYT', 'AYT'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors
              ${filter === f ? 'bg-purple-600 text-white' : isDark ? 'bg-gray-800 text-gray-400 hover:bg-gray-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {f}
          </button>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* TYT */}
        <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-5`}>
          <h3 className="font-semibold mb-1 text-blue-400">📈 TYT Net Gelişimi</h3>
          <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} mb-4`}>Aylık Ortalama: <span className="text-blue-400 font-semibold">{tytAvg}</span></p>
          {tytChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={tytChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
                <XAxis dataKey="date" tick={{ fill: isDark ? '#9ca3af' : '#6b7280', fontSize: 10 }} />
                <YAxis tick={{ fill: isDark ? '#9ca3af' : '#6b7280', fontSize: 10 }} />
                <Tooltip contentStyle={{ background: isDark ? '#1f2937' : '#fff', border: 'none', borderRadius: 8 }} />
                <Line type="monotone" dataKey="net" stroke="#60a5fa" strokeWidth={2} dot={{ fill: '#60a5fa', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <div className="h-40 flex items-center justify-center text-gray-500 text-sm">Veri yok</div>}
        </div>
        {/* AYT */}
        <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-5`}>
          <h3 className="font-semibold mb-1 text-orange-400">📈 AYT Net Gelişimi</h3>
          <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} mb-4`}>Aylık Ortalama: <span className="text-orange-400 font-semibold">{aytAvg}</span></p>
          {aytChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={aytChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
                <XAxis dataKey="date" tick={{ fill: isDark ? '#9ca3af' : '#6b7280', fontSize: 10 }} />
                <YAxis tick={{ fill: isDark ? '#9ca3af' : '#6b7280', fontSize: 10 }} />
                <Tooltip contentStyle={{ background: isDark ? '#1f2937' : '#fff', border: 'none', borderRadius: 8 }} />
                <Line type="monotone" dataKey="net" stroke="#f97316" strokeWidth={2} dot={{ fill: '#f97316', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <div className="h-40 flex items-center justify-center text-gray-500 text-sm">Veri yok</div>}
        </div>
      </div>

      {/* Table */}
      <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-5`}>
        <h3 className="font-semibold mb-4">Tüm Sınav Sonuçları</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className={`${isDark ? 'text-gray-400 border-gray-800' : 'text-gray-500 border-gray-200'} border-b text-left`}>
                {isTeacher && <th className="pb-2 font-medium">Öğrenci</th>}
                <th className="pb-2 font-medium">Sınav Adı</th>
                <th className="pb-2 font-medium">Tarih</th>
                <th className="pb-2 font-medium">Tür</th>
                <th className="pb-2 font-medium text-green-400">Doğru</th>
                <th className="pb-2 font-medium text-red-400">Yanlış</th>
                <th className="pb-2 font-medium">Boş</th>
                <th className="pb-2 font-medium text-purple-400">Net</th>
                <th className="pb-2"></th>
              </tr>
            </thead>
            <tbody>
              {displayExams.map(e => (
                <tr key={e.id} className={`border-b ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>
                  {isTeacher && <td className="py-2.5">{getStudentName(e.studentId)}</td>}
                  <td className="py-2.5">{e.examName}</td>
                  <td className={`py-2.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{e.date}</td>
                  <td className="py-2.5">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${e.type === 'TYT' ? 'bg-blue-600 text-white' : 'bg-orange-500 text-white'}`}>
                      {e.type}
                    </span>
                  </td>
                  <td className="py-2.5 text-green-400">{e.correct}</td>
                  <td className="py-2.5 text-red-400">{e.wrong}</td>
                  <td className={`py-2.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{e.empty}</td>
                  <td className="py-2.5 text-purple-400 font-semibold">{e.net.toFixed(2)}</td>
                  <td className="py-2.5">
                    <button onClick={() => deleteExam(e.id)} className="text-gray-600 hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
              {displayExams.length === 0 && (
                <tr><td colSpan={9} className="py-8 text-center text-gray-500">Sınav sonucu bulunamadı.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Exam Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className={`${isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} border rounded-2xl p-6 w-full max-w-md`}>
            <h3 className="font-bold text-lg mb-4">Sınav Ekle</h3>
            <div className="space-y-3">
              {isTeacher && (
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Öğrenci</label>
                  <select value={newExam.studentId} onChange={e => setNewExam({ ...newExam, studentId: e.target.value })}
                    className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`}>
                    <option value="">Öğrenci seçin</option>
                    {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm text-gray-400 mb-1">Sınav Adı</label>
                <input value={newExam.examName} onChange={e => setNewExam({ ...newExam, examName: e.target.value })}
                  placeholder="örn: TYT Deneme 4"
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Tarih</label>
                  <input type="date" value={newExam.date} onChange={e => setNewExam({ ...newExam, date: e.target.value })}
                    className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Tür</label>
                  <select value={newExam.type} onChange={e => setNewExam({ ...newExam, type: e.target.value as 'TYT' | 'AYT' })}
                    className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`}>
                    <option value="TYT">TYT</option>
                    <option value="AYT">AYT</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {(['correct', 'wrong', 'empty'] as const).map(field => (
                  <div key={field}>
                    <label className="block text-sm text-gray-400 mb-1">{field === 'correct' ? 'Doğru' : field === 'wrong' ? 'Yanlış' : 'Boş'}</label>
                    <input type="number" value={newExam[field]} onChange={e => setNewExam({ ...newExam, [field]: Number(e.target.value) })}
                      className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
                  </div>
                ))}
              </div>
              <div className={`p-3 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-gray-50'} text-sm`}>
                Net: <span className="text-purple-400 font-semibold">{Math.max(0, newExam.correct - newExam.wrong / 4).toFixed(2)}</span>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowAddModal(false)} className={`flex-1 py-2 rounded-lg text-sm ${isDark ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}>İptal</button>
                <button onClick={addExam} className="flex-1 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium">Ekle</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Assign Exam Modal */}
      {showAssignExamModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className={`${isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} border rounded-2xl p-6 w-full max-w-md`}>
            <h3 className="font-bold text-lg mb-4">Deneme Sınavı Ata</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Öğrenciler</label>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {students.map(s => (
                    <label key={s.id} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox"
                        checked={assignExam.studentIds.includes(s.id)}
                        onChange={e => {
                          if (e.target.checked) setAssignExam({ ...assignExam, studentIds: [...assignExam.studentIds, s.id] });
                          else setAssignExam({ ...assignExam, studentIds: assignExam.studentIds.filter(id => id !== s.id) });
                        }}
                        className="accent-purple-600"
                      />
                      <span className="text-sm">{s.name}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Deneme Adı</label>
                <input value={assignExam.examName} onChange={e => setAssignExam({ ...assignExam, examName: e.target.value })}
                  placeholder="örn: TYT Deneme 5"
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Tarih</label>
                  <input type="date" value={assignExam.date} onChange={e => setAssignExam({ ...assignExam, date: e.target.value })}
                    className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Tür</label>
                  <select value={assignExam.type} onChange={e => setAssignExam({ ...assignExam, type: e.target.value as 'TYT' | 'AYT' })}
                    className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`}>
                    <option value="TYT">TYT</option>
                    <option value="AYT">AYT</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowAssignExamModal(false)} className={`flex-1 py-2 rounded-lg text-sm ${isDark ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}>İptal</button>
                <button onClick={assignExamToStudents} className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium">Ata</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
