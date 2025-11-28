/**
 * AI Agent Dashboard - DEMO FEATURE
 *
 * This is a demonstration of multi-provider AI integration patterns.
 *
 * What's Implemented:
 * - UI components for chat interface
 * - Provider selection (OpenAI, Anthropic, Google)
 * - Model selection dropdown
 * - Mock streaming responses
 *
 * What You Need to Add for Production:
 * - Backend API routes (server/features/ai/)
 * - Session persistence (database tables)
 * - Real AI provider integration
 * - Token usage tracking
 * - Rate limiting per subscription tier
 *
 * See: docs/demos/AI_AGENT.md for implementation guide (TODO)
 */

import { useTranslation } from "react-i18next";
import { AIAgentDashboard } from "./AIAgentDashboard";

export default function Agent() {
  const { t } = useTranslation();

  return (
    <>
      <div className="mb-4">
        <h1 className="text-3xl font-semibold mb-2" data-testid="text-agent-title">
          {t("agent.title")}
        </h1>
        <p className="text-muted-foreground">
          {t("agent.subtitle")}
        </p>
      </div>
      <AIAgentDashboard />
    </>
  );
}
