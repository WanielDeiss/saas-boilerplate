import { Card } from "@/shared/components/ui/card";
import { Bot, Code2, FileCode2, Sparkles, Zap, Shield } from "lucide-react";
import { useTranslation } from "react-i18next";

export function AIFirstSection() {
  const { t } = useTranslation();

  const aiFeatures = [
    {
      icon: Sparkles,
      title: t('landing.aiFirst.vibeCode.title', 'Vibe Coding Guidelines'),
      description: t('landing.aiFirst.vibeCode.description', 'Built-in vibe-check MCP server catches errors before you make them'),
    },
    {
      icon: Code2,
      title: t('landing.aiFirst.agentic.title', 'Agentic Coding Structure'),
      description: t('landing.aiFirst.agentic.description', 'Feature-first architecture optimized for AI agent comprehension'),
    },
    {
      icon: FileCode2,
      title: t('landing.aiFirst.claude.title', 'AI Agent Optimized'),
      description: t('landing.aiFirst.claude.description', 'CLAUDE.md, AGENTS.md & comprehensive docs guide any AI (Claude, Codex, Gemini) perfectly'),
    },
  ];

  const supportedAgents = [
    { name: 'Claude Code', icon: '🤖' },
    { name: 'GitHub Copilot', icon: '🔵' },
    { name: 'Cursor', icon: '▲' },
    { name: 'v0', icon: '⚡' },
    { name: 'Windsurf', icon: '🌊' },
    { name: 'Gemini', icon: '✨' },
  ];

  return (
    <section className="py-24 bg-gradient-to-b from-muted/30 to-background">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
            <Sparkles className="h-4 w-4" />
            {t('landing.aiFirst.badge', 'Vibe Coding Ready')}
          </div>
          <h2 className="text-3xl font-bold mb-4">
            {t('landing.aiFirst.headline', 'Built for Development with AI Agents')}
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('landing.aiFirst.subheadline', 'The only boilerplate designed from the ground up for AI-assisted development. Code 5x faster with Claude, Cursor, or any AI agent.')}
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {aiFeatures.map((feature, index) => (
            <Card key={index} className="p-6 hover-elevate">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </Card>
          ))}
        </div>

        {/* Why It Matters */}
        <Card className="p-8 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
              <Zap className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold mb-3">
                {t('landing.aiFirst.why.title', 'Why AI-First Architecture Matters')}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-start gap-2">
                  <Shield className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <strong className="block mb-1">{t('landing.aiFirst.why.benefit1Title', 'Fewer AI Mistakes')}</strong>
                    <span className="text-muted-foreground">{t('landing.aiFirst.why.benefit1', 'Clear structure prevents hallucinations and wrong file edits')}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Zap className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <strong className="block mb-1">{t('landing.aiFirst.why.benefit2Title', '5x Faster Development')}</strong>
                    <span className="text-muted-foreground">{t('landing.aiFirst.why.benefit2', 'AI understands the codebase instantly, suggests perfect changes')}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <FileCode2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <strong className="block mb-1">{t('landing.aiFirst.why.benefit3Title', 'Self-Documenting')}</strong>
                    <span className="text-muted-foreground">{t('landing.aiFirst.why.benefit3', 'Architecture docs guide AI to make correct decisions')}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Code2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <strong className="block mb-1">{t('landing.aiFirst.why.benefit4Title', 'Consistent Quality')}</strong>
                    <span className="text-muted-foreground">{t('landing.aiFirst.why.benefit4', 'Pattern-enforcing structure ensures clean, maintainable code')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Supported Agents */}
        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground mb-4">
            {t('landing.aiFirst.compatible', 'Works seamlessly with all major AI coding assistants:')}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {supportedAgents.map((agent, index) => (
              <div
                key={index}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-muted/50 border hover:border-primary/50 transition-colors"
              >
                <span className="text-lg">{agent.icon}</span>
                <span className="text-sm font-medium">{agent.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
