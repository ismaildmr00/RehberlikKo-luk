import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, Bell } from 'lucide-react';

export default function Alarms() {
  const { currentUser, alarms, setAlarms, theme } = useApp();
  const isDark = theme === 'dark';
  const uid = currentUser!.id;

  const [showAddModal, setShowAddModal] = useState(false);
  const [newAlarm, setNewAlarm] = useState({ title: '', datetime: '', type: 'Bir Kez' });

  const myAlarms = alarms.filter(a => a.userId === uid);
  const activeAlarms = myAlarms.filter(a => a.active).length;

  const addAlarm = () => {
    if (!newAlarm.title || !newAlarm.datetime) return;
    const a = {
      id: `al_${Date.now()}`,
      userId: uid,
      title: newAlarm.title,
      datetime: newAlarm.datetime,
      type: newAlarm.type,
      active: true,
    };
    setAlarms([...alarms, a]);
    setNewAlarm({ title: '', datetime: '', type: 'Bir Kez' });
    setShowAddModal(false);
  };

  const toggleAlarm = (id: string) => {
    setAlarms(alarms.map(a => a.id === id ? { ...a, active: !a.active } : a));
  };

  const deleteAlarm = (id: string) => setAlarms(alarms.filter(a => a.id !== id));

  return (
    <div className={`p-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Alarmlar</h1>
        <button onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
          <Plus size={16} /> Alarm Ekle
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-4 text-center`}>
          <div className="text-3xl font-bold text-purple-400">{activeAlarms}</div>
          <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'} mt-1`}>Aktif</div>
        </div>
        <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-4 text-center`}>
          <div className="text-3xl font-bold text-gray-400">{myAlarms.length}</div>
          <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'} mt-1`}>Toplam</div>
        </div>
      </div>

      {/* Alarms */}
      <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-5`}>
        <h3 className="font-semibold mb-4">Yaklaşan Alarmlar</h3>
        <div className="space-y-3">
          {myAlarms.map(alarm => (
            <div key={alarm.id}
              className={`flex items-center gap-4 p-4 rounded-xl ${isDark ? 'bg-gray-800' : 'bg-gray-50'} ${!alarm.active ? 'opacity-50' : ''}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${alarm.active ? 'bg-orange-500/20 text-orange-400' : 'bg-gray-600/20 text-gray-400'}`}>
                <Bell size={18} />
              </div>
              <div className="flex-1">
                <div className={`font-medium text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{alarm.title}</div>
                <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} mt-0.5`}>
                  {new Date(alarm.datetime).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })}
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${isDark ? 'bg-gray-700 text-gray-400' : 'bg-gray-200 text-gray-600'}`}>{alarm.type}</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => toggleAlarm(alarm.id)}
                  className={`relative w-11 h-6 rounded-full transition-colors ${alarm.active ? 'bg-purple-600' : isDark ? 'bg-gray-700' : 'bg-gray-300'}`}
                >
                  <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${alarm.active ? 'left-5' : 'left-0.5'}`}></div>
                </button>
                <button onClick={() => deleteAlarm(alarm.id)} className="text-gray-600 hover:text-red-400 transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
          {myAlarms.length === 0 && (
            <div className={`text-center py-8 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
              <Bell size={32} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm">Henüz alarm yok.</p>
            </div>
          )}
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className={`${isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} border rounded-2xl p-6 w-full max-w-md`}>
            <h3 className="font-bold text-lg mb-4">Alarm Ekle</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Başlık</label>
                <input value={newAlarm.title} onChange={e => setNewAlarm({ ...newAlarm, title: e.target.value })}
                  placeholder="Alarm başlığı"
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Tarih ve Saat</label>
                <input type="datetime-local" value={newAlarm.datetime} onChange={e => setNewAlarm({ ...newAlarm, datetime: e.target.value })}
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Tekrar</label>
                <select value={newAlarm.type} onChange={e => setNewAlarm({ ...newAlarm, type: e.target.value })}
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`}>
                  <option value="Bir Kez">Bir Kez</option>
                  <option value="Haftalık">Haftalık</option>
                  <option value="Günlük">Günlük</option>
                </select>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowAddModal(false)} className={`flex-1 py-2 rounded-lg text-sm ${isDark ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}>İptal</button>
                <button onClick={addAlarm} className="flex-1 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium">Ekle</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
