import React from 'react';

export enum Sender {
  USER = 'user',
  BOT = 'bot',
  SYSTEM = 'system'
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  timestamp: Date;
  isStreaming?: boolean;
}

export interface ManifestoItem {
  title: string;
  icon: React.ReactNode;
  rules: string[];
}

export interface ProjectState {
  concept: string;
  platform: string;
  status: string;
}