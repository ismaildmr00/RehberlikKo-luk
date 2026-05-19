import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, Check, Upload, AlertCircle } from 'lucide-react';

export default function Assignments() {
  const { currentUser, assignments, setAssignments, getStudents, theme } = useApp();
  const isDark = theme === 'dark';
  const isTeacher = currentUser?.role === 'teacher';
  const students = getStudents();

  const [filterStudentId, setFilterStudentId] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAssignment, setNewAssignment] = useState({ title: '', studentIds: [] as string[], dueDate: '' });
  const [missingCountInput, setMissingCountInput] = useState<Record<string, Record<string, number>>>({});
  const [showPhotoModal, setShowPhotoModal] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState('');

  const displayAssignments = isTeacher
    ? assignments.filter(a => filterStudentId ? a.studentIds.includes(filterStudentId) : true)
    : assignments.filter(a => a.studentIds.includes(currentUser!.id));

  const toggleComplete = (assignmentId: string) => {
    const sid = currentUser!.id;
    setAssignments(assignments.map(a => {
      if (a.id !== assignmentId) return a;
      const completedBy = a.completedBy.includes(sid)
        ? a.completedBy.filter(id => id !== sid)
        : [...a.completedBy, sid];
      return { ...a, completedBy };
    }));
  };

  const submitMissingCount = (assignmentId: string, studentId: string, count: number) => {
    setAssignments(assignments.map(a => {
      if (a.id !== assignmentId) return a;
      const existing = a.missingCount || [];
      const filtered = existing.filter(m => m.studentId !== studentId);
      return { ...a, missingCount: [...filtered, { studentId, count }] };
    }));
  };

  const submitPhoto = (assignmentId: string) => {
    if (!photoUrl) return;
    const sid = currentUser!.id;
    setAssignments(assignments.map(a => {
      if (a.id !== assignmentId) return a;
      const existing = a.photoSubmissions || [];
      return { ...a, photoSubmissions: [...existing, { studentId: sid, photoUrl, submittedAt: new Date().toISOString() }] };
    }));
    setPhotoUrl('');
    setShowPhotoModal(null);
  };

  const addAssignment = () => {
    if (!newAssignment.title || newAssignment.studentIds.length === 0) return;
    const a = {
      id: `a_${Date.now()}`,
      title: newAssignment.title,
      studentIds: newAssignment.studentIds,
      createdAt: new Date().toISOString().slice(0, 10),
      completedBy: [],
      dueDate: newAssignment.dueDate || undefined,
    };
    setAssignments([...assignments, a]);
    setNewAssignment({ title: '', studentIds: [], dueDate: '' });
    setShowAddModal(false);
  };

  const deleteAssignment = (id: string) => setAssignments(assignments.filter(a => a.id !== id));
  const getStudentName = (id: string) => students.find(s => s.id === id)?.name || id;

  return (
    <div className={`p-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Ödevler</h1>
        <div className="flex items-center gap-3">
          {isTeacher && (
            <select value={filterStudentId} onChange={e => setFilterStudentId(e.target.value)}
              className={`${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`}>
              <option value="">Tüm Öğrenciler</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          )}
          {isTeacher && (
            <button onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
              <Plus size={16} /> Ödev Ekle
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {displayAssignments.map(assignment => {
          const assignedStudents = students.filter(s => assignment.studentIds.includes(s.id));
          const completedCount = assignment.completedBy.filter(id => assignment.studentIds.includes(id)).length;
          const myCompleted = !isTeacher ? assignment.completedBy.includes(currentUser!.id) : false;
          const myMissing = !isTeacher ? (assignment.missingCount || []).find(m => m.studentId === currentUser!.id) : null;
          const myPhoto = !isTeacher ? (assignment.photoSubmissions || []).filter(p => p.studentId === currentUser!.id) : [];

          return (
            <div key={assignment.id} className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-5`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold">{assignment.title}</h3>
                    {assignment.examAssignment && (
                      <span className={`text-xs px-2 py-0.5 rounded-full ${assignment.examType === 'TYT' ? 'bg-blue-600' : 'bg-orange-500'} text-white`}>
                        {assignment.examType} Denemesi
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span>📅 {assignment.createdAt}</span>
                    {assignment.dueDate && <span>⏰ Son: {assignment.dueDate}</span>}
                    <span>👤 {assignment.studentIds.length} öğrenci</span>
                  </div>
                </div>
                {isTeacher && (
                  <button onClick={() => deleteAssignment(assignment.id)} className="text-gray-600 hover:text-red-400 transition-colors">
                    <Trash2 size={16} />
                  </button>
                )}
              </div>

              {/* Student Progress (Teacher View) */}
              {isTeacher ? (
                <div className="space-y-2">
                  <div className={`flex items-center justify-between text-xs mb-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    <span>{completedCount}/{assignedStudents.length} tamamlandı</span>
                    <div className="flex-1 mx-4 h-1.5 rounded-full bg-gray-700">
                      <div className="h-1.5 rounded-full bg-purple-500" style={{ width: `${assignedStudents.length ? (completedCount / assignedStudents.length) * 100 : 0}%` }}></div>
                    </div>
                  </div>
                  {assignedStudents.map(s => {
                    const done = assignment.completedBy.includes(s.id);
                    const missing = (assignment.missingCount || []).find(m => m.studentId === s.id);
                    const photos = (assignment.photoSubmissions || []).filter(p => p.studentId === s.id);
                    return (
                      <div key={s.id} className={`flex items-center gap-3 px-4 py-2.5 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                        <input type="checkbox" checked={done} readOnly className="w-4 h-4 accent-purple-600" />
                        <span className={`flex-1 text-sm ${done ? 'line-through text-gray-500' : ''}`}>{s.name}</span>
                        {missing && <span className="text-xs text-orange-400 flex items-center gap-1"><AlertCircle size={12} />{missing.count} eksik</span>}
                        {photos.length > 0 && <span className="text-xs text-green-400">📷 {photos.length} fotoğraf</span>}
                        <span className={`text-xs px-2 py-0.5 rounded-full ${done ? 'bg-green-600 text-white' : 'bg-gray-600 text-gray-300'}`}>
                          {done ? 'Tamamlandı' : 'Bekliyor'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Student View */
                <div className="space-y-3">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => toggleComplete(assignment.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
                        ${myCompleted ? 'bg-green-600 hover:bg-green-700 text-white' : isDark ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}
                    >
                      <Check size={16} />
                      {myCompleted ? 'Tamamlandı ✓' : 'Tamamlandı İşaretle'}
                    </button>

                    {/* Missing Count */}
                    <div className="flex items-center gap-2">
                      <AlertCircle size={14} className="text-orange-400" />
                      <span className="text-xs text-gray-400">Eksik:</span>
                      <input
                        type="number"
                        min={0}
                        placeholder="0"
                        defaultValue={myMissing?.count || 0}
                        onChange={e => {
                          const val = Number(e.target.value);
                          if (!isNaN(val)) {
                            setMissingCountInput(prev => ({
                              ...prev,
                              [assignment.id]: { ...(prev[assignment.id] || {}), [currentUser!.id]: val }
                            }));
                          }
                        }}
                        className={`w-16 text-xs ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded px-2 py-1`}
                      />
                      <button
                        onClick={() => {
                          const count = missingCountInput[assignment.id]?.[currentUser!.id] ?? (myMissing?.count || 0);
                          submitMissingCount(assignment.id, currentUser!.id, count);
                        }}
                        className="text-xs bg-orange-600 hover:bg-orange-700 text-white px-2 py-1 rounded"
                      >Kaydet</button>
                    </div>

                    {/* Photo Upload */}
                    <button
                      onClick={() => setShowPhotoModal(assignment.id)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <Upload size={14} />Fotoğraf Ekle
                    </button>
                  </div>

                  {/* Submitted Photos */}
                  {myPhoto.length > 0 && (
                    <div className="flex gap-2 flex-wrap">
                      {myPhoto.map((p, i) => (
                        <div key={i} className={`text-xs ${isDark ? 'bg-gray-800' : 'bg-gray-100'} px-3 py-1.5 rounded-lg flex items-center gap-1`}>
                          📷 Fotoğraf {i + 1}
                          <span className="text-gray-500">{new Date(p.submittedAt).toLocaleDateString('tr-TR')}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {displayAssignments.length === 0 && (
          <div className={`text-center py-16 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            <div className="text-4xl mb-3">📭</div>
            <p>Henüz ödev yok.</p>
          </div>
        )}
      </div>

      {/* Add Assignment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className={`${isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} border rounded-2xl p-6 w-full max-w-md`}>
            <h3 className="font-bold text-lg mb-4">Ödev Ekle</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Ödev Başlığı</label>
                <input value={newAssignment.title} onChange={e => setNewAssignment({ ...newAssignment, title: e.target.value })}
                  placeholder="örn: 100 Soru Matematik Kümeler"
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Öğrenciler</label>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {students.map(s => (
                    <label key={s.id} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox"
                        checked={newAssignment.studentIds.includes(s.id)}
                        onChange={e => {
                          if (e.target.checked) setNewAssignment({ ...newAssignment, studentIds: [...newAssignment.studentIds, s.id] });
                          else setNewAssignment({ ...newAssignment, studentIds: newAssignment.studentIds.filter(id => id !== s.id) });
                        }}
                        className="accent-purple-600"
                      />
                      <span className="text-sm">{s.name}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Son Tarih (Opsiyonel)</label>
                <input type="date" value={newAssignment.dueDate} onChange={e => setNewAssignment({ ...newAssignment, dueDate: e.target.value })}
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowAddModal(false)} className={`flex-1 py-2 rounded-lg text-sm ${isDark ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}>İptal</button>
                <button onClick={addAssignment} className="flex-1 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium">Ekle</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Photo Upload Modal */}
      {showPhotoModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className={`${isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} border rounded-2xl p-6 w-full max-w-md`}>
            <h3 className="font-bold text-lg mb-4">Fotoğraf Ekle</h3>
            <div className={`border-2 border-dashed ${isDark ? 'border-gray-700' : 'border-gray-300'} rounded-xl p-8 text-center mb-4`}>
              <Upload size={32} className="mx-auto text-gray-500 mb-3" />
              <p className="text-sm text-gray-500 mb-2">Fotoğraf URL'si girin veya dosya yolu</p>
              <input
                type="text"
                value={photoUrl}
                onChange={e => setPhotoUrl(e.target.value)}
                placeholder="https://... veya fotoğraf açıklaması"
                className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm mt-2`}
              />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowPhotoModal(null)} className={`flex-1 py-2 rounded-lg text-sm ${isDark ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}>İptal</button>
              <button onClick={() => submitPhoto(showPhotoModal)} className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium">Gönder</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
