# CRM Expansion - Implementation Plan

**Date:** 2025-11-13
**Feature:** CRM Dashboard
**Current State:** Single page with Contacts table, stats, detail sheet
**Target State:** 4 tabs (Contacts, Pipeline, Reports, Email Templates)
**Priority:** Tier 1 (Deep Feature)

---

## Overview

Expand the CRM feature into a comprehensive customer relationship management showcase with sales pipeline, reporting, and email templates.

**New Tabs:**
1. **Contacts** - Enhance existing with advanced filters and bulk actions
2. **Pipeline** - NEW - Kanban-style sales pipeline
3. **Reports** - NEW - Analytics and conversion funnel
4. **Email Templates** - NEW - Template library with preview

---

## Tab 1: Contacts (Enhance Existing)

### Current Components
- `ContactsTable.tsx` - Table with sorting
- `ContactDetailSheet.tsx` - Side panel with contact details
- `CrmStats.tsx` - Stats cards

### Enhancements

#### Advanced Filters
Add filter bar above table:
```tsx
<div className="flex gap-2 mb-4">
  <Select placeholder="Status">
    <SelectItem value="all">All</SelectItem>
    <SelectItem value="lead">Leads</SelectItem>
    <SelectItem value="customer">Customers</SelectItem>
    <SelectItem value="inactive">Inactive</SelectItem>
  </Select>

  <Select placeholder="Value Range">
    <SelectItem value="all">All</SelectItem>
    <SelectItem value="0-5000">$0 - $5,000</SelectItem>
    <SelectItem value="5000-15000">$5,000 - $15,000</SelectItem>
    <SelectItem value="15000+">$15,000+</SelectItem>
  </Select>

  <Popover>
    <PopoverTrigger asChild>
      <Button variant="outline">
        <CalendarIcon /> Date Range
      </Button>
    </PopoverTrigger>
    <PopoverContent>
      <Calendar mode="range" />
    </PopoverContent>
  </Popover>

  <Button variant="ghost" onClick={clearFilters}>
    <XIcon /> Clear
  </Button>
</div>
```

#### Bulk Actions
Add checkboxes to table rows:
```tsx
<Checkbox
  checked={selectedContacts.includes(contact.id)}
  onCheckedChange={() => toggleSelect(contact.id)}
/>

{selectedContacts.length > 0 && (
  <div className="fixed bottom-4 right-4 bg-card p-4 rounded-lg shadow-lg border">
    <p className="text-sm mb-2">{selectedContacts.length} selected</p>
    <div className="flex gap-2">
      <Button size="sm">Change Status</Button>
      <Button size="sm" variant="outline">Export</Button>
      <Button size="sm" variant="destructive">Delete</Button>
    </div>
  </div>
)}
```

### Mock Data (extend existing)
```tsx
const MOCK_CONTACTS: Contact[] = [
  // ... existing 5 contacts
  // Add 15-20 more with variety:
  {
    id: "6",
    name: "James Wilson",
    email: "jwilson@enterprise.io",
    company: "Enterprise Solutions",
    status: "customer",
    value: 45000,
    lastContact: "2025-11-13",
    avatar: "JW",
    phone: "+1 555-0106",
    role: "VP of Sales",
    source: "Referral",
    tags: ["enterprise", "priority"]
  },
  // ... more contacts
];
```

---

## Tab 2: Pipeline (NEW)

### Component Structure
```
crm/
├── components/
│   ├── Pipeline.tsx (new)
│   ├── PipelineColumn.tsx (new)
│   ├── DealCard.tsx (new)
│   └── DealDetailSheet.tsx (new)
```

### Pipeline Component
Kanban-style board with 5 columns:

