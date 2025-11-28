import { Card } from "@/shared/components/ui/card";
import { LayoutDashboard, Users, FolderKanban, BarChart3, Calendar, FileText, Wallet, BookOpen, UsersRound, Bell, MessageCircle, Sparkles } from "lucide-react";
import { useTranslation } from 'react-i18next';

export function DemoFeaturesSection() {
  const { t } = useTranslation();

  const demos = [
    {
      icon: LayoutDashboard,
      title: t('landing.demos.dashboard.title'),
      description: t('landing.demos.dashboard.description'),
      gradient: "from-blue-500/10 to-indigo-500/10"
    },
    {
      icon: Users,
      title: t('landing.demos.crm.title'),
      description: t('landing.demos.crm.description'),
      gradient: "from-purple-500/10 to-pink-500/10"
    },
    {
      icon: FolderKanban,
      title: t('landing.demos.projects.title'),
      description: t('landing.demos.projects.description'),
      gradient: "from-green-500/10 to-emerald-500/10"
    },
    {
      icon: BarChart3,
      title: t('landing.demos.analytics.title'),
      description: t('landing.demos.analytics.description'),
      gradient: "from-orange-500/10 to-amber-500/10"
    },
    {
      icon: Calendar,
      title: t('landing.demos.calendar.title'),
      description: t('landing.demos.calendar.description'),
      gradient: "from-cyan-500/10 to-blue-500/10"
    },
    {
      icon: FileText,
      title: t('landing.demos.files.title'),
      description: t('landing.demos.files.description'),
      gradient: "from-teal-500/10 to-green-500/10"
    },
    {
      icon: Wallet,
      title: t('landing.demos.expenses.title'),
      description: t('landing.demos.expenses.description'),
      gradient: "from-red-500/10 to-rose-500/10"
    },
    {
      icon: BookOpen,
      title: t('landing.demos.knowledge.title'),
      description: t('landing.demos.knowledge.description'),
      gradient: "from-violet-500/10 to-purple-500/10"
    },
    {
      icon: UsersRound,
      title: t('landing.demos.team.title'),
      description: t('landing.demos.team.description'),
      gradient: "from-fuchsia-500/10 to-pink-500/10"
    },
    {
      icon: Bell,
      title: t('landing.demos.notifications.title'),
      description: t('landing.demos.notifications.description'),
      gradient: "from-yellow-500/10 to-orange-500/10"
    },
    {
      icon: MessageCircle,
      title: t('landing.demos.chat.title'),
      description: t('landing.demos.chat.description'),
      gradient: "from-blue-500/10 to-purple-500/10"
    },
    {
      icon: Sparkles,
      title: t('landing.demos.agent.title'),
      description: t('landing.demos.agent.description'),
      gradient: "from-indigo-500/10 to-violet-500/10"
    }
  ];
  return (
    <section className="bg-muted/50 py-16">
      <div className="container mx-auto px-4 max-w-7xl">
        <h2 className="text-3xl font-bold text-center mb-4">
          {t('landing.demos.headline')}
        </h2>
        <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
          {t('landing.demos.subheadline')}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {demos.map((demo, index) => (
            <Card key={index} className="p-6 hover-elevate">
              <div className={`aspect-square bg-gradient-to-br ${demo.gradient} rounded-lg mb-4 flex items-center justify-center`}>
                <demo.icon className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">
                {demo.title}
              </h3>
              <p className="text-muted-foreground text-sm">
                {demo.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
