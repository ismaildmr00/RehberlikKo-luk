import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';

const SUBJECT_COLORS: Record<string, string> = {
  'Türkçe': 'bg-blue-500',
  'Matematik': 'bg-red-500',
  'Geometri': 'bg-orange-500',
  'Tarih': 'bg-yellow-500',
  'Coğrafya': 'bg-green-500',
  'Fizik': 'bg-cyan-500',
  'Kimya': 'bg-purple-500',
  'Biyoloji': 'bg-emerald-500',
  'Din Kültürü': 'bg-teal-500',
  'Felsefe': 'bg-violet-500',
};

export default function Topics() {
  const { currentUser, topics, setTopics, getStudents, theme } = useApp();
  const isDark = theme === 'dark';
  const [examType, setExamType] = useState<'TYT' | 'AYT'>('TYT');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTopic, setNewTopic] = useState({ name: '', subject: '', examType: 'TYT' as 'TYT' | 'AYT' });
  const students = getStudents();

  const isTeacher = currentUser?.role === 'teacher';
  const viewStudentId = isTeacher ? selectedStudentId : currentUser!.id;

  const filteredTopics = topics.filter(t => t.examType === examType);
  const subjects = [...new Set(filteredTopics.map(t => t.subject))];

  const toggleTopic = (topicId: string) => {
    if (!viewStudentId) return;
    setTopics(topics.map(t => {
      if (t.id !== topicId) return t;
      const completedBy = t.completedBy.includes(viewStudentId)
        ? t.completedBy.filter(id => id !== viewStudentId)
        : [...t.completedBy, viewStudentId];
      return { ...t, completedBy };
    }));
  };

  const addTopic = () => {
    if (!newTopic.name || !newTopic.subject) return;
    const subjectTopics = topics.filter(t => t.subject === newTopic.subject && t.examType === newTopic.examType);
    const newT = {
      id: `custom_${Date.now()}`,
      name: newTopic.name,
      subject: newTopic.subject,
      examType: newTopic.examType,
      order: subjectTopics.length + 1,
      completedBy: [],
    };
    setTopics([...topics, newT]);
    setNewTopic({ name: '', subject: '', examType: 'TYT' });
    setShowAddModal(false);
  };

  const deleteTopic = (id: string) => {
    setTopics(topics.filter(t => t.id !== id));
  };

  const getSubjectProgress = (subject: string) => {
    const subTopics = filteredTopics.filter(t => t.subject === subject);
    if (!viewStudentId) return { total: subTopics.length, completed: 0, pct: 0 };
    const completed = subTopics.filter(t => t.completedBy.includes(viewStudentId)).length;
    return { total: subTopics.length, completed, pct: subTopics.length ? Math.round((completed / subTopics.length) * 100) : 0 };
  };

  return (
    <div className={`p-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl font-bold">Konu Listesi</h1>
          {viewStudentId && (() => {
            const total = filteredTopics.length;
            const completed = filteredTopics.filter(t => t.completedBy.includes(viewStudentId)).length;
            const pct = total ? Math.round((completed / total) * 100) : 0;
            return <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{completed}/{total} konu tamamlandı ({pct}%)</p>;
          })()}
        </div>
        <div className="flex items-center gap-3">
          {isTeacher && (
            <select
              value={selectedStudentId}
              onChange={e => setSelectedStudentId(e.target.value)}
              className={`${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`}
            >
              <option value="">Öğrenci seçin</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          )}
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            <Plus size={16} /> Konu Ekle
          </button>
        </div>
      </div>

      {/* TYT/AYT Toggle */}
      <div className="flex gap-2 mb-6">
        {(['TYT', 'AYT'] as const).map(type => (
          <button
            key={type}
            onClick={() => setExamType(type)}
            className={`px-6 py-2 rounded-lg font-semibold text-sm transition-colors
              ${examType === type ? 'bg-purple-600 text-white' : isDark ? 'bg-gray-800 text-gray-400 hover:bg-gray-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Subject Cards */}
      <div className="grid grid-cols-3 gap-4">
        {subjects.map(subject => {
          const subTopics = filteredTopics.filter(t => t.subject === subject);
          const prog = getSubjectProgress(subject);
          const isOpen = expanded[subject];
          const color = SUBJECT_COLORS[subject] || 'bg-gray-500';

          return (
            <div key={subject} className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl overflow-hidden`}>
              {/* Subject Header */}
              <div
                className="p-4 cursor-pointer"
                onClick={() => setExpanded({ ...expanded, [subject]: !isOpen })}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${color}`}></div>
                    <span className="font-semibold text-sm">{subject}</span>
                  </div>
                  {isOpen ? <ChevronUp size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />}
                </div>
                <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                  <span>{prog.completed}/{prog.total} konu • {prog.pct}%</span>
                </div>
                <div className={`h-1.5 rounded-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                  <div className={`h-1.5 rounded-full ${color} transition-all`} style={{ width: `${prog.pct}%` }}></div>
                </div>
              </div>

              {/* Topics List */}
              {isOpen && (
                <div className={`border-t ${isDark ? 'border-gray-800' : 'border-gray-100'} max-h-64 overflow-y-auto`}>
                  {subTopics.map(topic => {
                    const isCompleted = viewStudentId ? topic.completedBy.includes(viewStudentId) : false;
                    return (
                      <div
                        key={topic.id}
                        className={`flex items-center gap-3 px-4 py-2.5 border-b last:border-b-0 ${isDark ? 'border-gray-800 hover:bg-gray-800' : 'border-gray-50 hover:bg-gray-50'}`}
                      >
                        <input
                          type="checkbox"
                          checked={isCompleted}
                          onChange={() => toggleTopic(topic.id)}
                          disabled={!viewStudentId}
                          className="w-4 h-4 accent-purple-600 cursor-pointer"
                        />
                        <span className={`text-sm flex-1 ${isCompleted ? 'line-through text-gray-500' : isDark ? 'text-gray-200' : 'text-gray-700'}`}>
                          {topic.name}
                        </span>
                        <span className="text-xs text-gray-500 mr-2">{topic.order}</span>
                        {isTeacher && (
                          <button onClick={() => deleteTopic(topic.id)} className="text-gray-600 hover:text-red-400 transition-colors">
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Topic Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className={`${isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} border rounded-2xl p-6 w-full max-w-md`}>
            <h3 className="font-bold text-lg mb-4">Konu Ekle</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Sınav Türü</label>
                <select
                  value={newTopic.examType}
                  onChange={e => setNewTopic({ ...newTopic, examType: e.target.value as 'TYT' | 'AYT' })}
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`}
                >
                  <option value="TYT">TYT</option>
                  <option value="AYT">AYT</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Ders</label>
                <input
                  type="text"
                  value={newTopic.subject}
                  onChange={e => setNewTopic({ ...newTopic, subject: e.target.value })}
                  placeholder="Ders adı (örn: Matematik)"
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Konu Adı</label>
                <input
                  type="text"
                  value={newTopic.name}
                  onChange={e => setNewTopic({ ...newTopic, name: e.target.value })}
                  placeholder="Konu adı"
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowAddModal(false)} className={`flex-1 py-2 rounded-lg text-sm ${isDark ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}>İptal</button>
                <button onClick={addTopic} className="flex-1 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium">Ekle</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
