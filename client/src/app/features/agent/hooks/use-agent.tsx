import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/shared/lib/queryClient';
import { useToast } from '@/shared/hooks/use-toast';
import { useState } from 'react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

interface Session {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export function useAgent() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  // Get sessions
  const sessionsQuery = useQuery({
    queryKey: ['/api/ai/sessions'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/ai/sessions', undefined);
      if (!res.ok) throw new Error('Failed to fetch sessions');
      const data = await res.json();
      return data.sessions as Session[];
    },
  });

  // Get current session messages
  const messagesQuery = useQuery({
    queryKey: ['/api/ai/sessions', currentSessionId],
    queryFn: async () => {
      if (!currentSessionId) return [] as Message[];
      const res = await apiRequest('GET', `/api/ai/sessions/${currentSessionId}`, undefined);
      if (!res.ok) throw new Error('Failed to fetch messages');
      const data = await res.json();
      return data.messages as Message[];
    },
    enabled: !!currentSessionId,
  });

  // Send message
  const sendMessage = useMutation({
    mutationFn: async (message: string) => {
      const res = await apiRequest('POST', '/api/ai/chat', {
        message,
        conversationId: currentSessionId || undefined,
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to send message');
      }
      return res.json();
    },
    onSuccess: (data) => {
      setCurrentSessionId(data.conversationId);
      queryClient.invalidateQueries({ queryKey: ['/api/ai/sessions'] });
      queryClient.invalidateQueries({
        queryKey: ['/api/ai/sessions', data.conversationId],
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Delete session
  const deleteSession = useMutation({
    mutationFn: async (sessionId: string) => {
      const res = await apiRequest('DELETE', `/api/ai/sessions/${sessionId}`, undefined);
      if (!res.ok) throw new Error('Failed to delete session');
      return res.json();
    },
    onSuccess: () => {
      setCurrentSessionId(null);
      queryClient.invalidateQueries({ queryKey: ['/api/ai/sessions'] });
      toast({ title: 'Success', description: 'Session deleted' });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const startNewSession = () => {
    setCurrentSessionId(null);
  };

  return {
    sessions: sessionsQuery.data || [],
    messages: messagesQuery.data || [],
    currentSessionId,
    setCurrentSessionId,
    sendMessage,
    deleteSession,
    startNewSession,
    isLoading: sendMessage.isPending,
    isFetchingSessions: sessionsQuery.isLoading,
    isFetchingMessages: messagesQuery.isLoading,
    sessionsError: sessionsQuery.error,
    messagesError: messagesQuery.error,
    refetchSessions: sessionsQuery.refetch,
    refetchMessages: messagesQuery.refetch,
  };
}
