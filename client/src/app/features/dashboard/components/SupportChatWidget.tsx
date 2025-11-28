/**
 * Support Chat Widget - DEMO FEATURE
 *
 * Demonstrates RAG (Retrieval-Augmented Generation) pattern with knowledge base.
 *
 * What's Implemented:
 * - Chat UI with message history
 * - Quick question buttons
 * - Mock AI responses
 * - Chat history management
 *
 * What You Need to Add for Production:
 * - Backend API for chat (server/features/support-chat/)
 * - Knowledge base integration (vector database)
 * - Real AI provider connection
 * - Message persistence
 * - Rate limiting
 *
 * See: docs/demos/SUPPORT_CHAT.md for implementation guide (TODO)
 */

import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import { MessageCircle, X, Send, Loader2, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { useSupportChat } from "../hooks/use-support-chat";

export function SupportChatWidget() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, clearHistory, isLoading, isAvailable } = useSupportChat();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const quickQuestions = [
    t("dashboard.howUpgrade"),
    t("dashboard.whatFeaturesPro"),
    t("dashboard.howResetPassword"),
  ];

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    sendMessage(input.trim());
    setInput("");
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          size="icon"
          className="!rounded-full h-14 w-14 shadow-lg hover-elevate active-elevate-2"
          onClick={() => setIsOpen(true)}
          data-testid="button-open-chat"
        >
          <MessageCircle className="h-6 w-6" />
          <span className="sr-only">{t("dashboard.openSupportChat")}</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Card className="w-96 h-[600px] flex flex-col shadow-xl" data-testid="card-chat-widget">
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8 bg-primary">
              <AvatarFallback className="text-primary-foreground text-xs">
                AI
              </AvatarFallback>
            </Avatar>
            <CardTitle className="text-lg">{t("dashboard.supportAssistant")}</CardTitle>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={clearHistory}
              title="Clear history"
              className="hover-elevate active-elevate-2"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              data-testid="button-close-chat"
              className="hover-elevate active-elevate-2"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-0">
          <ScrollArea className="h-full px-4" ref={scrollRef}>
            <div className="space-y-4 pb-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  data-testid={`message-${message.role}`}
                >
                  <div
                    className={`max-w-xs rounded-lg px-4 py-2 ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground ml-auto"
                        : "bg-muted"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-muted rounded-lg px-4 py-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                </div>
              )}
              {messages.length === 1 && !isLoading && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground px-1">{t("dashboard.quickQuestions")}</p>
                  {quickQuestions.map((question, idx) => (
                    <Button
                      key={idx}
                      variant="outline"
                      size="sm"
                      className="w-full justify-start text-left hover-elevate active-elevate-2"
                      onClick={() => sendMessage(question)}
                      data-testid={`button-quick-question-${idx}`}
                    >
                      {question}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
        <CardFooter className="border-t p-4">
          {!isAvailable ? (
            <p className="text-sm text-muted-foreground text-center w-full">
              {t("dashboard.supportUnavailable", "Support chat is currently unavailable. Please check back later.")}
            </p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex w-full gap-2"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t("dashboard.typeMessage")}
                data-testid="input-chat-message"
                disabled={isLoading}
              />
              <Button
                type="submit"
                size="icon"
                data-testid="button-send-message"
                className="hover-elevate active-elevate-2"
                disabled={!input.trim() || isLoading}
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </form>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
