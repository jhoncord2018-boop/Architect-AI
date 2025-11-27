import { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, Chat, GenerateContentResponse } from '@google/genai';
import { Message, Sender } from '../types';
import { ARCHITECT_SYSTEM_PROMPT } from '../constants';

export const useBotArchitect = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chatSession = useRef<Chat | null>(null);
  const initialized = useRef(false);

  // Initialize Gemini
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      setError("API Key not found. Please set REACT_APP_GEMINI_API_KEY.");
      return;
    }

    try {
      const genAI = new GoogleGenAI({ apiKey });
      chatSession.current = genAI.chats.create({
        model: 'gemini-3-pro-preview', // Using a high-reasoning model for architecture
        config: {
          systemInstruction: ARCHITECT_SYSTEM_PROMPT,
          temperature: 0.7, // Balance between creativity and strictness
        },
      });

      // Trigger the first message from the bot as per protocol
      triggerInitialGreeting();
    } catch (err) {
      console.error("Failed to initialize Gemini:", err);
      setError("Failed to initialize AI. Please check your connection.");
    }
  }, []);

  const triggerInitialGreeting = async () => {
    if (!chatSession.current) return;
    
    setIsLoading(true);
    // Add a placeholder for the stream
    const botMsgId = Date.now().toString();
    setMessages(prev => [
      ...prev,
      { id: botMsgId, text: '', sender: Sender.BOT, timestamp: new Date(), isStreaming: true }
    ]);

    try {
        // We send an empty prompt or a system nudge to start the conversation according to the "Deep Dive" protocol
        const result = await chatSession.current.sendMessageStream({ 
            message: "System: Initialize interaction. Start Briefing Stage 1 immediately." 
        });
        
        await handleStream(result, botMsgId);
    } catch (err) {
        console.error("Error triggering greeting:", err);
        setMessages(prev => prev.filter(m => m.id !== botMsgId));
    } finally {
        setIsLoading(false);
    }
  };

  const sendMessage = async (text: string) => {
    if (!chatSession.current || !text.trim()) return;

    // Add User Message
    const userMsg: Message = {
      id: Date.now().toString(),
      text,
      sender: Sender.USER,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setError(null);

    // Add Bot Placeholder
    const botMsgId = (Date.now() + 1).toString();
    setMessages(prev => [
      ...prev,
      { id: botMsgId, text: '', sender: Sender.BOT, timestamp: new Date(), isStreaming: true }
    ]);

    try {
      const result = await chatSession.current.sendMessageStream({ message: text });
      await handleStream(result, botMsgId);
    } catch (err) {
      console.error("Chat error:", err);
      setError("Failed to send message. Please try again.");
      setMessages(prev => prev.filter(m => m.id !== botMsgId)); // Remove failed placeholder
    } finally {
      setIsLoading(false);
    }
  };

  const handleStream = async (result: AsyncIterable<GenerateContentResponse>, msgId: string) => {
    let fullText = '';
    
    for await (const chunk of result) {
      const chunkText = chunk.text;
      if (chunkText) {
        fullText += chunkText;
        setMessages(prev => 
          prev.map(msg => 
            msg.id === msgId 
              ? { ...msg, text: fullText } 
              : msg
          )
        );
      }
    }
    
    // Finalize
    setMessages(prev => 
        prev.map(msg => 
          msg.id === msgId 
            ? { ...msg, isStreaming: false } 
            : msg
        )
      );
  };

  return {
    messages,
    sendMessage,
    isLoading,
    error
  };
};