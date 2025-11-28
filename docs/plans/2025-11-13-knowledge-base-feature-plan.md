# Knowledge Base - Implementation Plan

**Date:** 2025-11-13
**Feature:** Knowledge Base / Help Center
**Current State:** Does not exist (NEW feature)
**Target State:** 4 tabs (Articles, Categories, Editor, Settings)
**Priority:** Tier 2 (Medium Feature - New)

---

## Overview

Create a content management system for documentation and help articles. Think Notion + Zendesk Help Center.

**Features:**
1. **Articles** - Browse and search articles
2. **Categories** - Manage hierarchical categories
3. **Editor** - Create and edit articles (simple Markdown)
4. **Settings** - KB configuration and appearance

---

## Tab 1: Articles

### Component Structure
```
knowledge-base/
├── KnowledgeBase.tsx (main file with tabs)
├── components/
│   ├── ArticlesList.tsx
│   ├── ArticleCard.tsx
│   └── ArticleSearchBar.tsx
```

### Data Types
```tsx
export interface Article {
  id: string;
  title: string;
  slug: string;
  content: string; // Markdown
  excerpt: string;
  categoryId: string;
  author: {
    id: string;
    name: string;
    avatar: string;
  };
  status: "draft" | "published";
  views: number;
  helpful: number;
  notHelpful: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon?: string;
  parentId?: string;
  order: number;
  articleCount: number;
  children?: Category[];
}
```

### ArticlesList Component
```tsx
export function ArticlesList() {
  const [articles] = useState<Article[]>(MOCK_ARTICLES);
  const [categories] = useState<Category[]>(MOCK_CATEGORIES);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  const filteredArticles = articles.filter(article => {
    if (searchQuery && !article.title.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (selectedCategory !== "all" && article.categoryId !== selectedCategory) {
      return false;
    }
    if (selectedStatus !== "all" && article.status !== selectedStatus) {
      return false;
    }
    return true;
  });

  // Group by category
  const articlesByCategory = filteredArticles.reduce((acc, article) => {
    const category = categories.find(c => c.id === article.categoryId);
    if (category) {
      if (!acc[category.id]) {
        acc[category.id] = {
          category,
          articles: [],
        };
      }
      acc[category.id].articles.push(article);
    }
    return acc;
  }, {} as Record<string, { category: Category; articles: Article[] }>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">Knowledge Base</h2>
          <p className="text-muted-foreground">
            Browse documentation and help articles
          </p>
        </div>
        <Button>
          <PlusIcon className="w-4 h-4 mr-2" />
          New Article
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex gap-2">
        <div className="flex-1">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search articles..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map(cat => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Articles</CardDescription>
            <CardTitle className="text-3xl">{articles.length}</CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Published</CardDescription>
            <CardTitle className="text-3xl">
              {articles.filter(a => a.status === "published").length}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Views</CardDescription>
            <CardTitle className="text-3xl">
              {articles.reduce((sum, a) => sum + a.views, 0).toLocaleString()}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Categories</CardDescription>
            <CardTitle className="text-3xl">{categories.length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Articles by Category */}
      <div className="space-y-6">
        {Object.values(articlesByCategory).map(({ category, articles }) => (
          <div key={category.id}>
            <div className="flex items-center gap-2 mb-3">
              {category.icon && <span className="text-2xl">{category.icon}</span>}
              <h3 className="text-xl font-semibold">{category.name}</h3>
              <Badge variant="secondary">{articles.length}</Badge>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {articles.map(article => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  onClick={() => setSelectedArticle(article)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {filteredArticles.length === 0 && (
        <Card className="p-8">
          <div className="text-center text-muted-foreground">
            <FileTextIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No articles found</p>
          </div>
        </Card>
      )}
    </div>
  );
}
```

### ArticleCard Component
```tsx
export function ArticleCard({ article, onClick }: Props) {
  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={onClick}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-base">{article.title}</CardTitle>
            <CardDescription className="mt-1 line-clamp-2">
              {article.excerpt}
            </CardDescription>
          </div>
          <Badge variant={article.status === "published" ? "default" : "secondary"}>
            {article.status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Tags */}
        <div className="flex flex-wrap gap-1">
          {article.tags.slice(0, 3).map(tag => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
          {article.tags.length > 3 && (
            <Badge variant="secondary" className="text-xs">
              +{article.tags.length - 3}
            </Badge>
          )}
        </div>

        {/* Author and Stats */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Avatar className="w-6 h-6">
              <AvatarFallback className="text-xs">
                {article.author.avatar}
              </AvatarFallback>
            </Avatar>
            <span className="text-muted-foreground">{article.author.name}</span>
          </div>

          <div className="flex items-center gap-3 text-muted-foreground">
            <span className="flex items-center gap-1">
              <EyeIcon className="w-4 h-4" />
              {article.views}
            </span>
            <span className="flex items-center gap-1">
              <ThumbsUpIcon className="w-4 h-4" />
              {article.helpful}
            </span>
          </div>
        </div>

        <div className="text-xs text-muted-foreground">
          Updated {formatDistanceToNow(new Date(article.updatedAt), { addSuffix: true })}
        </div>
      </CardContent>
    </Card>
  );
}
```

