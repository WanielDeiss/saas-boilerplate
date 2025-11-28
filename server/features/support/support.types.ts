export interface SupportChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: Date;
}

export interface SupportChatRequest {
  message: string;
  conversationHistory?: SupportChatMessage[];
}

export interface SupportChatResponse {
  message: string;
  timestamp: Date;
}

export interface UserContext {
  name: string;
  email: string;
  tier: string;
  joinDate: string;
}
