import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Send } from 'lucide-react';

export default function Messages() {
  const { currentUser, messages, setMessages, users, theme } = useApp();
  const isDark = theme === 'dark';
  const uid = currentUser!.id;

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');

  const contacts = currentUser?.role === 'teacher'
    ? users.filter(u => u.role === 'student')
    : users.filter(u => u.role === 'teacher');

  const getConversation = (otherId: string) => {
    return messages
      .filter(m => (m.senderId === uid && m.receiverId === otherId) || (m.senderId === otherId && m.receiverId === uid))
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  };

  const sendMessage = () => {
    if (!newMessage.trim() || !selectedUserId) return;
    const msg = {
      id: `msg_${Date.now()}`,
      senderId: uid,
      receiverId: selectedUserId,
      content: newMessage,
      timestamp: new Date().toISOString(),
      read: false,
    };
    const updated = messages.map(m => m.senderId === selectedUserId && m.receiverId === uid ? { ...m, read: true } : m);
    setMessages([...updated, msg]);
    setNewMessage('');
  };

  const selectUser = (userId: string) => {
    setSelectedUserId(userId);
    setMessages(messages.map(m => m.senderId === userId && m.receiverId === uid ? { ...m, read: true } : m));
  };

  const getUnread = (otherId: string) => messages.filter(m => m.senderId === otherId && m.receiverId === uid && !m.read).length;
  const getLastMessage = (otherId: string) => {
    const conv = getConversation(otherId);
    return conv[conv.length - 1];
  };

  return (
    <div className={`flex h-full ${isDark ? 'text-white' : 'text-gray-900'}`}>
      {/* Contact List */}
      <div className={`w-72 flex-shrink-0 border-r ${isDark ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-gray-50'} flex flex-col`}>
        <div className={`p-4 border-b ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
          <h2 className="font-bold text-lg">Mesajlar</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {contacts.map(contact => {
            const unread = getUnread(contact.id);
            const lastMsg = getLastMessage(contact.id);
            const isSelected = selectedUserId === contact.id;
            return (
              <button key={contact.id} onClick={() => selectUser(contact.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-opacity-50 transition-colors
                  ${isSelected ? isDark ? 'bg-gray-800' : 'bg-white' : ''}
                  ${isDark ? 'hover:bg-gray-800' : 'hover:bg-white'}`}>
                <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {contact.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-medium truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>{contact.name}</span>
                    {lastMsg && <span className="text-xs text-gray-500">{new Date(lastMsg.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</span>}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs truncate ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      {lastMsg ? lastMsg.content.substring(0, 30) + '...' : 'Henüz mesaj yok'}
                    </span>
                    {unread > 0 && (
                      <span className="bg-purple-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0">{unread}</span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedUserId ? (
          <>
            {/* Header */}
            <div className={`px-5 py-3 border-b ${isDark ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'} flex items-center gap-3`}>
              <div className="w-9 h-9 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold text-sm">
                {contacts.find(c => c.id === selectedUserId)?.name.charAt(0)}
              </div>
              <div>
                <div className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {contacts.find(c => c.id === selectedUserId)?.name}
                </div>
                <div className="text-xs text-green-400">Çevrimiçi</div>
              </div>
            </div>

            {/* Messages */}
            <div className={`flex-1 overflow-y-auto p-5 space-y-3 ${isDark ? 'bg-gray-950' : 'bg-gray-50'}`}>
              {getConversation(selectedUserId).map(msg => {
                const isMe = msg.senderId === uid;
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm
                      ${isMe ? 'bg-purple-600 text-white rounded-br-sm' : isDark ? 'bg-gray-800 text-gray-200 rounded-bl-sm' : 'bg-white text-gray-800 rounded-bl-sm shadow'}`}>
                      <p>{msg.content}</p>
                      <p className={`text-xs mt-1 ${isMe ? 'text-purple-200' : 'text-gray-400'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Input */}
            <div className={`px-5 py-3 border-t ${isDark ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'}`}>
              <div className="flex gap-3">
                <input
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage()}
                  placeholder="Mesaj yaz..."
                  className={`flex-1 ${isDark ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'} border rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-purple-500`}
                />
                <button onClick={sendMessage}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm transition-colors">
                  <Send size={16} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className={`flex-1 flex items-center justify-center ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            <div className="text-center">
              <div className="text-5xl mb-4">💬</div>
              <p>Bir konuşma seçin</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