### Mock Data
```tsx
const MOCK_CATEGORIES: Category[] = [
  {
    id: "c1",
    name: "Getting Started",
    slug: "getting-started",
    description: "Learn the basics",
    icon: "🚀",
    order: 1,
    articleCount: 5,
  },
  {
    id: "c2",
    name: "Account & Billing",
    slug: "account-billing",
    description: "Manage your account and subscription",
    icon: "💳",
    order: 2,
    articleCount: 4,
  },
  {
    id: "c3",
    name: "Features",
    slug: "features",
    description: "How to use our features",
    icon: "⚡",
    order: 3,
    articleCount: 8,
  },
  // ... more categories
];

const MOCK_ARTICLES: Article[] = [
  {
    id: "a1",
    title: "Welcome to Our Platform",
    slug: "welcome-to-our-platform",
    content: `# Welcome!

This is your first article. Here's how to get started:

## Step 1: Set up your profile
Navigate to Settings and complete your profile information.

## Step 2: Explore features
Check out the dashboard to see all available features.

## Step 3: Invite your team
Go to Team settings to invite colleagues.`,
    excerpt: "Learn how to get started with our platform in just a few minutes.",
    categoryId: "c1",
    author: {
      id: "u1",
      name: "Sarah Johnson",
      avatar: "SJ",
    },
    status: "published",
    views: 1247,
    helpful: 89,
    notHelpful: 3,
    tags: ["getting-started", "setup", "onboarding"],
    createdAt: "2025-10-01",
    updatedAt: "2025-11-10",
    publishedAt: "2025-10-02",
  },
  // Add 15-20 more articles
];
```

---

## Tab 2: Categories

### Component Structure
```
knowledge-base/
├── components/
│   ├── CategoriesManager.tsx
│   ├── CategoryTreeView.tsx
│   ├── CategoryForm.tsx
│   └── CategoryCard.tsx
```

### CategoriesManager Component
```tsx
export function CategoriesManager() {
  const [categories, setCategories] = useState<Category[]>(MOCK_CATEGORIES);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  // Build tree structure
  const categoryTree = categories
    .filter(c => !c.parentId)
    .sort((a, b) => a.order - b.order)
    .map(parent => ({
      ...parent,
      children: categories
        .filter(c => c.parentId === parent.id)
        .sort((a, b) => a.order - b.order),
    }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">Categories</h2>
          <p className="text-muted-foreground">
            Organize your knowledge base into categories
          </p>
        </div>
        <Button onClick={() => setFormOpen(true)}>
          <PlusIcon className="w-4 h-4 mr-2" />
          New Category
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Categories</CardDescription>
            <CardTitle className="text-3xl">{categories.length}</CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Top Level</CardDescription>
            <CardTitle className="text-3xl">
              {categories.filter(c => !c.parentId).length}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Subcategories</CardDescription>
            <CardTitle className="text-3xl">
              {categories.filter(c => c.parentId).length}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Category Tree */}
      <Card>
        <CardHeader>
          <CardTitle>Category Hierarchy</CardTitle>
          <CardDescription>
            Drag and drop to reorder (mock)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CategoryTreeView
            categories={categoryTree}
            onEdit={setEditingCategory}
          />
        </CardContent>
      </Card>

      {/* Category Form Dialog */}
      <Dialog open={formOpen || !!editingCategory} onOpenChange={(open) => {
        if (!open) {
          setFormOpen(false);
          setEditingCategory(null);
        }
      }}>
        <DialogContent>
          <CategoryForm
            category={editingCategory}
            categories={categories}
            onClose={() => {
              setFormOpen(false);
              setEditingCategory(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
```

