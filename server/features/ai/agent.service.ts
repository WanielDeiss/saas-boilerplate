import { Agent, run } from '@openai/agents';
import { storage } from '../../shared/storage';

const DEFAULT_INSTRUCTIONS = `You are a helpful AI assistant. You provide clear, concise, and accurate responses.`;

class AgentService {
  private agent: Agent | null = null;
  private isAvailable: boolean;

  constructor() {
    this.isAvailable = !!process.env.OPENAI_API_KEY;

    if (this.isAvailable) {
      this.agent = new Agent({
        name: 'SaaSAssistant',
        instructions: DEFAULT_INSTRUCTIONS,
        model: 'gpt-4o-mini',
      });
      console.log('[AgentService] OpenAI Agents SDK initialized');
    } else {
      console.warn('[AgentService] OPENAI_API_KEY not set - AI agent feature disabled');
    }
  }

  /**
   * Check if AI agent service is available
   */
  checkAvailability(): void {
    if (!this.isAvailable || !this.agent) {
      throw new Error('AI agent feature is not available. Please configure OPENAI_API_KEY.');
    }
  }

  /**
   * Send a message and get a response using OpenAI Agents SDK
   */
  async chat(
    userId: string,
    message: string,
    conversationId?: string
  ): Promise<{ response: string; conversationId: string }> {
    this.checkAvailability();

    // Create or get conversation
    let session;
    if (conversationId) {
      session = await storage.getAgentSession(conversationId);
      if (!session || session.userId !== userId) {
        throw new Error('Session not found or unauthorized');
      }
    } else {
      session = await storage.createAgentSession({
        userId,
        title: message.substring(0, 50) + (message.length > 50 ? '...' : ''),
        provider: 'openai',
        model: 'gpt-4o-mini',
      });
    }

    // Get conversation history
    const history = await storage.getSessionMessages(session.id);

    // Build messages array for context
    const messages: Array<{ role: 'user' | 'assistant'; content: string }> = history.map(
      (msg) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })
    );

    // Add current message
    messages.push({ role: 'user', content: message });

    // Run agent with full context
    const contextString = messages
      .map((m) => `${m.role}: ${m.content}`)
      .join('\n');

    const result = await run(this.agent!, contextString);

    const responseText = result.finalOutput || 'No response generated';

    // Save messages to database
    await storage.addAgentMessage({
      sessionId: session.id,
      role: 'user',
      content: message,
    });

    await storage.addAgentMessage({
      sessionId: session.id,
      role: 'assistant',
      content: responseText,
    });

    // Update session timestamp
    await storage.updateAgentSession(session.id, {});

    return {
      response: responseText,
      conversationId: session.id,
    };
  }

  /**
   * Get user's conversation sessions
   */
  async getSessions(userId: string) {
    return storage.getUserAgentSessions(userId);
  }

  /**
   * Get messages for a session
   */
  async getSessionMessages(userId: string, sessionId: string) {
    const session = await storage.getAgentSession(sessionId);
    if (!session || session.userId !== userId) {
      throw new Error('Session not found or unauthorized');
    }
    return storage.getSessionMessages(sessionId);
  }

  /**
   * Delete a session
   */
  async deleteSession(userId: string, sessionId: string) {
    const session = await storage.getAgentSession(sessionId);
    if (!session || session.userId !== userId) {
      throw new Error('Session not found or unauthorized');
    }
    return storage.deleteAgentSession(sessionId);
  }
}

export const agentService = new AgentService();
