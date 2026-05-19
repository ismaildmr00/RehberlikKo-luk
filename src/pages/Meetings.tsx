import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, CheckCircle, XCircle } from 'lucide-react';

export default function Meetings() {
  const { currentUser, meetings, setMeetings, getStudents, theme } = useApp();
  const isDark = theme === 'dark';
  const students = getStudents();

  const [filter, setFilter] = useState<'Tümü' | 'Planlandı' | 'Tamamlandı' | 'İptal'>('Tümü');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newMeeting, setNewMeeting] = useState({
    studentId: '',
    title: '',
    date: new Date().toISOString().slice(0, 10),
    time: '10:00',
    duration: 45,
    status: 'planned' as 'planned' | 'completed' | 'cancelled',
    type: 'online' as 'online' | 'face-to-face',
    link: '',
    notes: '',
  });

  const planned = meetings.filter(m => m.status === 'planned').length;
  const completed = meetings.filter(m => m.status === 'completed').length;
  const total = meetings.length;

  let displayMeetings = meetings;
  if (filter === 'Planlandı') displayMeetings = meetings.filter(m => m.status === 'planned');
  else if (filter === 'Tamamlandı') displayMeetings = meetings.filter(m => m.status === 'completed');
  else if (filter === 'İptal') displayMeetings = meetings.filter(m => m.status === 'cancelled');

  displayMeetings = [...displayMeetings].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const addMeeting = () => {
    if (!newMeeting.title || !newMeeting.studentId) return;
    const m = {
      id: `mt_${Date.now()}`,
      ...newMeeting,
    };
    setMeetings([...meetings, m]);
    setShowAddModal(false);
    setNewMeeting({ studentId: '', title: '', date: new Date().toISOString().slice(0, 10), time: '10:00', duration: 45, status: 'planned', type: 'online', link: '', notes: '' });
  };

  const updateStatus = (id: string, status: 'planned' | 'completed' | 'cancelled') => {
    setMeetings(meetings.map(m => m.id === id ? { ...m, status } : m));
  };

  const deleteMeeting = (id: string) => setMeetings(meetings.filter(m => m.id !== id));
  const getStudentName = (id: string) => students.find(s => s.id === id)?.name || id;

  const statusBadge = (status: string) => {
    if (status === 'planned') return <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-600/30 text-yellow-400 border border-yellow-600/50">Planlandı</span>;
    if (status === 'completed') return <span className="text-xs px-2 py-0.5 rounded-full bg-green-600/30 text-green-400 border border-green-600/50">Tamamlandı</span>;
    return <span className="text-xs px-2 py-0.5 rounded-full bg-red-600/30 text-red-400 border border-red-600/50">İptal</span>;
  };

  return (
    <div className={`p-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Görüşmeler</h1>
        <button onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
          <Plus size={16} /> Görüşme Ekle
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Planlandı', value: planned, color: 'text-yellow-400' },
          { label: 'Tamamlandı', value: completed, color: 'text-green-400' },
          { label: 'Toplam', value: total, color: 'text-purple-400' },
        ].map((s, i) => (
          <div key={i} className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-4 text-center`}>
            <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
            <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'} mt-1`}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6">
        {(['Tümü', 'Planlandı', 'Tamamlandı', 'İptal'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
              ${filter === f ? 'bg-purple-600 text-white' : isDark ? 'bg-gray-800 text-gray-400 hover:bg-gray-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {f}
          </button>
        ))}
      </div>

      {/* Meetings List */}
      <div className="space-y-3">
        {displayMeetings.map(meeting => (
          <div key={meeting.id} className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-5`}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {getStudentName(meeting.studentId).charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold">{meeting.title}</h3>
                    {statusBadge(meeting.status)}
                    <span className={`text-xs px-2 py-0.5 rounded-full ${meeting.type === 'online' ? 'bg-blue-600/30 text-blue-400 border border-blue-600/50' : 'bg-green-600/30 text-green-400 border border-green-600/50'}`}>
                      {meeting.type === 'online' ? 'Online' : 'Yüz Yüze'}
                    </span>
                  </div>
                  <div className={`flex items-center gap-4 text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    <span>👤 {getStudentName(meeting.studentId)}</span>
                    <span>📅 {meeting.date}</span>
                    <span>🕐 {meeting.time}</span>
                    <span>⏱ {meeting.duration} dk</span>
                  </div>
                  {meeting.link && (
                    <a href={meeting.link} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline mt-1 block">🔗 {meeting.link}</a>
                  )}
                  {meeting.notes && (
                    <div className={`mt-2 text-xs p-2 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-gray-50'} ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      📝 {meeting.notes}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {meeting.status === 'planned' && (
                  <>
                    <button onClick={() => updateStatus(meeting.id, 'completed')}
                      className="text-green-400 hover:text-green-300 transition-colors" title="Tamamlandı">
                      <CheckCircle size={18} />
                    </button>
                    <button onClick={() => updateStatus(meeting.id, 'cancelled')}
                      className="text-red-400 hover:text-red-300 transition-colors" title="İptal">
                      <XCircle size={18} />
                    </button>
                  </>
                )}
                <button onClick={() => deleteMeeting(meeting.id)} className="text-gray-600 hover:text-red-400 transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {displayMeetings.length === 0 && (
          <div className={`text-center py-16 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            <div className="text-4xl mb-3">📅</div>
            <p>Görüşme bulunamadı.</p>
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className={`${isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} border rounded-2xl p-6 w-full max-w-md max-h-screen overflow-y-auto`}>
            <h3 className="font-bold text-lg mb-4">Görüşme Ekle</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Öğrenci</label>
                <select value={newMeeting.studentId} onChange={e => setNewMeeting({ ...newMeeting, studentId: e.target.value })}
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`}>
                  <option value="">Öğrenci seçin</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Başlık</label>
                <input value={newMeeting.title} onChange={e => setNewMeeting({ ...newMeeting, title: e.target.value })}
                  placeholder="Görüşme başlığı"
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Tarih</label>
                  <input type="date" value={newMeeting.date} onChange={e => setNewMeeting({ ...newMeeting, date: e.target.value })}
                    className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Saat</label>
                  <input type="time" value={newMeeting.time} onChange={e => setNewMeeting({ ...newMeeting, time: e.target.value })}
                    className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Süre (dk)</label>
                  <input type="number" value={newMeeting.duration} onChange={e => setNewMeeting({ ...newMeeting, duration: Number(e.target.value) })}
                    className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Tür</label>
                  <select value={newMeeting.type} onChange={e => setNewMeeting({ ...newMeeting, type: e.target.value as 'online' | 'face-to-face' })}
                    className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`}>
                    <option value="online">Online</option>
                    <option value="face-to-face">Yüz Yüze</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Link (Opsiyonel)</label>
                <input value={newMeeting.link} onChange={e => setNewMeeting({ ...newMeeting, link: e.target.value })}
                  placeholder="https://zoom.us/..."
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Notlar</label>
                <textarea value={newMeeting.notes} onChange={e => setNewMeeting({ ...newMeeting, notes: e.target.value })}
                  placeholder="Görüşme notları..."
                  rows={3}
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm resize-none`} />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowAddModal(false)} className={`flex-1 py-2 rounded-lg text-sm ${isDark ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}>İptal</button>
                <button onClick={addMeeting} className="flex-1 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium">Ekle</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
