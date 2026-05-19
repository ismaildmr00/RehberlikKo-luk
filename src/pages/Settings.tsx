import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Moon, Sun, User, Target } from 'lucide-react';

export default function Settings() {
  const { currentUser, setCurrentUser, theme, setTheme, users, setUsers } = useApp();
  const isDark = theme === 'dark';
  const [goal, setGoal] = useState((currentUser as any)?.goal || '');
  const [name, setName] = useState(currentUser?.name || '');
  const [saved, setSaved] = useState(false);

  const saveProfile = () => {
    if (!currentUser) return;
    const updated = { ...currentUser, name, goal };
    setCurrentUser(updated);
    setUsers(users.map(u => u.id === currentUser.id ? updated : u));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className={`p-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
      <h1 className="text-2xl font-bold mb-6">Ayarlar</h1>

      <div className="max-w-2xl space-y-6">
        {/* Profile */}
        <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
          <h2 className="font-semibold text-lg mb-4 flex items-center gap-2"><User size={18} className="text-purple-400" />Profil Bilgileri</h2>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-purple-600 flex items-center justify-center text-white text-2xl font-bold">
              {currentUser?.name.charAt(0)}
            </div>
            <div>
              <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{currentUser?.name}</div>
              <div className="text-sm text-gray-500">{currentUser?.email}</div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold mt-1 inline-block ${currentUser?.role === 'teacher' ? 'bg-purple-600 text-white' : 'bg-blue-600 text-white'}`}>
                {currentUser?.role === 'teacher' ? 'Öğretmen' : 'Öğrenci'}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Ad Soyad</label>
              <input value={name} onChange={e => setName(e.target.value)}
                className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
            </div>
            {currentUser?.role === 'student' && (
              <div>
                <label className="block text-sm text-gray-400 mb-1 flex items-center gap-1"><Target size={12} />Hedefim</label>
                <input value={goal} onChange={e => setGoal(e.target.value)}
                  placeholder="Hedefini buraya yaz... (örn: Tıp Fakültesi kazanmak)"
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
              </div>
            )}
            <button onClick={saveProfile}
              className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-colors ${saved ? 'bg-green-600 text-white' : 'bg-purple-600 hover:bg-purple-700 text-white'}`}>
              {saved ? '✓ Kaydedildi!' : 'Kaydet'}
            </button>
          </div>
        </div>

        {/* Theme */}
        <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
          <h2 className="font-semibold text-lg mb-4">Görünüm</h2>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setTheme('dark')}
              className={`relative p-4 rounded-xl border-2 transition-all text-left
                ${theme === 'dark' ? 'border-purple-500 bg-purple-500/10' : isDark ? 'border-gray-700' : 'border-gray-200'}`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center">
                  <Moon size={18} className="text-purple-400" />
                </div>
                <div>
                  <div className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Koyu Tema</div>
                  {theme === 'dark' && <div className="text-xs text-purple-400">Aktif</div>}
                </div>
              </div>
              <div className="h-16 rounded-lg bg-gray-900 border border-gray-700 flex items-center justify-center">
                <div className="flex gap-1">
                  <div className="w-3 h-3 rounded-full bg-gray-700"></div>
                  <div className="w-3 h-3 rounded-full bg-purple-600"></div>
                  <div className="w-3 h-3 rounded-full bg-gray-700"></div>
                </div>
              </div>
            </button>

            <button
              onClick={() => setTheme('light')}
              className={`relative p-4 rounded-xl border-2 transition-all text-left
                ${theme === 'light' ? 'border-purple-500 bg-purple-500/10' : isDark ? 'border-gray-700' : 'border-gray-200'}`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
                  <Sun size={18} className="text-yellow-500" />
                </div>
                <div>
                  <div className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Açık Tema</div>
                  {theme === 'light' && <div className="text-xs text-purple-400">Aktif</div>}
                </div>
              </div>
              <div className="h-16 rounded-lg bg-white border border-gray-200 flex items-center justify-center">
                <div className="flex gap-1">
                  <div className="w-3 h-3 rounded-full bg-gray-200"></div>
                  <div className="w-3 h-3 rounded-full bg-purple-400"></div>
                  <div className="w-3 h-3 rounded-full bg-gray-200"></div>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* App Info */}
        <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
          <h2 className="font-semibold text-lg mb-4">Uygulama Hakkında</h2>
          <div className={`space-y-3 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            {[
              { label: 'Uygulama Adı', value: 'Archis Academy' },
              { label: 'Versiyon', value: '1.0.0' },
              { label: 'Platform', value: 'Rehberlik Takip Sistemi' },
            ].map(({ label, value }) => (
              <div key={label} className={`flex justify-between py-2 border-b ${isDark ? 'border-gray-800' : 'border-gray-100'} last:border-b-0`}>
                <span>{label}</span>
                <span className={isDark ? 'text-white' : 'text-gray-900'}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
