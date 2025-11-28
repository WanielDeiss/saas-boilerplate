import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";

export interface FeatureTab {
  id: string;
  label: string;
  content: React.ReactNode;
}

interface FeatureTabsProps {
  tabs: FeatureTab[];
  defaultTab?: string;
  className?: string;
}

export function FeatureTabs({ tabs, defaultTab, className }: FeatureTabsProps) {
  return (
    <Tabs defaultValue={defaultTab || tabs[0]?.id} className={className}>
      <TabsList>
        {tabs.map(tab => (
          <TabsTrigger key={tab.id} value={tab.id}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map(tab => (
        <TabsContent key={tab.id} value={tab.id} className="mt-6">
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
