import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Plus, Folder } from "lucide-react";

const MOCK_CATEGORIES = [
  { id: "c1", name: "Documentation", articleCount: 8, color: "bg-blue-500" },
  { id: "c2", name: "Technical", articleCount: 12, color: "bg-purple-500" },
  { id: "c3", name: "Support", articleCount: 6, color: "bg-green-500" },
  { id: "c4", name: "Product", articleCount: 4, color: "bg-orange-500" },
];

export function CategoriesTab() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">Categories</h2>
          <p className="text-muted-foreground">Organize your knowledge base</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Add Category
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {MOCK_CATEGORIES.map(category => (
          <Card key={category.id} className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 ${category.color} rounded-lg flex items-center justify-center`}>
                  <Folder className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-base">{category.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{category.articleCount} articles</p>
                </div>
                <Badge variant="secondary">{category.articleCount}</Badge>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
