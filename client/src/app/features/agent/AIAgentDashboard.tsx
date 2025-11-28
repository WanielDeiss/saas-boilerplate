import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Textarea } from '@/shared/components/ui/textarea';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Badge } from '@/shared/components/ui/badge';
import { Sheet, SheetContent, SheetTrigger } from '@/shared/components/ui/sheet';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { EmptyState } from '@/shared/components/ui/empty-state';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/shared/components/ui/alert-dialog';
import { Send, Sparkles, Trash2, Plus, Loader2, MessageSquare, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAgent } from './hooks/use-agent';

export function AIAgentDashboard() {
  const { t } = useTranslation();
  const [input, setInput] = useState('');
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    sessions,
    messages,
    currentSessionId,
    setCurrentSessionId,
    sendMessage,
    deleteSession,
    startNewSession,
    isLoading,
    isFetchingSessions,
    isFetchingMessages,
    sessionsError,
    messagesError,
    refetchSessions,
    refetchMessages,
  } = useAgent();

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    sendMessage.mutate(input);
    setInput('');
  };

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Get current session title
  const currentSession = sessions.find((s) => s.id === currentSessionId);

  // Sessions sidebar content (reusable for desktop and mobile)
  const SessionsSidebar = () => (
    <>
      <CardHeader className="flex-none flex flex-row items-center justify-between p-6 border-b">
        <CardTitle className="text-lg font-semibold">{t('agent.sessions', 'Sessions')}</CardTitle>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            startNewSession();
            setShowMobileSidebar(false);
          }}
          aria-label={t('agent.newSession', 'Start new session')}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </CardHeader>
      <ScrollArea className="flex-1 h-0">
        <CardContent className="space-y-3 p-4">
          {isFetchingSessions ? (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : sessionsError ? (
            <div className="py-8">
              <EmptyState
                icon={AlertCircle}
                title={t('agent.sessionsError', 'Failed to Load Sessions')}
                description={t(
                  'agent.sessionsErrorDesc',
                  "We couldn't load your conversations. Please try again."
                )}
                action={{
                  label: t('common.retry', 'Retry'),
                  onClick: () => refetchSessions(),
                }}
              />
            </div>
          ) : sessions.length === 0 ? (
            <div className="py-8">
              <EmptyState
                icon={MessageSquare}
                title={t('agent.noSessionsTitle', 'No Conversations Yet')}
                description={t(
                  'agent.noSessionsDesc',
                  'Start chatting to create your first conversation. Each conversation is automatically saved.'
                )}
                className="py-4"
              />
            </div>
          ) : (
            sessions.map((session) => (
              <button
                key={session.id}
                type="button"
                className={`w-full text-left p-3 min-h-[44px] rounded-lg transition-colors flex justify-between items-center ${
                  currentSessionId === session.id
                    ? 'bg-accent text-accent-foreground'
                    : 'hover:bg-muted focus-visible:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                }`}
                onClick={() => {
                  setCurrentSessionId(session.id);
                  setShowMobileSidebar(false);
                }}
                aria-current={currentSessionId === session.id ? 'page' : undefined}
              >
                <span className="text-sm truncate flex-1">{session.title}</span>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-9 w-9 sm:h-8 sm:w-8 p-0 opacity-50 hover:opacity-100 shrink-0"
                      aria-label={t('agent.deleteSession', 'Delete session')}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        {t('agent.deleteConfirmTitle')}
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        {t('agent.deleteConfirmDesc')}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => deleteSession.mutate(session.id)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        {t('common.delete', 'Delete')}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </button>
            ))
          )}
        </CardContent>
      </ScrollArea>
    </>
  );

  return (
    <div className="flex gap-6 h-[calc(100vh-16rem)] min-h-[500px]">
      {/* Skip to chat link for keyboard users */}
      <a
        href="#message-input"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md"
      >
        {t('agent.skipToChat', 'Skip to message input')}
      </a>

      {/* Mobile Sessions Drawer */}
      <Sheet open={showMobileSidebar} onOpenChange={setShowMobileSidebar}>
        <SheetTrigger asChild className="lg:hidden fixed bottom-4 left-4 z-50">
          <Button variant="outline" size="icon" aria-label={t('agent.openSessions', 'Open sessions')}>
            <MessageSquare className="h-4 w-4" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-80 p-0">
          <Card className="flex flex-col h-full overflow-hidden border-0 shadow-none">
            <SessionsSidebar />
          </Card>
        </SheetContent>
      </Sheet>

      {/* Desktop Sessions Sidebar - Collapsible */}
      <div
        className={`hidden lg:block transition-all duration-300 ease-in-out relative ${
          isSidebarCollapsed ? 'w-12' : 'w-80'
        }`}
      >
        <Card className="flex flex-col h-full overflow-hidden">
          {!isSidebarCollapsed && <SessionsSidebar />}

          {/* Collapsed View - Show Icons Only */}
          {isSidebarCollapsed && (
            <div className="flex flex-col items-center gap-4 p-4 pt-6">
              <Button
                variant="outline"
                size="icon"
                onClick={() => {
                  startNewSession();
                  setIsSidebarCollapsed(false);
                }}
                aria-label={t('agent.newSession', 'Start new session')}
                className="h-10 w-10"
              >
                <Plus className="h-4 w-4" />
              </Button>
              <div className="flex-1 flex flex-col gap-2 w-full items-center overflow-y-auto">
                {sessions.slice(0, 5).map((session) => (
                  <Button
                    key={session.id}
                    variant={currentSessionId === session.id ? 'default' : 'ghost'}
                    size="icon"
                    onClick={() => {
                      setCurrentSessionId(session.id);
                      setIsSidebarCollapsed(false);
                    }}
                    className="h-10 w-10 shrink-0"
                    aria-label={session.title}
                  >
                    <MessageSquare className="h-4 w-4" />
                  </Button>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Collapse/Expand Button - Edge Tab */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 h-10 w-6 rounded-r-md rounded-l-none bg-card border border-l-0 hover:bg-accent shadow-sm transition-colors"
          aria-label={
            isSidebarCollapsed
              ? t('agent.expandSidebar', 'Expand sidebar')
              : t('agent.collapseSidebar', 'Collapse sidebar')
          }
        >
          {isSidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Chat area - Takes remaining space */}
      <Card className="flex flex-col h-full overflow-hidden flex-1">
        <CardHeader className="flex-none border-b p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1 flex-1">
              <CardTitle className="text-2xl font-semibold">
                {currentSession?.title || t('agent.newChat', 'New Chat')}
              </CardTitle>
              <Badge variant="secondary" className="w-fit">
                OpenAI Agents SDK
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={startNewSession}
              aria-label={t('agent.newSession', 'Start new session')}
              className="lg:hidden"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col p-0 overflow-hidden min-h-0">
          <ScrollArea className="flex-1 h-0 px-4" aria-live="polite" aria-atomic="false">
            <div className="space-y-4 pb-4 pt-4" role="log" aria-label={t('agent.chatLog', 'Chat conversation')}>
              {isFetchingMessages ? (
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <Skeleton className="h-16 w-3/4 rounded-lg" />
                  </div>
                  <div className="flex justify-start">
                    <Skeleton className="h-20 w-4/5 rounded-lg" />
                  </div>
                </div>
              ) : messagesError ? (
                <div className="h-48 sm:h-64">
                  <EmptyState
                    icon={AlertCircle}
                    title={t('agent.messagesError', 'Failed to Load Messages')}
                    description={t(
                      'agent.messagesErrorDesc',
                      "We couldn't load the conversation. Please try again."
                    )}
                    action={{
                      label: t('common.retry', 'Retry'),
                      onClick: () => refetchMessages(),
                    }}
                  />
                </div>
              ) : messages.length === 0 ? (
                <div className="h-48 sm:h-64">
                  <EmptyState
                    icon={Sparkles}
                    title={t('agent.emptyTitle', 'Ready to Chat')}
                    description={t(
                      'agent.emptyDescription',
                      'Start a conversation with your AI agent. Ask questions, get insights, and explore ideas.'
                    )}
                    action={{
                      label: t('agent.startChat', 'Start Conversation'),
                      onClick: () => document.getElementById('message-input')?.focus(),
                    }}
                  />
                </div>
              ) : (
                <>
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      data-testid={`message-${message.role}`}
                    >
                      <div
                        className={`max-w-md rounded-lg px-4 py-3 ${
                          message.role === 'user'
                            ? 'bg-primary text-primary-foreground ml-auto'
                            : 'bg-muted'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        <span className="text-xs opacity-70 mt-1 block">
                          {new Date(message.createdAt).toLocaleTimeString(undefined, {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </>
              )}
              {isLoading && (
                <div className="flex justify-start" role="status" aria-live="polite">
                  <div className="bg-muted rounded-lg px-4 py-3 flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm text-muted-foreground">
                      {t('agent.thinking', 'Thinking...')}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
          <div className="flex-none border-t p-4 bg-background">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex gap-4"
              aria-label={t('agent.messageForm', 'Send message form')}
            >
              <label htmlFor="message-input" className="sr-only">
                {t('agent.inputLabel', 'Type your message')}
              </label>
              <Textarea
                id="message-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('agent.inputPlaceholder', 'Type your message...')}
                disabled={isLoading}
                className="min-h-[44px] max-h-32 resize-none sm:min-h-[36px]"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                data-testid="input-agent-message"
                aria-describedby="message-hint"
              />
              <span id="message-hint" className="sr-only">
                {t('agent.inputHint', 'Press Enter to send, Shift+Enter for new line')}
              </span>
              <Button
                type="submit"
                disabled={isLoading || !input.trim()}
                data-testid="button-send-agent-message"
                className="hover-elevate active-elevate-2 shrink-0"
                aria-label={t('agent.sendMessage', 'Send message')}
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
