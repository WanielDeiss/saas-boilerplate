// OpenAI Agents SDK types
export interface AgentConfig {
  name: string;
  instructions: string;
  model?: string;
}

// Cost per 1M tokens (in USD) - for usage tracking
export const TOKEN_COSTS: Record<string, { input: number; output: number }> = {
  'gpt-4o': { input: 5.0, output: 15.0 },
  'gpt-4o-mini': { input: 0.15, output: 0.6 },
};

export interface ChatRequest {
  message: string;
  conversationId?: string; // Optional: for persisting conversations
}

export interface ChatResponse {
  message: string;
  conversationId: string;
}
