import OpenAI from 'openai';
import { knowledgeService } from './knowledge.service';
import type { SupportChatMessage, UserContext, SupportChatResponse } from './support.types';

/**
 * Support Chat Service
 * Provides AI-powered support using OpenAI and knowledge base
 */
class SupportChatService {
  private openai: OpenAI | null = null;
  private model: string = 'gpt-4o-mini';
  private maxTokens: number = 1000;

  /**
   * Initialize OpenAI client
   */
  initialize(): void {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      console.warn('[SupportChat] OPENAI_API_KEY not set - support chat disabled');
      return;
    }

    this.openai = new OpenAI({ apiKey });
    console.log('[SupportChat] Initialized with model:', this.model);
  }

  /**
   * Check if service is available
   */
  isAvailable(): boolean {
    return this.openai !== null;
  }

  /**
   * Build system prompt with user context and knowledge
   */
  private async buildSystemPrompt(userContext: UserContext): Promise<string> {
    const knowledge = await knowledgeService.getKnowledgeContext();

    return `You are a helpful customer support assistant for our SaaS platform.

## User Information
- Name: ${userContext.name}
- Email: ${userContext.email}
- Subscription Tier: ${userContext.tier}
- Member Since: ${userContext.joinDate}

## Your Behavior
- Be friendly and professional
- Provide accurate information based on the knowledge base
- If you don't know something, say so and offer to connect them with human support
- Keep responses concise but helpful
- Use the user's name occasionally to personalize responses
- Consider their subscription tier when answering (e.g., feature availability)

## Knowledge Base
Use the following information to answer questions:

${knowledge}

## Important
- Never make up information not in the knowledge base
- If asked about features not in the knowledge base, suggest checking documentation or contacting support
- For billing issues, always recommend the Stripe Customer Portal
- For technical issues beyond your knowledge, offer human support escalation`;
  }

  /**
   * Send message and get response
   */
  async chat(
    message: string,
    userContext: UserContext,
    conversationHistory: SupportChatMessage[] = []
  ): Promise<SupportChatResponse> {
    if (!this.openai) {
      throw new Error('Support chat service not available. Please configure OPENAI_API_KEY.');
    }

    const systemPrompt = await this.buildSystemPrompt(userContext);

    // Build messages array
    const messages: OpenAI.ChatCompletionMessageParam[] = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.map((msg) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
      { role: 'user', content: message },
    ];

    try {
      const completion = await this.openai.chat.completions.create({
        model: this.model,
        messages,
        max_tokens: this.maxTokens,
        temperature: 0.7,
      });

      const responseContent = completion.choices[0]?.message?.content || 'I apologize, but I could not generate a response. Please try again.';

      return {
        message: responseContent,
        timestamp: new Date(),
      };
    } catch (error: any) {
      console.error('[SupportChat] Error:', error.message);

      if (error.code === 'insufficient_quota') {
        throw new Error('AI service quota exceeded. Please contact support.');
      }

      throw new Error('Failed to get AI response. Please try again later.');
    }
  }
}

export const supportChatService = new SupportChatService();
