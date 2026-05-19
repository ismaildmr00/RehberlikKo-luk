import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { GraduationCap, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const { users, setCurrentUser, setActiveTab } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (userId?: string) => {
    let user;
    if (userId) {
      user = users.find(u => u.id === userId);
    } else {
      user = users.find(u => u.email === email);
    }
    if (user) {
      setCurrentUser(user);
      setActiveTab('dashboard');
    }
  };

  const demoUsers = [
    { id: 'teacher1', name: 'Ayşe Kılıç', email: 'ogretmen@archis.com', role: 'Öğretmen' },
    { id: 'student1', name: 'Elif Yıldız', email: 'elif@example.com', role: 'Öğrenci' },
    { id: 'student2', name: 'Ahmet Kaya', email: 'ahmet@example.com', role: 'Öğrenci' },
    { id: 'student3', name: 'Mert Demir', email: 'mert@example.com', role: 'Öğrenci' },
  ];

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-600 rounded-2xl mb-4">
            <GraduationCap size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Archis Academy</h1>
          <p className="text-gray-400 text-sm mt-1">Rehberlik Takip Sistemi</p>
        </div>

        <div className="bg-gray-900 rounded-2xl p-6 shadow-2xl border border-gray-800">
          <h2 className="text-white font-semibold text-lg mb-1">Giriş Yap</h2>
          <p className="text-gray-400 text-sm mb-6">Öğretmen veya Öğrenci olarak giriş yapın</p>

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">E-posta</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">📧</span>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="E-posta adresinizi girin"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 pl-10 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Şifre</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">🔒</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Şifrenizi girin"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 pl-10 pr-10 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                />
                <button onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button
              onClick={() => handleLogin()}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg transition-colors"
            >
              Giriş Yap
            </button>
          </div>

          <div className="relative mb-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-700"></div>
            </div>
            <div className="relative flex justify-center text-xs text-gray-500">
              <span className="bg-gray-900 px-2">Hızlı Demo Girişi</span>
            </div>
          </div>

          <div className="space-y-2">
            {demoUsers.map(u => (
              <button
                key={u.id}
                onClick={() => handleLogin(u.id)}
                className="w-full flex items-center justify-between px-4 py-3 bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-purple-600 rounded-lg transition-all"
              >
                <div className="text-left">
                  <div className="text-white text-sm font-medium">{u.name}</div>
                  <div className="text-gray-500 text-xs">{u.email}</div>
                </div>
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${u.role === 'Öğretmen' ? 'bg-purple-600 text-white' : 'bg-blue-600 text-white'}`}>
                  {u.role}
                </span>
              </button>
            ))}
          </div>
        </div>

        <p className="text-center text-gray-600 text-xs mt-6">
          © 2026 Archis Academy — Tüm hakları saklıdır
        </p>
      </div>
    </div>
  );
}
