import React, { useState, useRef, useEffect } from 'react';
import { Send, Menu, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { Message, Role, ChatSession, Source } from '../types';
import MessageBubble from './MessageBubble';
import { sendMessageStream } from '../services/geminiService';

interface ChatInterfaceProps {
  currentSession: ChatSession | null;
  onUpdateSession: (updatedSession: ChatSession) => void;
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  currentSession, 
  onUpdateSession, 
  onToggleSidebar,
  isSidebarOpen
}) => {
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentSession?.messages, isGenerating]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'inherit';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSend = async () => {
    if (!input.trim() || !currentSession || isGenerating) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      content: input.trim(),
      timestamp: Date.now(),
    };

    // Optimistically add user message
    const updatedMessages = [...currentSession.messages, userMessage];
    const updatedSession = { ...currentSession, messages: updatedMessages };
    onUpdateSession(updatedSession);
    setInput('');
    setIsGenerating(true);

    // Create placeholder for bot message
    const botMessageId = (Date.now() + 1).toString();
    let botMessageContent = '';
    let botSources: Source[] = [];

    // Add placeholder bot message
    onUpdateSession({
      ...updatedSession,
      messages: [
        ...updatedMessages,
        {
          id: botMessageId,
          role: Role.MODEL,
          content: '',
          timestamp: Date.now(),
          isStreaming: true
        }
      ]
    });

    try {
      const stream = sendMessageStream(updatedMessages, userMessage.content);
      
      for await (const chunk of stream) {
        if (chunk.text) {
          botMessageContent += chunk.text;
        }
        if (chunk.sources) {
          // Merge unique sources
          const newSources = chunk.sources.filter(s => 
            !botSources.some(existing => existing.uri === s.uri)
          );
          botSources = [...botSources, ...newSources];
        }

        // Update the specific message in the session
        onUpdateSession({
          ...currentSession,
          messages: [
            ...updatedMessages,
            {
              id: botMessageId,
              role: Role.MODEL,
              content: botMessageContent,
              timestamp: Date.now(),
              sources: botSources,
              isStreaming: true
            }
          ]
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      // Finalize message (remove streaming flag)
      onUpdateSession({
        ...currentSession,
        messages: [
          ...updatedMessages,
          {
            id: botMessageId,
            role: Role.MODEL,
            content: botMessageContent,
            timestamp: Date.now(),
            sources: botSources,
            isStreaming: false
          }
        ]
      });
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!currentSession) {
    return (
      <div className="flex-1 flex items-center justify-center bg-zinc-900 text-zinc-400">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-emerald-500" />
          <p>Initializing...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full relative bg-zinc-900 overflow-hidden">
      
      {/* Header */}
      <header className="flex items-center px-4 py-3 border-b border-zinc-800 bg-zinc-900/95 backdrop-blur z-10 sticky top-0">
        <button 
          onClick={onToggleSidebar} 
          className="md:hidden p-2 mr-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition-colors"
        >
          <Menu size={20} />
        </button>
        <div className="flex flex-col">
          <h1 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
            Gemini 2.5 Flash <span className="px-1.5 py-0.5 text-[10px] bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-full font-medium">PRO</span>
          </h1>
          <span className="text-xs text-zinc-500">With Grounding & Accuracy Data</span>
        </div>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-32">
        {currentSession.messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-6 animate-in fade-in duration-500">
            <div className="w-16 h-16 bg-zinc-800 rounded-2xl flex items-center justify-center mb-2 shadow-lg shadow-black/20">
              <Sparkles className="w-8 h-8 text-emerald-500" />
            </div>
            <h2 className="text-xl font-medium text-white">How can I help you today?</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl w-full px-4">
              <button onClick={() => setInput("Summarize the latest tech news")} className="p-3 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700/50 hover:border-zinc-600 rounded-xl text-sm text-left transition-all">
                Summarize the latest tech news
              </button>
              <button onClick={() => setInput("Explain quantum computing accurately")} className="p-3 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700/50 hover:border-zinc-600 rounded-xl text-sm text-left transition-all">
                Explain quantum computing accurately
              </button>
              <button onClick={() => setInput("Write a Python script for data analysis")} className="p-3 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700/50 hover:border-zinc-600 rounded-xl text-sm text-left transition-all">
                Write a Python script for data analysis
              </button>
               <button onClick={() => setInput("Who won the 2024 Cricket World Cup?")} className="p-3 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700/50 hover:border-zinc-600 rounded-xl text-sm text-left transition-all">
                Who won the 2024 Cricket World Cup?
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            {currentSession.messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-zinc-900 via-zinc-900 to-transparent pt-10 pb-6 px-4">
        <div className="max-w-3xl mx-auto relative">
          <div className="relative bg-zinc-800 rounded-2xl border border-zinc-700 shadow-xl focus-within:ring-1 focus-within:ring-zinc-600 transition-all">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything..."
              className="w-full bg-transparent text-zinc-100 px-4 py-4 pr-12 rounded-2xl resize-none outline-none max-h-[200px] min-h-[56px] placeholder-zinc-500"
              rows={1}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isGenerating}
              className={`absolute right-2 bottom-2 p-2 rounded-xl transition-all ${
                input.trim() && !isGenerating
                  ? 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-md'
                  : 'bg-zinc-700 text-zinc-500 cursor-not-allowed'
              }`}
            >
              {isGenerating ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Send size={18} />
              )}
            </button>
          </div>
          <p className="text-center text-[10px] text-zinc-500 mt-3">
            Gemini can make mistakes. Consider checking important information.
          </p>
        </div>
      </div>

    </div>
  );
};

export default ChatInterface;