import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ChevronLeft, ChevronRight, Plus, Trash2, Users } from 'lucide-react';

const DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
const SHORT_DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

function getMonday(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export default function Program() {
  const { currentUser, programTasks, setProgramTasks, assignments, setAssignments, getStudents, theme } = useApp();
  const isDark = theme === 'dark';
  const isTeacher = currentUser?.role === 'teacher';
  const students = getStudents();

  const [viewMode, setViewMode] = useState<'weekly' | 'monthly'>('weekly');
  const [currentWeekStart, setCurrentWeekStart] = useState(getMonday(new Date()));
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [addingDayIndex, setAddingDayIndex] = useState<number | null>(null);
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskStudentIds, setNewTaskStudentIds] = useState<string[]>([]);
  const [isExamTask, setIsExamTask] = useState(false);
  const [examTaskType, setExamTaskType] = useState<'TYT' | 'AYT'>('TYT');

  const filterStudentId = isTeacher ? (selectedStudentIds.length === 1 ? selectedStudentIds[0] : '') : currentUser!.id;

  const weekDates = Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i));
  const weekLabel = `${weekDates[0].getDate()} ${MONTHS[weekDates[0].getMonth()]} haftası`;

  const prevWeek = () => setCurrentWeekStart(addDays(currentWeekStart, -7));
  const nextWeek = () => setCurrentWeekStart(addDays(currentWeekStart, 7));

  const getTasksForDay = (dayIndex: number, weekDate?: Date) => {
    const wDate = weekDate || currentWeekStart;
    return programTasks.filter(t => {
      if (t.dayOfWeek !== dayIndex) return false;
      if (t.weekDate !== formatDate(wDate)) return false;
      if (filterStudentId && !t.studentIds.includes(filterStudentId)) return false;
      return true;
    });
  };

  const addTask = (dayIndex: number) => {
    if (!newTaskText.trim()) return;
    const sIds = isTeacher ? (newTaskStudentIds.length > 0 ? newTaskStudentIds : students.map(s => s.id)) : [currentUser!.id];
    const weekDateStr = formatDate(currentWeekStart);
    const task = {
      id: `pt_${Date.now()}`,
      text: newTaskText,
      studentIds: sIds,
      dayOfWeek: dayIndex,
      weekDate: weekDateStr,
      completed: false,
      completedBy: [],
      isExam: isExamTask,
      examType: isExamTask ? examTaskType : undefined,
    };
    setProgramTasks([...programTasks, task]);

    // Also create assignment
    const newAssignment = {
      id: `a_${Date.now()}`,
      title: newTaskText,
      studentIds: sIds,
      createdAt: new Date().toISOString().slice(0, 10),
      completedBy: [],
      fromProgram: true,
      dayOfWeek: dayIndex,
      examAssignment: isExamTask,
      examType: isExamTask ? examTaskType : undefined,
    };
    setAssignments([...assignments, newAssignment]);

    setNewTaskText('');
    setNewTaskStudentIds([]);
    setAddingDayIndex(null);
    setIsExamTask(false);
  };

  const deleteTask = (taskId: string) => {
    setProgramTasks(programTasks.filter(t => t.id !== taskId));
  };

  // Monthly view: get all tasks for the month
  const getMonthlyTasks = () => {
    return programTasks.filter(t => {
      const d = new Date(t.weekDate);
      if (d.getFullYear() !== selectedYear || d.getMonth() !== selectedMonth) return false;
      if (filterStudentId && !t.studentIds.includes(filterStudentId)) return false;
      return true;
    });
  };

  const monthlyTasksByDay: Record<string, typeof programTasks> = {};
  if (viewMode === 'monthly') {
    getMonthlyTasks().forEach(task => {
      const taskDate = addDays(new Date(task.weekDate), task.dayOfWeek);
      const key = formatDate(taskDate);
      if (!monthlyTasksByDay[key]) monthlyTasksByDay[key] = [];
      monthlyTasksByDay[key].push(task);
    });
  }

  const today = formatDate(new Date());

  return (
    <div className={`p-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Program</h1>
        <div className="flex items-center gap-3 flex-wrap">
          {/* Student Filter Chips (teacher only) */}
          {isTeacher && students.map(s => (
            <button key={s.id}
              onClick={() => {
                if (selectedStudentIds.includes(s.id)) setSelectedStudentIds(selectedStudentIds.filter(id => id !== s.id));
                else setSelectedStudentIds([...selectedStudentIds, s.id]);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors
                ${selectedStudentIds.includes(s.id)
                  ? 'bg-purple-600 border-purple-600 text-white'
                  : isDark ? 'border-gray-700 text-gray-400 hover:border-gray-500' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
              {s.name}
            </button>
          ))}
          <button onClick={() => setViewMode('weekly')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${viewMode === 'weekly' ? 'bg-purple-600 text-white' : isDark ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>
            Haftalık
          </button>
          <button onClick={() => setViewMode('monthly')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${viewMode === 'monthly' ? 'bg-purple-600 text-white' : isDark ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>
            Aylık
          </button>
        </div>
      </div>

      {viewMode === 'weekly' ? (
        <>
          {/* Week Navigation */}
          <div className="flex items-center gap-4 mb-6">
            <select
              value={`${selectedYear}-${selectedMonth}`}
              onChange={e => {
                const [y, m] = e.target.value.split('-').map(Number);
                setSelectedYear(y); setSelectedMonth(m);
                const d = new Date(y, m, 1);
                setCurrentWeekStart(getMonday(d));
              }}
              className={`${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`}
            >
              {MONTHS.map((m, i) => (
                <option key={i} value={`${selectedYear}-${i}`}>{m} {selectedYear}</option>
              ))}
            </select>
            <button onClick={prevWeek} className={`p-2 rounded-lg ${isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}><ChevronLeft size={16} /></button>
            <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{weekLabel}</span>
            <button onClick={nextWeek} className={`p-2 rounded-lg ${isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}><ChevronRight size={16} /></button>
          </div>

          {/* Week Grid */}
          <div className="grid grid-cols-7 gap-3">
            {weekDates.map((date, dayIndex) => {
              const isToday = formatDate(date) === today;
              const tasks = getTasksForDay(dayIndex);
              return (
                <div key={dayIndex}
                  className={`rounded-xl border min-h-48 flex flex-col
                    ${isToday ? 'border-purple-500' : isDark ? 'border-gray-800' : 'border-gray-200'}
                    ${isDark ? 'bg-gray-900' : 'bg-white'}
                    ${isToday ? isDark ? 'bg-purple-900/20' : 'bg-purple-50' : ''}`}>
                  <div className={`px-3 py-2 border-b ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>
                    <div className={`font-semibold text-sm ${isToday ? 'text-purple-400' : isDark ? 'text-white' : 'text-gray-800'}`}>{DAYS[dayIndex]}</div>
                    <div className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{date.getDate()} {SHORT_DAYS[date.getMonth()]}</div>
                  </div>
                  <div className="flex-1 p-2 space-y-2">
                    {tasks.map(task => {
                      const names = students.filter(s => task.studentIds.includes(s.id)).map(s => s.name.split(' ')[0]);
                      return (
                        <div key={task.id} className={`rounded-lg p-2 text-xs relative group ${isDark ? 'bg-gray-800' : 'bg-gray-50'} ${task.isExam ? 'border-l-2 border-orange-400' : 'border-l-2 border-purple-400'}`}>
                          <div className={`font-medium ${isDark ? 'text-white' : 'text-gray-800'} pr-4`}>{task.text}</div>
                          {task.isExam && task.examType && (
                            <span className={`text-xs px-1 py-0.5 rounded ${task.examType === 'TYT' ? 'bg-blue-600' : 'bg-orange-500'} text-white`}>{task.examType}</span>
                          )}
                          <div className="text-gray-500 mt-0.5">{names.join(', ')}</div>
                          {isTeacher && (
                            <button onClick={() => deleteTask(task.id)}
                              className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 transition-opacity">
                              <Trash2 size={10} />
                            </button>
                          )}
                        </div>
                      );
                    })}

                    {/* Add Task */}
                    {addingDayIndex === dayIndex ? (
                      <div className={`rounded-lg p-2 ${isDark ? 'bg-gray-800' : 'bg-gray-50'} space-y-2`}>
                        <input
                          autoFocus
                          value={newTaskText}
                          onChange={e => setNewTaskText(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') addTask(dayIndex); if (e.key === 'Escape') setAddingDayIndex(null); }}
                          placeholder="Görev yaz..."
                          className={`w-full text-xs bg-transparent border-b ${isDark ? 'border-gray-700 text-white placeholder-gray-600' : 'border-gray-300 text-gray-800 placeholder-gray-400'} outline-none pb-1`}
                        />
                        <div className="flex items-center gap-1">
                          <input type="checkbox" id={`exam_${dayIndex}`} checked={isExamTask} onChange={e => setIsExamTask(e.target.checked)} className="accent-purple-600" />
                          <label htmlFor={`exam_${dayIndex}`} className="text-xs text-gray-500">Deneme</label>
                          {isExamTask && (
                            <select value={examTaskType} onChange={e => setExamTaskType(e.target.value as 'TYT' | 'AYT')}
                              className={`ml-1 text-xs ${isDark ? 'bg-gray-700 text-white' : 'bg-white text-gray-800'} rounded px-1`}>
                              <option value="TYT">TYT</option>
                              <option value="AYT">AYT</option>
                            </select>
                          )}
                        </div>
                        {isTeacher && (
                          <div className="space-y-1 max-h-20 overflow-y-auto">
                            {students.map(s => (
                              <label key={s.id} className="flex items-center gap-1 cursor-pointer">
                                <input type="checkbox"
                                  checked={newTaskStudentIds.includes(s.id)}
                                  onChange={e => {
                                    if (e.target.checked) setNewTaskStudentIds([...newTaskStudentIds, s.id]);
                                    else setNewTaskStudentIds(newTaskStudentIds.filter(id => id !== s.id));
                                  }}
                                  className="accent-purple-600 w-3 h-3"
                                />
                                <span className="text-xs text-gray-400">{s.name.split(' ')[0]}</span>
                              </label>
                            ))}
                          </div>
                        )}
                        <div className="flex gap-1">
                          <button onClick={() => addTask(dayIndex)} className="flex-1 text-xs bg-purple-600 text-white py-1 rounded">Ekle</button>
                          <button onClick={() => setAddingDayIndex(null)} className={`flex-1 text-xs py-1 rounded ${isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-600'}`}>İptal</button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setAddingDayIndex(dayIndex)}
                        className={`w-full text-xs py-1.5 rounded-lg border border-dashed transition-colors
                          ${isDark ? 'border-gray-700 text-gray-600 hover:border-gray-500 hover:text-gray-400' : 'border-gray-300 text-gray-400 hover:border-gray-400 hover:text-gray-600'}`}>
                        + Görev ekle
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        /* Monthly View */
        <>
          <div className="flex items-center gap-4 mb-6">
            <button onClick={() => {
              let m = selectedMonth - 1;
              let y = selectedYear;
              if (m < 0) { m = 11; y--; }
              setSelectedMonth(m); setSelectedYear(y);
            }} className={`p-2 rounded-lg ${isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}><ChevronLeft size={16} /></button>
            <span className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{MONTHS[selectedMonth]} {selectedYear}</span>
            <button onClick={() => {
              let m = selectedMonth + 1;
              let y = selectedYear;
              if (m > 11) { m = 0; y++; }
              setSelectedMonth(m); setSelectedYear(y);
            }} className={`p-2 rounded-lg ${isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}><ChevronRight size={16} /></button>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {DAYS.map(d => (
              <div key={d} className={`text-center text-xs font-medium pb-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{d.slice(0, 3)}</div>
            ))}
            {(() => {
              const firstDay = new Date(selectedYear, selectedMonth, 1);
              const startDayOfWeek = (firstDay.getDay() + 6) % 7;
              const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
              const cells = [];
              for (let i = 0; i < startDayOfWeek; i++) {
                cells.push(<div key={`empty_${i}`} />);
              }
              for (let day = 1; day <= daysInMonth; day++) {
                const date = new Date(selectedYear, selectedMonth, day);
                const dateStr = formatDate(date);
                const isToday = dateStr === today;
                const tasks = monthlyTasksByDay[dateStr] || [];
                cells.push(
                  <div key={day}
                    className={`rounded-lg p-2 min-h-16 border
                      ${isToday ? 'border-purple-500' : isDark ? 'border-gray-800' : 'border-gray-200'}
                      ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
                    <div className={`text-xs font-semibold mb-1 ${isToday ? 'text-purple-400' : isDark ? 'text-gray-300' : 'text-gray-700'}`}>{day}</div>
                    <div className="space-y-0.5">
                      {tasks.slice(0, 3).map(task => (
                        <div key={task.id}
                          className={`text-xs truncate rounded px-1 py-0.5 ${task.isExam ? 'bg-orange-500/20 text-orange-300' : 'bg-purple-500/20 text-purple-300'}`}>
                          {task.text}
                        </div>
                      ))}
                      {tasks.length > 3 && <div className="text-xs text-gray-500">+{tasks.length - 3} daha</div>}
                    </div>
                  </div>
                );
              }
              return cells;
            })()}
          </div>
        </>
      )}
    </div>
  );
}
