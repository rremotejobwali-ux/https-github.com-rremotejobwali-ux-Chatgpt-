import React from 'react';
import { Plus, MessageSquare, Trash2, X } from 'lucide-react';
import { ChatSession } from '../types';

interface SidebarProps {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (e: React.MouseEvent, id: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  isOpen,
  onClose
}) => {
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-20 md:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`
        fixed md:static inset-y-0 left-0 z-30
        w-[280px] bg-zinc-950 border-r border-zinc-800 flex flex-col
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        
        {/* New Chat Button */}
        <div className="p-4">
          <div className="flex items-center justify-between mb-2 md:hidden">
            <h2 className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">Menu</h2>
            <button onClick={onClose} className="text-zinc-500 hover:text-white">
              <X size={20} />
            </button>
          </div>
          
          <button
            onClick={() => {
              onNewChat();
              if (window.innerWidth < 768) onClose();
            }}
            className="w-full flex items-center gap-3 px-4 py-3 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg border border-zinc-800 transition-colors text-sm font-medium"
          >
            <Plus size={18} />
            New chat
          </button>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto px-2 py-2">
          <h3 className="px-2 mb-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Today</h3>
          <div className="space-y-1">
            {sessions.map((session) => (
              <div
                key={session.id}
                onClick={() => {
                  onSelectSession(session.id);
                  if (window.innerWidth < 768) onClose();
                }}
                className={`
                  group flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer text-sm transition-colors
                  ${currentSessionId === session.id 
                    ? 'bg-zinc-800 text-white' 
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'}
                `}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <MessageSquare size={16} className="flex-shrink-0" />
                  <span className="truncate max-w-[160px]">
                    {session.title || 'New Conversation'}
                  </span>
                </div>
                
                <button
                  onClick={(e) => onDeleteSession(e, session.id)}
                  className={`
                    p-1 text-zinc-500 hover:text-red-400 rounded opacity-0 group-hover:opacity-100 transition-opacity
                    ${currentSessionId === session.id ? 'opacity-100' : ''}
                  `}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800">
           <div className="flex items-center gap-3 text-sm text-zinc-400">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white font-bold text-xs">
                GP
              </div>
              <div className="flex flex-col">
                <span className="text-zinc-200 font-medium">Guest User</span>
                <span className="text-xs">Free Plan</span>
              </div>
           </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;