```tsx
// components/Pipeline.tsx
export interface Deal {
  id: string;
  title: string;
  company: string;
  contact: string;
  value: number;
  probability: number; // 0-100
  stage: "lead" | "qualified" | "proposal" | "negotiation" | "closed-won" | "closed-lost";
  expectedCloseDate: string;
  notes: string;
  lastActivity: string;
}

const PIPELINE_STAGES = [
  { id: "lead", label: "Lead", color: "bg-slate-500" },
  { id: "qualified", label: "Qualified", color: "bg-blue-500" },
  { id: "proposal", label: "Proposal", color: "bg-purple-500" },
  { id: "negotiation", label: "Negotiation", color: "bg-orange-500" },
  { id: "closed-won", label: "Closed Won", color: "bg-green-500" },
];

export function Pipeline() {
  const [deals, setDeals] = useState<Deal[]>(MOCK_DEALS);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);

  return (
    <>
      {/* Pipeline Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Pipeline Value</CardDescription>
            <CardTitle className="text-3xl">${totalValue.toLocaleString()}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Weighted Value</CardDescription>
            <CardTitle className="text-3xl">${weightedValue.toLocaleString()}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Average Deal Size</CardDescription>
            <CardTitle className="text-3xl">${avgDealSize.toLocaleString()}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Win Rate</CardDescription>
            <CardTitle className="text-3xl">{winRate}%</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {PIPELINE_STAGES.map(stage => (
          <PipelineColumn
            key={stage.id}
            stage={stage}
            deals={deals.filter(d => d.stage === stage.id)}
            onDealClick={setSelectedDeal}
          />
        ))}
      </div>

      <DealDetailSheet
        deal={selectedDeal}
        open={!!selectedDeal}
        onClose={() => setSelectedDeal(null)}
      />
    </>
  );
}
```

