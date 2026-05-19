import { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Play, Square, RotateCcw } from 'lucide-react';

const TYT_SUBJECTS = ['Türkçe', 'Matematik', 'Geometri', 'Tarih', 'Coğrafya', 'Fizik', 'Kimya', 'Biyoloji', 'Din Kültürü', 'Felsefe'];
const AYT_SUBJECTS = ['Matematik', 'Geometri', 'Fizik', 'Kimya', 'Biyoloji', 'Edebiyat', 'Tarih', 'Coğrafya'];
const BRANCH_SUBJECTS = ['Türkçe', 'Matematik', 'Geometri', 'Tarih', 'Coğrafya', 'Fizik', 'Kimya', 'Biyoloji', 'Felsefe', 'Din Kültürü', 'Edebiyat'];

function formatTime(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function StudyTracker() {
  const { currentUser, studySessions, setStudySessions, theme } = useApp();
  const isDark = theme === 'dark';
  const sid = currentUser!.id;

  const [examType, setExamType] = useState<'TYT' | 'AYT' | 'Branş'>('TYT');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [branchSubject, setBranchSubject] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = Date.now() - elapsed * 1000;
      intervalRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isRunning]);

  const handleStart = () => {
    if (!selectedSubject) return;
    setIsRunning(true);
  };

  const handleStop = () => {
    setIsRunning(false);
    if (elapsed > 0 && selectedSubject) {
      const session = {
        id: `ss_${Date.now()}`,
        studentId: sid,
        subject: selectedSubject,
        examType: examType,
        branchSubject: examType === 'Branş' ? branchSubject : undefined,
        duration: elapsed,
        date: new Date().toISOString().slice(0, 10),
      };
      setStudySessions([...studySessions, session]);
    }
    setElapsed(0);
  };

  const handleReset = () => {
    setIsRunning(false);
    setElapsed(0);
  };

  const mySessions = studySessions.filter(s => s.studentId === sid);
  const totalDuration = mySessions.reduce((sum, s) => sum + s.duration, 0);
  const todaySessions = mySessions.filter(s => s.date === new Date().toISOString().slice(0, 10));
  const todayDuration = todaySessions.reduce((sum, s) => sum + s.duration, 0);

  // Duration by subject
  const bySubject: Record<string, number> = {};
  mySessions.forEach(s => {
    const key = examType === 'Branş' ? `${s.subject} (Branş - ${s.branchSubject || ''})` : s.subject;
    bySubject[key] = (bySubject[key] || 0) + s.duration;
  });

  const subjects = examType === 'TYT' ? TYT_SUBJECTS : examType === 'AYT' ? AYT_SUBJECTS : BRANCH_SUBJECTS;

  return (
    <div className={`p-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
      <h1 className="text-2xl font-bold mb-6">Çalışma Takibi</h1>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Toplam Çalışma', value: formatTime(totalDuration), color: 'text-purple-400' },
          { label: 'Bugün', value: formatTime(todayDuration), color: 'text-green-400' },
          { label: 'Toplam Oturum', value: mySessions.length, color: 'text-blue-400' },
          { label: 'Bugün Oturum', value: todaySessions.length, color: 'text-orange-400' },
        ].map((s, i) => (
          <div key={i} className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-4 text-center`}>
            <div className={`text-xl font-bold font-mono ${s.color}`}>{s.value}</div>
            <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} mt-1`}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Stopwatch */}
        <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-5`}>
          <h3 className="font-semibold mb-4">⏱ Kronometre</h3>

          {/* Exam Type */}
          <div className="flex gap-2 mb-4">
            {(['TYT', 'AYT', 'Branş'] as const).map(type => (
              <button key={type} onClick={() => { setExamType(type); setSelectedSubject(''); }}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors
                  ${examType === type ? 'bg-purple-600 text-white' : isDark ? 'bg-gray-800 text-gray-400 hover:bg-gray-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {type === 'Branş' ? 'Branş Denemesi' : type}
              </button>
            ))}
          </div>

          {/* Subject Selection */}
          <select
            value={selectedSubject}
            onChange={e => setSelectedSubject(e.target.value)}
            className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm mb-3`}
          >
            <option value="">Ders seçin</option>
            {subjects.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          {/* Branch Subject (for Branş mode) */}
          {examType === 'Branş' && (
            <select
              value={branchSubject}
              onChange={e => setBranchSubject(e.target.value)}
              className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm mb-3`}
            >
              <option value="">Branş dersi seçin</option>
              {BRANCH_SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          )}

          {/* Timer Display */}
          <div className={`${isDark ? 'bg-gray-800' : 'bg-gray-50'} rounded-xl p-6 text-center mb-4`}>
            <div className={`text-4xl font-mono font-bold tracking-widest ${isRunning ? 'text-purple-400' : isDark ? 'text-white' : 'text-gray-800'}`}>
              {formatTime(elapsed)}
            </div>
          </div>

          {/* Controls */}
          <div className="flex gap-3">
            {!isRunning ? (
              <button onClick={handleStart} disabled={!selectedSubject}
                className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-2.5 rounded-lg font-medium text-sm">
                <Play size={16} /> Başlat
              </button>
            ) : (
              <button onClick={handleStop}
                className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-lg font-medium text-sm">
                <Square size={16} /> Bitir & Kaydet
              </button>
            )}
            <button onClick={handleReset}
              className={`px-4 py-2.5 rounded-lg ${isDark ? 'bg-gray-800 hover:bg-gray-700 text-gray-400' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}>
              <RotateCcw size={16} />
            </button>
          </div>
        </div>

        {/* Subject Stats */}
        <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-5`}>
          <h3 className="font-semibold mb-4">📊 Derse Göre Süre</h3>
          {Object.keys(bySubject).length === 0 ? (
            <div className={`text-center py-8 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
              <div className="text-3xl mb-2">📚</div>
              <p className="text-sm">Henüz çalışma oturumu yok.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {Object.entries(bySubject)
                .sort(([, a], [, b]) => b - a)
                .map(([subject, duration]) => {
                  const pct = Math.round((duration / totalDuration) * 100);
                  return (
                    <div key={subject}>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{subject}</span>
                        <span className={`font-mono ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{formatTime(duration)}</span>
                      </div>
                      <div className={`h-2 rounded-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                        <div className="h-2 rounded-full bg-purple-500" style={{ width: `${pct}%` }}></div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Sessions */}
      <div className={`mt-6 ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-5`}>
        <h3 className="font-semibold mb-4">Son Oturumlar</h3>
        {mySessions.length === 0 ? (
          <div className={`text-center py-8 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            <p className="text-sm">Henüz çalışma oturumu yok.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {[...mySessions].reverse().slice(0, 10).map(s => (
              <div key={s.id} className={`flex items-center gap-4 px-4 py-2.5 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${s.examType === 'TYT' ? 'bg-blue-600 text-white' : s.examType === 'AYT' ? 'bg-orange-500 text-white' : 'bg-green-600 text-white'}`}>
                  {s.examType}
                </span>
                <span className="text-sm flex-1">{s.subject}{s.branchSubject ? ` - ${s.branchSubject}` : ''}</span>
                <span className={`text-xs font-mono ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{formatTime(s.duration)}</span>
                <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{s.date}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
