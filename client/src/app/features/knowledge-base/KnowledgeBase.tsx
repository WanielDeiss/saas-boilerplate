/**
 * Knowledge Base - DEMO FEATURE
 *
 * Demonstrates article management and editor patterns.
 * UI complete with mock data. Add backend API for production use.
 */

import { useTranslation } from "react-i18next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { ArticlesTab } from "./components/ArticlesTab";
import { CategoriesTab } from "./components/CategoriesTab";
import { EditorTab } from "./components/EditorTab";
import { SettingsTab } from "./components/SettingsTab";

export default function KnowledgeBase() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("knowledgeBase.title")}</h1>
        <p className="text-muted-foreground">
          {t("knowledgeBase.description")}
        </p>
      </div>

      <Tabs defaultValue="articles" className="space-y-6">
        <TabsList>
          <TabsTrigger value="articles">{t("knowledgeBase.tabs.articles")}</TabsTrigger>
          <TabsTrigger value="categories">{t("knowledgeBase.tabs.categories")}</TabsTrigger>
          <TabsTrigger value="editor">{t("knowledgeBase.tabs.editor")}</TabsTrigger>
          <TabsTrigger value="settings">{t("knowledgeBase.tabs.settings")}</TabsTrigger>
        </TabsList>

        <TabsContent value="articles">
          <ArticlesTab />
        </TabsContent>

        <TabsContent value="categories">
          <CategoriesTab />
        </TabsContent>

        <TabsContent value="editor">
          <EditorTab />
        </TabsContent>

        <TabsContent value="settings">
          <SettingsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
