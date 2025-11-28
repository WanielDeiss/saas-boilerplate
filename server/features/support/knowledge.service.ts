import fs from 'fs';
import path from 'path';

interface KnowledgeDocument {
  filename: string;
  content: string;
  title: string;
}

/**
 * Knowledge Base Loader
 * Reads .md files from ./knowledge/ and provides them for RAG
 */
class KnowledgeService {
  private knowledgeBase: KnowledgeDocument[] = [];
  private lastLoaded: Date | null = null;
  private cacheDuration = 5 * 60 * 1000; // 5 minutes

  /**
   * Load all markdown files from knowledge directory
   */
  async loadKnowledge(): Promise<void> {
    const knowledgePath = path.join(import.meta.dirname, 'knowledge');

    if (!fs.existsSync(knowledgePath)) {
      console.warn('[Knowledge] Knowledge directory not found:', knowledgePath);
      this.knowledgeBase = [];
      return;
    }

    const files = fs.readdirSync(knowledgePath).filter((f) => f.endsWith('.md') && f !== 'README.md');

    this.knowledgeBase = files.map((filename) => {
      const filePath = path.join(knowledgePath, filename);
      const content = fs.readFileSync(filePath, 'utf-8');
      const title = this.extractTitle(content) || filename.replace('.md', '');

      return { filename, content, title };
    });

    this.lastLoaded = new Date();
    console.log(`[Knowledge] Loaded ${this.knowledgeBase.length} documents`);
  }

  /**
   * Extract title from markdown (first # heading)
   */
  private extractTitle(content: string): string | null {
    const match = content.match(/^#\s+(.+)$/m);
    return match ? match[1] : null;
  }

  /**
   * Get all knowledge as formatted string for system prompt
   */
  async getKnowledgeContext(): Promise<string> {
    // Reload if cache expired
    if (!this.lastLoaded || Date.now() - this.lastLoaded.getTime() > this.cacheDuration) {
      await this.loadKnowledge();
    }

    if (this.knowledgeBase.length === 0) {
      return 'No knowledge base documents available.';
    }

    const contextParts = this.knowledgeBase.map((doc) => {
      return `--- ${doc.title} ---\n${doc.content}`;
    });

    return contextParts.join('\n\n');
  }

  /**
   * Search knowledge base for relevant documents
   * Simple keyword matching (can be enhanced with embeddings later)
   */
  async searchKnowledge(query: string): Promise<KnowledgeDocument[]> {
    if (!this.lastLoaded || Date.now() - this.lastLoaded.getTime() > this.cacheDuration) {
      await this.loadKnowledge();
    }

    const keywords = query.toLowerCase().split(' ').filter((w) => w.length > 3);

    return this.knowledgeBase.filter((doc) => {
      const content = doc.content.toLowerCase();
      return keywords.some((keyword) => content.includes(keyword));
    });
  }

  /**
   * Get document count
   */
  getDocumentCount(): number {
    return this.knowledgeBase.length;
  }
}

export const knowledgeService = new KnowledgeService();
