import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { apiRequest } from '@/shared/lib/queryClient';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: Date;
}

interface ChatResponse {
  message: string;
  timestamp: string;
}

interface StatusResponse {
  available: boolean;
  model: string;
}

export function useSupportChat() {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: t('dashboard.supportGreeting'),
      timestamp: new Date(),
    },
  ]);

  // Check if chat is available
  const { data: status } = useQuery<StatusResponse>({
    queryKey: ['/api/support/status'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/support/status', undefined);
      if (!res.ok) throw new Error('Failed to check status');
      return res.json();
    },
    retry: false,
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      // Add user message immediately
      const userMessage: Message = {
        role: 'user',
        content: message,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);

      // Prepare conversation history (exclude the greeting)
      const conversationHistory = messages.slice(1).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await apiRequest('POST', '/api/support/chat', {
        message,
        conversationHistory,
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to send message');
      }

      return (await res.json()) as ChatResponse;
    },
    onSuccess: (data) => {
      const assistantMessage: Message = {
        role: 'assistant',
        content: data.message,
        timestamp: new Date(data.timestamp),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    },
    onError: (error: Error) => {
      // Add error message as assistant response
      const errorMessage: Message = {
        role: 'assistant',
        content: t('dashboard.supportError', { error: error.message }),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    },
  });

  const sendMessage = (message: string) => {
    if (message.trim()) {
      sendMessageMutation.mutate(message);
    }
  };

  const clearHistory = () => {
    setMessages([
      {
        role: 'assistant',
        content: t('dashboard.supportGreeting'),
        timestamp: new Date(),
      },
    ]);
  };

  return {
    messages,
    sendMessage,
    clearHistory,
    isLoading: sendMessageMutation.isPending,
    isAvailable: status?.available ?? false,
  };
}