### CategoryTreeView Component
```tsx
export function CategoryTreeView({ categories, onEdit }: Props) {
  return (
    <div className="space-y-2">
      {categories.map(category => (
        <div key={category.id}>
          {/* Parent Category */}
          <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50">
            <div className="flex items-center gap-3">
              <GripVerticalIcon className="w-4 h-4 text-muted-foreground cursor-move" />
              {category.icon && <span className="text-xl">{category.icon}</span>}
              <div>
                <p className="font-medium">{category.name}</p>
                <p className="text-sm text-muted-foreground">{category.description}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="secondary">{category.articleCount} articles</Badge>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreHorizontalIcon className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => onEdit(category)}>
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    Add Subcategory
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-destructive">
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Children */}
          {category.children && category.children.length > 0 && (
            <div className="ml-8 mt-2 space-y-2">
              {category.children.map(child => (
                <div
                  key={child.id}
                  className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <GripVerticalIcon className="w-4 h-4 text-muted-foreground cursor-move" />
                    {child.icon && <span>{child.icon}</span>}
                    <div>
                      <p className="font-medium text-sm">{child.name}</p>
                      <p className="text-xs text-muted-foreground">{child.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      {child.articleCount}
                    </Badge>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontalIcon className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => onEdit(child)}>
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
```

---

## Tab 3: Editor

### Component Structure
```
knowledge-base/
├── components/
│   ├── ArticleEditor.tsx
│   ├── MarkdownEditor.tsx
│   ├── ArticleMetaForm.tsx
│   └── ArticlePreview.tsx
```

### ArticleEditor Component
Simple Markdown editor with preview:

```tsx
export function ArticleEditor() {
  const [selectedArticle, setSelectedArticle] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    categoryId: "",
    content: "",
    excerpt: "",
    tags: [] as string[],
    status: "draft" as "draft" | "published",
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">Article Editor</h2>
          <p className="text-muted-foreground">
            Create and edit knowledge base articles
          </p>
        </div>

        <div className="flex gap-2">
          <Select
            value={selectedArticle || ""}
            onValueChange={setSelectedArticle}
          >
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Select article" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="new">+ New Article</SelectItem>
              <SelectSeparator />
              {MOCK_ARTICLES.map(article => (
                <SelectItem key={article.id} value={article.id}>
                  {article.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Tabs value={previewMode ? "preview" : "edit"} onValueChange={(v) => setPreviewMode(v === "preview")}>
            <TabsList>
              <TabsTrigger value="edit">
                <EditIcon className="w-4 h-4 mr-2" />
                Edit
              </TabsTrigger>
              <TabsTrigger value="preview">
                <EyeIcon className="w-4 h-4 mr-2" />
                Preview
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {previewMode ? (
        <ArticlePreview article={formData} />
      ) : (
        <div className="grid grid-cols-[2fr_1fr] gap-6">
          {/* Editor */}
          <Card>
            <CardHeader>
              <CardTitle>Content</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Write your article in Markdown..."
                className="min-h-[500px] font-mono text-sm"
                value={formData.content}
                onChange={(e) => setFormData({...formData, content: e.target.value})}
              />
            </CardContent>
          </Card>

          {/* Meta */}
          <ArticleMetaForm
            formData={formData}
            onChange={setFormData}
          />
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-between">
        <Button variant="outline">Cancel</Button>
        <div className="flex gap-2">
          <Button variant="outline">
            Save as Draft
          </Button>
          <Button>
            <CheckIcon className="w-4 h-4 mr-2" />
            Publish
          </Button>
        </div>
      </div>
    </div>
  );
}
```

### ArticleMetaForm Component
```tsx
export function ArticleMetaForm({ formData, onChange }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Article Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            placeholder="Article title"
            value={formData.title}
            onChange={(e) => onChange({...formData, title: e.target.value})}
          />
        </div>

        <div>
          <Label htmlFor="slug">Slug</Label>
          <Input
            id="slug"
            placeholder="article-slug"
            value={formData.slug}
            onChange={(e) => onChange({...formData, slug: e.target.value})}
          />
          <p className="text-xs text-muted-foreground mt-1">
            URL: /kb/{formData.slug || "article-slug"}
          </p>
        </div>

        <div>
          <Label htmlFor="category">Category</Label>
          <Select
            value={formData.categoryId}
            onValueChange={(v) => onChange({...formData, categoryId: v})}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {MOCK_CATEGORIES.map(cat => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="excerpt">Excerpt</Label>
          <Textarea
            id="excerpt"
            placeholder="Brief description..."
            rows={3}
            value={formData.excerpt}
            onChange={(e) => onChange({...formData, excerpt: e.target.value})}
          />
        </div>

        <div>
          <Label htmlFor="tags">Tags</Label>
          <Input
            id="tags"
            placeholder="tag1, tag2, tag3"
            value={formData.tags.join(", ")}
            onChange={(e) => onChange({
              ...formData,
              tags: e.target.value.split(",").map(t => t.trim()).filter(Boolean)
            })}
          />
        </div>

        <div>
          <Label>Status</Label>
          <RadioGroup
            value={formData.status}
            onValueChange={(v) => onChange({...formData, status: v as any})}
          >
            <div className="flex items-center gap-2">
              <RadioGroupItem value="draft" id="draft" />
              <Label htmlFor="draft" className="font-normal cursor-pointer">
                Draft
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="published" id="published" />
              <Label htmlFor="published" className="font-normal cursor-pointer">
                Published
              </Label>
            </div>
          </RadioGroup>
        </div>
      </CardContent>
    </Card>
  );
}
```

