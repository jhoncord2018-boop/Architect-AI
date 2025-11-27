import React, { useState, useRef, useEffect } from 'react';
import { Send, Terminal, Menu, X, Sparkles, AlertTriangle } from 'lucide-react';
import { ManifestoPanel } from './components/ManifestoPanel';
import { ChatMessage } from './components/ChatMessage';
import { useBotArchitect } from './hooks/useBotArchitect';

const App: React.FC = () => {
  const { messages, sendMessage, isLoading, error } = useBotArchitect();
  const [inputText, setInputText] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = () => {
    if (!inputText.trim() || isLoading) return;
    sendMessage(inputText);
    setInputText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const checkApiKey = () => {
      if(!process.env.API_KEY) {
          return (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                  <div className="bg-slate-900 border border-red-500 rounded-lg p-6 max-w-md w-full shadow-2xl">
                      <div className="flex items-center gap-3 text-red-500 mb-4">
                          <AlertTriangle size={32} />
                          <h2 className="text-xl font-bold">Missing API Key</h2>
                      </div>
                      <p className="text-slate-300 mb-6">
                          To consult with the Architect, you must provide a valid Google Gemini API key.
                          Please ensure <code className="bg-slate-800 px-1 py-0.5 rounded text-yellow-500">process.env.API_KEY</code> is set in your environment.
                      </p>
                      <button 
                        onClick={() => window.location.reload()}
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded transition-colors"
                      >
                          Reload Application
                      </button>
                  </div>
              </div>
          )
      }
      return null;
  }

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden relative">
      {checkApiKey()}
      
      {/* Mobile Manifesto Overlay */}
      {isMobileMenuOpen && (
        <div className="absolute inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden">
          <div className="absolute left-0 top-0 bottom-0 w-80 bg-slate-900 shadow-xl">
             <div className="p-4 flex justify-end">
                <button onClick={() => setIsMobileMenuOpen(false)} className="text-slate-400 hover:text-white">
                    <X size={24} />
                </button>
             </div>
             <div className="h-full overflow-y-auto pb-20">
                <ManifestoPanel />
             </div>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <ManifestoPanel />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full min-w-0 bg-gradient-to-br from-slate-950 to-slate-900">
        
        {/* Header */}
        <header className="h-16 border-b border-slate-800 flex items-center px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-10 justify-between">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-emerald-900/50 rounded-lg flex items-center justify-center border border-emerald-700/50 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                <Terminal className="text-emerald-400" size={20} />
             </div>
             <div>
                <h1 className="font-bold text-white text-lg tracking-tight">Bot Architect <span className="text-emerald-500">AI</span></h1>
                <p className="text-xs text-slate-500 font-mono">v20.0 • Strict Mode</p>
             </div>
          </div>
          
          <button 
            className="lg:hidden p-2 text-slate-400 hover:text-white"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu size={24} />
          </button>
        </header>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-3xl mx-auto space-y-2">
            
            {/* Empty State / Welcome (Hidden if messages exist) */}
            {messages.length === 0 && !isLoading && (
               <div className="flex flex-col items-center justify-center h-[50vh] text-center text-slate-500 opacity-50">
                  <Sparkles size={48} className="mb-4 text-emerald-500/50" />
                  <p>Initializing Architect Environment...</p>
               </div>
            )}

            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            
            {isLoading && messages.length > 0 && !messages[messages.length - 1].isStreaming && (
                 <div className="flex items-center gap-2 text-slate-500 text-sm ml-14 animate-pulse">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                    Thinking...
                 </div>
            )}
            
            {error && (
                <div className="p-4 bg-red-900/20 border border-red-500/50 rounded-lg text-red-400 text-center text-sm my-4">
                    {error}
                </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 bg-slate-950 border-t border-slate-800">
          <div className="max-w-3xl mx-auto relative">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe your bot idea..."
              className="w-full bg-slate-900 text-slate-200 rounded-xl pl-4 pr-14 py-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 border border-slate-800 shadow-inner resize-none min-h-[60px] max-h-[200px] overflow-hidden"
              rows={1}
              style={{ height: 'auto', minHeight: '60px' }}
              // Auto-resize hack
              onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = 'auto'; 
                  target.style.height = target.scrollHeight + 'px';
              }}
            />
            <button
              onClick={handleSend}
              disabled={!inputText.trim() || isLoading}
              className="absolute right-2 bottom-2.5 p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-emerald-500/20"
            >
              <Send size={20} />
            </button>
          </div>
          <p className="text-center text-xs text-slate-600 mt-2">
            AI can make mistakes. Check architecture before deploying.
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;