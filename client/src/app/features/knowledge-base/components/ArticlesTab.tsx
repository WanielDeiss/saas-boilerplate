import { Card, CardContent } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

type ArticleCategory = "documentation" | "technical" | "support" | "product";
type ArticleStatus = "published" | "draft";

const MOCK_ARTICLES: Array<{
  id: string;
  title: string;
  category: ArticleCategory;
  status: ArticleStatus;
  views: number;
  lastUpdated: string;
}> = [
  { id: "a1", title: "Getting Started Guide", category: "documentation", status: "published", views: 1245, lastUpdated: "2025-11-10" },
  { id: "a2", title: "API Authentication", category: "technical", status: "published", views: 892, lastUpdated: "2025-11-12" },
  { id: "a3", title: "Billing FAQ", category: "support", status: "draft", views: 0, lastUpdated: "2025-11-13" },
  { id: "a4", title: "Feature Roadmap", category: "product", status: "published", views: 567, lastUpdated: "2025-11-05" },
];

export function ArticlesTab() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">{t("knowledgeBase.articles")}</h2>
          <p className="text-muted-foreground">{t("knowledgeBase.totalArticles", { count: MOCK_ARTICLES.length })}</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          {t("knowledgeBase.newArticle")}
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("knowledgeBase.title")}</TableHead>
                <TableHead>{t("knowledgeBase.category")}</TableHead>
                <TableHead>{t("knowledgeBase.status")}</TableHead>
                <TableHead>{t("knowledgeBase.views")}</TableHead>
                <TableHead>{t("knowledgeBase.lastUpdated")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOCK_ARTICLES.map(article => (
                <TableRow key={article.id} className="cursor-pointer hover:bg-muted/50">
                  <TableCell className="font-medium">{article.title}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{t(`knowledgeBase.articleCategories.${article.category}` as const)}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={article.status === "published" ? "default" : "secondary"}>
                      {t(`knowledgeBase.articleStatuses.${article.status}` as const)}
                    </Badge>
                  </TableCell>
                  <TableCell>{article.views.toLocaleString()}</TableCell>
                  <TableCell className="text-muted-foreground">{article.lastUpdated}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
