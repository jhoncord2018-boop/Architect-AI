import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Message, Sender } from '../types';
import { Bot, User, Terminal } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isBot = message.sender === Sender.BOT;

  return (
    <div className={`flex w-full mb-6 ${isBot ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] gap-3 ${isBot ? 'flex-row' : 'flex-row-reverse'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border ${
          isBot 
            ? 'bg-emerald-900/30 border-emerald-700 text-emerald-400' 
            : 'bg-blue-900/30 border-blue-700 text-blue-400'
        }`}>
          {isBot ? <Bot size={20} /> : <User size={20} />}
        </div>

        {/* Bubble */}
        <div className={`flex flex-col min-w-0 ${isBot ? 'items-start' : 'items-end'}`}>
          <div className={`px-5 py-3 rounded-2xl border shadow-md relative overflow-hidden ${
             isBot
               ? 'bg-slate-800 border-slate-700 text-slate-100 rounded-tl-none'
               : 'bg-blue-600 border-blue-500 text-white rounded-tr-none'
          }`}>
             {/* Streaming Glitch Effect for active bot message */}
             {message.isStreaming && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-500/10 to-transparent animate-pulse pointer-events-none" />
             )}

            <div className={`prose prose-invert prose-sm max-w-none break-words ${
                isBot ? 'prose-pre:bg-slate-900 prose-pre:border prose-pre:border-slate-600' : 'text-white'
            }`}>
              <ReactMarkdown 
                components={{
                    code({node, className, children, ...props}) {
                        const match = /language-(\w+)/.exec(className || '')
                        return !className?.includes('language-') ? (
                            <code className="bg-black/30 px-1 py-0.5 rounded font-mono text-sm" {...props}>
                                {children}
                            </code>
                        ) : (
                            <code className={className} {...props}>
                                {children}
                            </code>
                        )
                    }
                }}
              >
                {message.text}
              </ReactMarkdown>
            </div>
          </div>
          <span className="text-xs text-slate-500 mt-1 px-1">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};