import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/shared/components/ui/sheet";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Separator } from "@/shared/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/shared/components/ui/dropdown-menu";
import { Plus, MoreVertical } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  category: "follow-up" | "welcome" | "proposal" | "closing" | "nurture";
  body: string;
  variables: string[];
  lastUsed?: string;
  usageCount: number;
}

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
• Solutions that fit your requirements
• Implementation timeline
• Pricing structure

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

• Enhanced automation
• Better analytics
• Improved integrations

Would you like to schedule a quick call to see if there's a fit?

No pressure - just wanted to check in!

Best regards,
Sales Team`,
    variables: ["firstName", "company", "area"],
    usageCount: 19,
    lastUsed: "2025-11-08"
  },
  {
    id: "t6",
    name: "Thank You After Purchase",
    subject: "Welcome aboard, {{firstName}}!",
    category: "welcome",
    body: `Hi {{firstName}},

Thank you for choosing us! We're thrilled to have {{company}} as a customer.

Your account has been set up and you can start using our platform right away. Here's what to do next:

1. Complete your profile
2. Set up your team
3. Schedule a kickoff call

Our team is here to help you succeed. If you have any questions, don't hesitate to reach out!

Best regards,
Customer Success Team`,
    variables: ["firstName", "company"],
    usageCount: 52,
    lastUsed: "2025-11-13"
  },
  {
    id: "t7",
    name: "Check-in After 30 Days",
    subject: "How's everything going, {{firstName}}?",
    category: "nurture",
    body: `Hi {{firstName}},

It's been about a month since {{company}} started using our platform. I wanted to check in and see how things are going!

Quick questions:
• Are you finding value in the features?
• Is there anything we can help with?
• Any feedback or suggestions?

I'd love to schedule a quick call to ensure you're getting the most out of your subscription.

Best regards,
Customer Success Team`,
    variables: ["firstName", "company"],
    usageCount: 41,
    lastUsed: "2025-11-10"
  },
];

export function EmailTemplates() {
  const { t } = useTranslation();
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const filteredTemplates = categoryFilter === "all"
    ? MOCK_TEMPLATES
    : MOCK_TEMPLATES.filter(t => t.category === categoryFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">{t("crm.emailTemplates")}</h2>
          <p className="text-muted-foreground">{t("crm.prebuiltTemplates")}</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          {t("crm.createTemplate")}
        </Button>
      </div>

      {/* Category Filter */}
      <Tabs value={categoryFilter} onValueChange={setCategoryFilter}>
        <TabsList>
          <TabsTrigger value="all">{t("crm.categories.all")} ({MOCK_TEMPLATES.length})</TabsTrigger>
          <TabsTrigger value="welcome">{t("crm.categories.welcome")} ({MOCK_TEMPLATES.filter(t => t.category === "welcome").length})</TabsTrigger>
          <TabsTrigger value="follow-up">{t("crm.categories.followUp")} ({MOCK_TEMPLATES.filter(t => t.category === "follow-up").length})</TabsTrigger>
          <TabsTrigger value="proposal">{t("crm.categories.proposal")} ({MOCK_TEMPLATES.filter(t => t.category === "proposal").length})</TabsTrigger>
          <TabsTrigger value="closing">{t("crm.categories.closing")} ({MOCK_TEMPLATES.filter(t => t.category === "closing").length})</TabsTrigger>
          <TabsTrigger value="nurture">{t("crm.categories.nurture")} ({MOCK_TEMPLATES.filter(t => t.category === "nurture").length})</TabsTrigger>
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
        <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
          {selectedTemplate && <TemplatePreview template={selectedTemplate} />}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function TemplateCard({ template, onClick }: { template: EmailTemplate; onClick: () => void }) {
  const { t } = useTranslation();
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
          <div className="flex-1 pr-2">
            <CardTitle className="text-base">{template.name}</CardTitle>
            <Badge
              className={`mt-2 ${categoryColors[template.category]}`}
              variant="secondary"
            >
              {t(`crm.categories.${template.category === "follow-up" ? "followUp" : template.category}`)}
            </Badge>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="sm">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>{t("common.edit")}</DropdownMenuItem>
              <DropdownMenuItem>{t("crm.duplicate")}</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive">{t("common.delete")}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div>
          <p className="text-sm font-medium mb-1">{t("crm.subject")}:</p>
          <p className="text-sm text-muted-foreground line-clamp-2">{template.subject}</p>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{t("crm.usedTimes", { count: template.usageCount })}</span>
          {template.lastUsed && (
            <span>{t("crm.lastUsed", { time: formatDistanceToNow(new Date(template.lastUsed)) })}</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function TemplatePreview({ template }: { template: EmailTemplate }) {
  const { t } = useTranslation();
  const [previewData, setPreviewData] = useState<Record<string, string>>({
    firstName: "John",
    company: "Acme Corp",
    meetingDate: "November 20, 2025",
    expiryDate: "December 15, 2025",
    area: "sales automation",
  });

  const renderBody = () => {
    let body = template.body;
    template.variables.forEach(variable => {
      const value = previewData[variable] || `{{${variable}}}`;
      body = body.replace(new RegExp(`{{${variable}}}`, 'g'), value);
    });
    return body;
  };

  const renderSubject = () => {
    let subject = template.subject;
    template.variables.forEach(variable => {
      const value = previewData[variable] || `{{${variable}}}`;
      subject = subject.replace(new RegExp(`{{${variable}}}`, 'g'), value);
    });
    return subject;
  };

  return (
    <>
      <SheetHeader>
        <SheetTitle>{template.name}</SheetTitle>
        <SheetDescription>
          {t("crm.previewAndCustomize")}
        </SheetDescription>
      </SheetHeader>

      <div className="space-y-6 mt-6">
        {/* Variable Inputs */}
        {template.variables.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-medium">{t("crm.templateVariables")}</h3>
            {template.variables.map(variable => (
              <div key={variable}>
                <Label htmlFor={variable} className="capitalize">{variable.replace(/([A-Z])/g, ' $1').trim()}</Label>
                <Input
                  id={variable}
                  value={previewData[variable] || ''}
                  onChange={(e) => setPreviewData({
                    ...previewData,
                    [variable]: e.target.value
                  })}
                  placeholder={t("crm.enterVariable", { variable: variable.replace(/([A-Z])/g, ' $1').trim() })}
                />
              </div>
            ))}
          </div>
        )}

        <Separator />

        {/* Email Preview */}
        <div>
          <h3 className="text-sm font-medium mb-3">{t("crm.preview")}</h3>

          <div className="border rounded-lg p-4 bg-muted/30">
            <div className="mb-3">
              <span className="text-xs text-muted-foreground">{t("crm.subject")}:</span>
              <p className="font-medium">{renderSubject()}</p>
            </div>

            <Separator className="my-3" />

            <div className="prose prose-sm max-w-none whitespace-pre-wrap">
              {renderBody()}
            </div>
          </div>
        </div>

        {/* Usage Stats */}
        <div className="flex items-center justify-between text-sm text-muted-foreground p-3 bg-muted/30 rounded-lg">
          <span>{t("crm.usedTimes", { count: template.usageCount })}</span>
          {template.lastUsed && (
            <span>{t("crm.lastUsed", { time: formatDistanceToNow(new Date(template.lastUsed)) })}</span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button className="flex-1">{t("crm.useTemplate")}</Button>
          <Button variant="outline">{t("common.edit")}</Button>
        </div>
      </div>
    </>
  );
}