### PipelineColumn Component
```tsx
export function PipelineColumn({ stage, deals, onDealClick }: Props) {
  const totalValue = deals.reduce((sum, d) => sum + d.value, 0);
  const dealCount = deals.length;

  return (
    <div className="flex-shrink-0 w-80">
      {/* Column Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${stage.color}`} />
            <h3 className="font-semibold">{stage.label}</h3>
            <Badge variant="secondary">{dealCount}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            ${(totalValue / 1000).toFixed(0)}K
          </p>
        </div>
        <Separator />
      </div>

      {/* Deal Cards */}
      <ScrollArea className="h-[600px]">
        <div className="space-y-3">
          {deals.map(deal => (
            <DealCard
              key={deal.id}
              deal={deal}
              onClick={() => onDealClick(deal)}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
```

### DealCard Component
```tsx
export function DealCard({ deal, onClick }: Props) {
  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{deal.title}</CardTitle>
        <CardDescription className="text-sm">{deal.company}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-primary">
            ${(deal.value / 1000).toFixed(0)}K
          </span>
          <Badge variant={deal.probability > 70 ? "default" : "secondary"}>
            {deal.probability}%
          </Badge>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <UserIcon className="w-4 h-4" />
          <span>{deal.contact}</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarIcon className="w-4 h-4" />
          <span>{formatDate(deal.expectedCloseDate)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
```

### Mock Data
```tsx
const MOCK_DEALS: Deal[] = [
  {
    id: "d1",
    title: "Enterprise Platform Migration",
    company: "Acme Corp",
    contact: "Sarah Johnson",
    value: 75000,
    probability: 80,
    stage: "negotiation",
    expectedCloseDate: "2025-11-30",
    notes: "Final pricing discussion scheduled for next week",
    lastActivity: "2025-11-12"
  },
  {
    id: "d2",
    title: "Annual Subscription Renewal",
    company: "TechStart",
    contact: "Michael Chen",
    value: 12000,
    probability: 95,
    stage: "proposal",
    expectedCloseDate: "2025-11-20",
    notes: "Sent proposal, waiting for signature",
    lastActivity: "2025-11-10"
  },
  // Add 15-20 deals across all stages
  {
    id: "d3",
    title: "New Customer Onboarding",
    company: "Innovate Co",
    contact: "Emily Rodriguez",
    value: 28000,
    probability: 60,
    stage: "qualified",
    expectedCloseDate: "2025-12-15",
    notes: "Demo scheduled for next Tuesday",
    lastActivity: "2025-11-09"
  },
  // ... more deals
];
```

---

## Tab 3: Reports (NEW)

### Component Structure
```
crm/
├── components/
│   ├── Reports.tsx (new)
│   ├── ConversionFunnel.tsx (new)
│   ├── RevenueByStage.tsx (new)
│   ├── TopPerformers.tsx (new)
│   └── ActivityTimeline.tsx (new)
```

### Reports Layout
```tsx
export function Reports() {
  return (
    <div className="space-y-6">
      {/* Date Range Filter */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">CRM Reports</h2>
        <Select defaultValue="30">
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Last 7 days</SelectItem>
            <SelectItem value="30">Last 30 days</SelectItem>
            <SelectItem value="90">Last 90 days</SelectItem>
            <SelectItem value="365">Last year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Conversion Rate</CardDescription>
            <CardTitle className="text-3xl">24.5%</CardTitle>
            <p className="text-xs text-green-600">+3.2% from last period</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg. Deal Cycle</CardDescription>
            <CardTitle className="text-3xl">32 days</CardTitle>
            <p className="text-xs text-green-600">-4 days from last period</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Win Rate</CardDescription>
            <CardTitle className="text-3xl">67%</CardTitle>
            <p className="text-xs text-red-600">-2% from last period</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pipeline Value</CardDescription>
            <CardTitle className="text-3xl">$485K</CardTitle>
            <p className="text-xs text-green-600">+$125K from last period</p>
          </CardHeader>
        </Card>
      </div>

      {/* Conversion Funnel */}
      <ConversionFunnel />

      {/* Revenue by Stage Chart */}
      <RevenueByStage />

      {/* Top Performers */}
      <TopPerformers />

      {/* Activity Timeline */}
      <ActivityTimeline />
    </div>
  );
}
```

### ConversionFunnel Component
```tsx
export function ConversionFunnel() {
  const funnelData = [
    { stage: "Lead", count: 450, value: 2250000 },
    { stage: "Qualified", count: 180, value: 1350000 },
    { stage: "Proposal", count: 95, value: 950000 },
    { stage: "Negotiation", count: 52, value: 624000 },
    { stage: "Closed Won", count: 35, value: 455000 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Conversion Funnel</CardTitle>
        <CardDescription>Lead to customer conversion over last 90 days</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {funnelData.map((stage, index) => {
            const percentage = index === 0 ? 100 : (stage.count / funnelData[0].count) * 100;
            const dropoff = index > 0 ? funnelData[index - 1].count - stage.count : 0;

            return (
              <div key={stage.stage}>
                <div className="flex justify-between mb-2">
                  <div>
                    <span className="font-medium">{stage.stage}</span>
                    <span className="text-sm text-muted-foreground ml-2">
                      {stage.count} deals · ${(stage.value / 1000).toFixed(0)}K
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-medium">{percentage.toFixed(1)}%</span>
                    {dropoff > 0 && (
                      <span className="text-sm text-red-600 ml-2">
                        -{dropoff} lost
                      </span>
                    )}
                  </div>
                </div>
                <div className="h-12 bg-muted rounded-lg overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all flex items-center justify-center text-primary-foreground font-medium"
                    style={{ width: `${percentage}%` }}
                  >
                    {stage.count}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
```

### RevenueByStage Chart
```tsx
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function RevenueByStage() {
  const data = [
    { stage: 'Lead', revenue: 125000, deals: 45 },
    { stage: 'Qualified', revenue: 280000, deals: 32 },
    { stage: 'Proposal', revenue: 425000, deals: 28 },
    { stage: 'Negotiation', revenue: 380000, deals: 18 },
    { stage: 'Closed Won', revenue: 520000, deals: 35 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue by Stage</CardTitle>
        <CardDescription>Total value of deals in each stage</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="stage" />
            <YAxis />
            <Tooltip
              formatter={(value) => `$${(value / 1000).toFixed(0)}K`}
            />
            <Bar dataKey="revenue" fill="hsl(var(--primary))" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
```

### TopPerformers Component
```tsx
export function TopPerformers() {
  const performers = [
    { name: "Sarah Johnson", deals: 12, revenue: 485000, winRate: 75 },
    { name: "Michael Chen", deals: 9, revenue: 320000, winRate: 67 },
    { name: "Emily Rodriguez", deals: 8, revenue: 298000, winRate: 62 },
    { name: "David Kim", deals: 7, revenue: 245000, winRate: 58 },
    { name: "Lisa Anderson", deals: 6, revenue: 198000, winRate: 50 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Performers</CardTitle>
        <CardDescription>Based on closed deals in last 90 days</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Sales Rep</TableHead>
              <TableHead className="text-right">Deals Closed</TableHead>
              <TableHead className="text-right">Revenue</TableHead>
              <TableHead className="text-right">Win Rate</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {performers.map((performer, index) => (
              <TableRow key={performer.name}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </div>
                    <span className="font-medium">{performer.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">{performer.deals}</TableCell>
                <TableCell className="text-right font-medium">
                  ${(performer.revenue / 1000).toFixed(0)}K
                </TableCell>
                <TableCell className="text-right">
                  <Badge variant={performer.winRate > 65 ? "default" : "secondary"}>
                    {performer.winRate}%
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
```

---

## Tab 4: Email Templates (NEW)

### Component Structure
```
crm/
├── components/
│   ├── EmailTemplates.tsx (new)
│   ├── TemplateCard.tsx (new)
│   └── TemplatePreview.tsx (new)
```

### Email Templates Component
```tsx
export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  category: "follow-up" | "welcome" | "proposal" | "closing" | "nurture";
  body: string; // HTML or plain text
  variables: string[]; // e.g., ["firstName", "company", "meetingDate"]
  lastUsed?: string;
  usageCount: number;
}

export function EmailTemplates() {
  const [templates] = useState<EmailTemplate[]>(MOCK_TEMPLATES);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const filteredTemplates = categoryFilter === "all"
    ? templates
    : templates.filter(t => t.category === categoryFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">Email Templates</h2>
          <p className="text-muted-foreground">Pre-built templates for common scenarios</p>
        </div>
        <Button>
          <PlusIcon className="w-4 h-4 mr-2" />
          Create Template
        </Button>
      </div>

      {/* Category Filter */}
      <Tabs value={categoryFilter} onValueChange={setCategoryFilter}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="welcome">Welcome</TabsTrigger>
          <TabsTrigger value="follow-up">Follow-up</TabsTrigger>
          <TabsTrigger value="proposal">Proposal</TabsTrigger>
          <TabsTrigger value="closing">Closing</TabsTrigger>
          <TabsTrigger value="nurture">Nurture</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Template Grid */}
      <div className="grid grid-cols-3 gap-4">
        {filteredTemplates.map(template => (
          <TemplateCard
            key={template.id}
            template={template}
            onClick={() => setSelectedTemplate(template)}
          />
        ))}
      </div>

      {/* Template Preview Sheet */}
      <Sheet open={!!selectedTemplate} onOpenChange={() => setSelectedTemplate(null)}>
        <SheetContent className="w-[600px] sm:max-w-[600px]">
          {selectedTemplate && <TemplatePreview template={selectedTemplate} />}
        </SheetContent>
      </Sheet>
    </div>
  );
}
```

### TemplateCard Component
```tsx
export function TemplateCard({ template, onClick }: Props) {
  const categoryColors = {
    "welcome": "bg-blue-500",
    "follow-up": "bg-green-500",
    "proposal": "bg-purple-500",
    "closing": "bg-orange-500",
    "nurture": "bg-pink-500",
  };

  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={onClick}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-base">{template.name}</CardTitle>
            <Badge
              className={`mt-2 ${categoryColors[template.category]}`}
              variant="secondary"
            >
              {template.category}
            </Badge>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVerticalIcon className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Edit</DropdownMenuItem>
              <DropdownMenuItem>Duplicate</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div>
          <p className="text-sm font-medium mb-1">Subject:</p>
          <p className="text-sm text-muted-foreground">{template.subject}</p>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Used {template.usageCount} times</span>
          {template.lastUsed && (
            <span>Last used {formatDistanceToNow(new Date(template.lastUsed))} ago</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
```

### TemplatePreview Component
```tsx
export function TemplatePreview({ template }: Props) {
  const [previewData, setPreviewData] = useState<Record<string, string>>({
    firstName: "John",
    company: "Acme Corp",
    meetingDate: "November 20, 2025",
  });

  const renderBody = () => {
    let body = template.body;
    template.variables.forEach(variable => {
      const value = previewData[variable] || `{{${variable}}}`;
      body = body.replace(new RegExp(`{{${variable}}}`, 'g'), value);
    });
    return body;
  };

  return (
    <>
      <SheetHeader>
        <SheetTitle>{template.name}</SheetTitle>
        <SheetDescription>
          Preview and customize template variables
        </SheetDescription>
      </SheetHeader>

      <div className="space-y-6 mt-6">
        {/* Variable Inputs */}
        {template.variables.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-medium">Template Variables</h3>
            {template.variables.map(variable => (
              <div key={variable}>
                <Label htmlFor={variable}>{variable}</Label>
                <Input
                  id={variable}
                  value={previewData[variable] || ''}
                  onChange={(e) => setPreviewData({
                    ...previewData,
                    [variable]: e.target.value
                  })}
                  placeholder={`Enter ${variable}`}
                />
              </div>
            ))}
          </div>
        )}

        <Separator />

        {/* Email Preview */}
        <div>
          <h3 className="text-sm font-medium mb-3">Preview</h3>

          <div className="border rounded-lg p-4 bg-muted/30">
            <div className="mb-3">
              <span className="text-xs text-muted-foreground">Subject:</span>
              <p className="font-medium">{template.subject}</p>
            </div>

            <Separator className="my-3" />

            <div className="prose prose-sm max-w-none">
              {renderBody()}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button className="flex-1">Use Template</Button>
          <Button variant="outline">Edit</Button>
        </div>
      </div>
    </>
  );
}
```

### Mock Data
```tsx
const MOCK_TEMPLATES: EmailTemplate[] = [
  {
    id: "t1",
    name: "Welcome New Lead",
    subject: "Welcome to {{company}} - Let's get started!",
    category: "welcome",
    body: `Hi {{firstName}},

Thank you for your interest in our services! We're excited to help {{company}} achieve its goals.

I wanted to personally reach out to introduce myself and see how we can best support you. Would you be available for a quick 15-minute call this week to discuss your needs?

Looking forward to connecting!

Best regards,
Sales Team`,
    variables: ["firstName", "company"],
    usageCount: 45,
    lastUsed: "2025-11-10"
  },
  {
    id: "t2",
    name: "Follow-up After Demo",
    subject: "Great connecting, {{firstName}}!",
    category: "follow-up",
    body: `Hi {{firstName}},

It was great speaking with you on {{meetingDate}}! I wanted to follow up on our conversation about {{company}}'s needs.

As discussed, here are the key points:
• [Key point 1]
• [Key point 2]
• [Key point 3]

I've attached a custom proposal for your review. Please let me know if you have any questions or would like to schedule a follow-up call.

Best regards,
Sales Team`,
    variables: ["firstName", "company", "meetingDate"],
    usageCount: 67,
    lastUsed: "2025-11-12"
  },
  {
    id: "t3",
    name: "Proposal Sent",
    subject: "Your Custom Proposal for {{company}}",
    category: "proposal",
    body: `Hi {{firstName}},

As promised, I've prepared a custom proposal for {{company}}. This includes:

• Pricing breakdown
• Implementation timeline
• Expected ROI
• Next steps

The proposal is valid until {{expiryDate}}. I'm confident this solution will help you achieve your goals.

Would you like to schedule a call to discuss any questions?

Best regards,
Sales Team`,
    variables: ["firstName", "company", "expiryDate"],
    usageCount: 34,
    lastUsed: "2025-11-09"
  },
  {
    id: "t4",
    name: "Closing - Final Steps",
    subject: "Ready to get started, {{firstName}}?",
    category: "closing",
    body: `Hi {{firstName}},

I hope this email finds you well! I wanted to check in regarding the proposal we sent for {{company}}.

We're excited to potentially work together and I wanted to make the next steps as easy as possible:

1. Review the contract (attached)
2. E-sign the agreement
3. Schedule kickoff call

Do you have any final questions or concerns I can address?

Best regards,
Sales Team`,
    variables: ["firstName", "company"],
    usageCount: 28,
    lastUsed: "2025-11-11"
  },
  {
    id: "t5",
    name: "Re-engagement - Inactive Lead",
    subject: "Still interested in improving {{area}}, {{firstName}}?",
    category: "nurture",
    body: `Hi {{firstName}},

I wanted to reach out since it's been a while since we last connected. I know things can get busy!

I noticed you were interested in improving {{area}} for {{company}}. We've recently launched some new features that might be helpful:

• [New feature 1]
• [New feature 2]
• [New feature 3]

Would you like to schedule a quick call to see if there's a fit?

No pressure - just wanted to check in!

Best regards,
Sales Team`,
    variables: ["firstName", "company", "area"],
    usageCount: 19,
    lastUsed: "2025-11-08"
  },
  // Add 3-5 more templates
];
```

---

## Implementation Steps

### Step 1: Update Crm.tsx with Tabs
```tsx
// client/src/app/features/crm/Crm.tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";

export default function Crm() {
  return (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold mb-2">CRM Dashboard</h1>
        <p className="text-muted-foreground">
          Manage customer relationships and track sales pipeline
        </p>
      </div>

      <Tabs defaultValue="contacts" className="space-y-6">
        <TabsList>
          <TabsTrigger value="contacts">Contacts</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="templates">Email Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="contacts">
          {/* Existing contacts components with enhancements */}
          <div className="space-y-6">
            <CrmStats contacts={MOCK_CONTACTS} />
            <ContactsTable
              contacts={MOCK_CONTACTS}
              onSelectContact={setSelectedContact}
            />
          </div>
        </TabsContent>

        <TabsContent value="pipeline">
          <Pipeline />
        </TabsContent>

        <TabsContent value="reports">
          <Reports />
        </TabsContent>

        <TabsContent value="templates">
          <EmailTemplates />
        </TabsContent>
      </Tabs>

      <ContactDetailSheet
        contact={selectedContact}
        open={!!selectedContact}
        onClose={() => setSelectedContact(null)}
      />
    </>
  );
}
```

### Step 2: Create New Components
1. Create `Pipeline.tsx` and related components (PipelineColumn, DealCard, DealDetailSheet)
2. Create `Reports.tsx` and related components (ConversionFunnel, RevenueByStage, TopPerformers, ActivityTimeline)
3. Create `EmailTemplates.tsx` and related components (TemplateCard, TemplatePreview)

### Step 3: Add Mock Data
- Extend `MOCK_CONTACTS` with 20-30 total contacts
- Create `MOCK_DEALS` with 15-20 deals
- Create `MOCK_TEMPLATES` with 5-7 templates
- Create report data structures

### Step 4: Enhance Existing Components
- Add filters to ContactsTable
- Add bulk selection to ContactsTable
- Improve ContactDetailSheet with more fields

### Step 5: Testing
- [ ] All tabs navigate correctly
- [ ] Mock data displays properly
- [ ] Filters work (Contacts, Templates)
- [ ] Sheets/Dialogs open and close
- [ ] Responsive on mobile
- [ ] Dark mode support

---

## Component Dependencies

**Already Available:**
- Card, CardHeader, CardTitle, CardContent, CardDescription
- Table, TableHeader, TableBody, TableRow, TableHead, TableCell
- Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription
- Dialog, DialogContent, DialogHeader, DialogTitle
- Badge, Avatar, Button, Input, Label, Select
- Tabs, TabsList, TabsTrigger, TabsContent
- ScrollArea, Separator

**New/Reuse:**
- Kanban components (can reuse DnD logic from Projects if needed, or just static for mock)
- Charts from recharts (already available)
- Calendar component (already exists in Calendar feature)

---

## Success Criteria

- ✅ 4 tabs implemented and functional
- ✅ All mock data realistic and comprehensive
- ✅ Pipeline with 5 stages and 15-20 deals
- ✅ Reports with 4 sections (Funnel, Revenue, Performers, Timeline)
- ✅ Email Templates with 5-7 templates and preview
- ✅ Enhanced Contacts with filters and bulk actions
- ✅ Responsive design
- ✅ Dark mode support
- ✅ No TypeScript errors

---

## Estimated Effort

- Tab structure setup: 1 hour
- Pipeline tab: 3-4 hours
- Reports tab: 3-4 hours
- Email Templates tab: 2-3 hours
- Contacts enhancements: 2 hours
- Mock data creation: 1-2 hours
- Testing and polish: 2 hours

**Total: ~15-18 hours**
