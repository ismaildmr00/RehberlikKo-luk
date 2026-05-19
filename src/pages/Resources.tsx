import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, Download, BookMarked } from 'lucide-react';

export default function Resources() {
  const { currentUser, resources, setResources, getStudents, theme } = useApp();
  const isDark = theme === 'dark';
  const students = getStudents();
  const uid = currentUser!.id;
  const isTeacher = currentUser?.role === 'teacher';

  const [showAddModal, setShowAddModal] = useState(false);
  const [newResource, setNewResource] = useState({
    title: '',
    description: '',
    fileType: 'PDF',
    fileUrl: '',
    sharedWith: [] as string[],
  });

  const displayResources = isTeacher
    ? resources
    : resources.filter(r => r.sharedWith.includes(uid) || r.sharedWith.includes('all') || r.uploadedBy === uid);

  const addResource = () => {
    if (!newResource.title || !newResource.fileUrl) return;
    const r = {
      id: `res_${Date.now()}`,
      uploadedBy: uid,
      title: newResource.title,
      description: newResource.description,
      fileType: newResource.fileType,
      fileUrl: newResource.fileUrl,
      uploadedAt: new Date().toISOString().slice(0, 10),
      sharedWith: isTeacher ? (newResource.sharedWith.length > 0 ? newResource.sharedWith : ['all']) : [uid],
    };
    setResources([...resources, r]);
    setNewResource({ title: '', description: '', fileType: 'PDF', fileUrl: '', sharedWith: [] });
    setShowAddModal(false);
  };

  const deleteResource = (id: string) => setResources(resources.filter(r => r.id !== id));

  const getFileIcon = (fileType: string) => {
    if (fileType === 'PDF') return '📄';
    if (fileType === 'Video') return '🎬';
    if (fileType === 'Görsel') return '🖼️';
    if (fileType === 'Link') return '🔗';
    return '📁';
  };

  const getUploaderName = (id: string) => {
    const u = [...students, ...(currentUser ? [currentUser] : [])].find(u => u.id === id);
    return u?.name || id;
  };

  return (
    <div className={`p-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Kaynaklar</h1>
        <button onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
          <Plus size={16} /> Kaynak Yükle
        </button>
      </div>

      {displayResources.length === 0 ? (
        <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-16 text-center`}>
          <div className="text-5xl mb-4">📁</div>
          <p className={`${isDark ? 'text-gray-500' : 'text-gray-400'} text-sm`}>Henüz kaynak yok.</p>
          <p className={`${isDark ? 'text-gray-600' : 'text-gray-300'} text-xs mt-1`}>İlk kaynağı yüklemek için yukarıdaki butona tıklayın.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {displayResources.map(resource => (
            <div key={resource.id}
              className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border rounded-xl p-5 hover:border-purple-500 transition-colors`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start gap-3">
                  <div className="text-3xl">{getFileIcon(resource.fileType)}</div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm">{resource.title}</h3>
                    {resource.description && <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} mt-0.5`}>{resource.description}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a href={resource.fileUrl} target="_blank" rel="noreferrer"
                    className="text-purple-400 hover:text-purple-300 transition-colors">
                    <Download size={16} />
                  </a>
                  {(isTeacher || resource.uploadedBy === uid) && (
                    <button onClick={() => deleteResource(resource.id)} className="text-gray-600 hover:text-red-400 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
              <div className={`flex items-center justify-between text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                <span>
                  <span className={`px-2 py-0.5 rounded-full ${isDark ? 'bg-gray-800' : 'bg-gray-100'} mr-2`}>{resource.fileType}</span>
                  {getUploaderName(resource.uploadedBy)}
                </span>
                <span>{resource.uploadedAt}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className={`${isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} border rounded-2xl p-6 w-full max-w-md`}>
            <h3 className="font-bold text-lg mb-4">Kaynak Yükle</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Başlık</label>
                <input value={newResource.title} onChange={e => setNewResource({ ...newResource, title: e.target.value })}
                  placeholder="Kaynak başlığı"
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Açıklama</label>
                <input value={newResource.description} onChange={e => setNewResource({ ...newResource, description: e.target.value })}
                  placeholder="Kısa açıklama"
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Dosya Türü</label>
                <select value={newResource.fileType} onChange={e => setNewResource({ ...newResource, fileType: e.target.value })}
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`}>
                  <option value="PDF">PDF</option>
                  <option value="Video">Video</option>
                  <option value="Görsel">Görsel</option>
                  <option value="Link">Link</option>
                  <option value="Diğer">Diğer</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Dosya URL / Link</label>
                <input value={newResource.fileUrl} onChange={e => setNewResource({ ...newResource, fileUrl: e.target.value })}
                  placeholder="https://..."
                  className={`w-full ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg px-3 py-2 text-sm`} />
              </div>
              {isTeacher && (
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Paylaş (boş bırakırsan herkesle)</label>
                  <div className="space-y-1.5 max-h-32 overflow-y-auto">
                    {students.map(s => (
                      <label key={s.id} className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox"
                          checked={newResource.sharedWith.includes(s.id)}
                          onChange={e => {
                            if (e.target.checked) setNewResource({ ...newResource, sharedWith: [...newResource.sharedWith, s.id] });
                            else setNewResource({ ...newResource, sharedWith: newResource.sharedWith.filter(id => id !== s.id) });
                          }}
                          className="accent-purple-600"
                        />
                        <span className="text-sm">{s.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex gap-3">
                <button onClick={() => setShowAddModal(false)} className={`flex-1 py-2 rounded-lg text-sm ${isDark ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}>İptal</button>
                <button onClick={addResource} className="flex-1 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium">Yükle</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
