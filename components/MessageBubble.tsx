import React from 'react';
import { Message, Role } from '../types';
import { Bot, User, Globe } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === Role.USER;

  // Simple formatter to handle bold text and code blocks from markdown
  // In a production app, use 'react-markdown' or similar.
  const formatContent = (text: string) => {
    if (!text) return null;
    
    return text.split('\n').map((line, i) => {
      // Very basic code block simulation
      if (line.startsWith('```')) {
         return <div key={i} className="my-2 p-2 bg-zinc-900 rounded border border-zinc-700 font-mono text-xs overflow-x-auto text-yellow-500">{line}</div>;
      }
      // Basic bold handling
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <div key={i} className="min-h-[1.5em] break-words">
          {parts.map((part, j) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={j} className="text-white font-bold">{part.slice(2, -2)}</strong>;
            }
            return part;
          })}
        </div>
      );
    });
  };

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-6 group`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`
          flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center 
          ${isUser ? 'bg-blue-600' : 'bg-emerald-600'}
        `}>
          {isUser ? <User size={18} className="text-white" /> : <Bot size={18} className="text-white" />}
        </div>

        {/* Bubble */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <div className={`
            px-5 py-3.5 rounded-2xl shadow-sm text-sm leading-relaxed
            ${isUser 
              ? 'bg-blue-600 text-white rounded-tr-sm' 
              : 'bg-zinc-800 text-zinc-200 border border-zinc-700 rounded-tl-sm'}
          `}>
            {formatContent(message.content)}
            {message.isStreaming && (
              <span className="inline-block w-2 h-4 ml-1 align-middle bg-emerald-400 animate-pulse"></span>
            )}
          </div>

          {/* Sources / Grounding Data */}
          {!isUser && message.sources && message.sources.length > 0 && (
            <div className="mt-2 text-xs w-full">
              <div className="flex items-center gap-1.5 text-zinc-400 mb-1.5 font-medium">
                <Globe size={12} />
                <span>Sources & Accuracy Data</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {message.sources.map((source, idx) => (
                  <a 
                    key={idx} 
                    href={source.uri} 
                    target="_blank" 
                    rel="noreferrer"
                    className="
                      inline-flex items-center gap-1 px-2 py-1 rounded-md 
                      bg-zinc-800 border border-zinc-700 hover:border-zinc-500 
                      hover:text-white text-zinc-400 transition-colors
                      truncate max-w-[200px]
                    "
                  >
                    <span className="truncate">{source.title}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;