---

## Tab 4: Settings

### Component Structure
```
knowledge-base/
├── components/
│   ├── KBSettings.tsx
│   ├── AppearanceSettings.tsx
│   └── SearchSettings.tsx
```

### KBSettings Component
```tsx
export function KBSettings() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Knowledge Base Settings</h2>
        <p className="text-muted-foreground">
          Configure your knowledge base appearance and behavior
        </p>
      </div>

      {/* General Settings */}
      <Card>
        <CardHeader>
          <CardTitle>General</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Public Access</p>
              <p className="text-sm text-muted-foreground">
                Make knowledge base publicly accessible
              </p>
            </div>
            <Switch defaultChecked />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Allow Comments</p>
              <p className="text-sm text-muted-foreground">
                Let readers leave feedback on articles
              </p>
            </div>
            <Switch />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Show View Count</p>
              <p className="text-sm text-muted-foreground">
                Display article view statistics
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>KB Title</Label>
            <Input defaultValue="Help Center" />
          </div>

          <div>
            <Label>Description</Label>
            <Textarea
              defaultValue="Find answers to common questions and learn how to use our platform."
              rows={2}
            />
          </div>

          <div>
            <Label>Logo URL</Label>
            <Input placeholder="https://example.com/logo.png" />
          </div>

          <div>
            <Label>Primary Color</Label>
            <div className="flex gap-2">
              <Input type="color" defaultValue="#3b82f6" className="w-20" />
              <Input defaultValue="#3b82f6" className="flex-1" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle>Search Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Fuzzy Search</p>
              <p className="text-sm text-muted-foreground">
                Allow typo-tolerant searches
              </p>
            </div>
            <Switch defaultChecked />
          </div>

          <Separator />

          <div>
            <Label>Search Weight</Label>
            <p className="text-sm text-muted-foreground mb-2">
              Prioritize title matches over content
            </p>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Title</span>
                <span>70%</span>
              </div>
              <Slider defaultValue={[70]} max={100} step={10} />

              <div className="flex justify-between text-sm mt-3">
                <span>Content</span>
                <span>30%</span>
              </div>
              <Slider defaultValue={[30]} max={100} step={10} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* SEO */}
      <Card>
        <CardHeader>
          <CardTitle>SEO Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Meta Title</Label>
            <Input defaultValue="Help Center - Your Company" />
          </div>

          <div>
            <Label>Meta Description</Label>
            <Textarea
              defaultValue="Browse our comprehensive knowledge base for answers to common questions and detailed guides."
              rows={2}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Index in Search Engines</p>
              <p className="text-sm text-muted-foreground">
                Allow Google and other search engines to index articles
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>

      {/* Save */}
      <div className="flex justify-end">
        <Button>Save Settings</Button>
      </div>
    </div>
  );
}
```

---

## Implementation Steps

1. Create main `KnowledgeBase.tsx` with tabs
2. Implement Articles tab with search and filters
3. Implement Categories tab with tree view
4. Implement Editor tab with Markdown support
5. Implement Settings tab
6. Add comprehensive mock data (15-20 articles, 5-7 categories)
7. Test all functionality

---

## Success Criteria

- ✅ 4 tabs fully implemented
- ✅ Article browsing with search and filters
- ✅ Category hierarchy with tree view
- ✅ Markdown editor with preview
- ✅ Settings with appearance customization
- ✅ Responsive design
- ✅ Dark mode support

---

## Estimated Effort

- Tab structure: 1 hour
- Articles tab: 3-4 hours
- Categories tab: 3-4 hours
- Editor tab: 4-5 hours
- Settings tab: 2 hours
- Mock data: 2 hours
- Testing: 2 hours

**Total: ~18-22 hours**
