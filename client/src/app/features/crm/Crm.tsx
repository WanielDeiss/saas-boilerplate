/**
 * CRM Dashboard - DEMO FEATURE
 *
 * Demonstrates contact management and sales pipeline patterns.
 * UI complete with mock data. Add backend API for production use.
 */

import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { ContactsTable } from "./components/ContactsTable";
import { ContactDetailSheet } from "./components/ContactDetailSheet";
import { CrmStats } from "./components/CrmStats";
import { Pipeline } from "./components/Pipeline";
import { Reports } from "./components/Reports";
import { EmailTemplates } from "./components/EmailTemplates";

export interface Contact {
  id: string;
  name: string;
  email: string;
  company: string;
  status: "lead" | "customer" | "inactive";
  value: number;
  lastContact: string;
  avatar: string;
}

// Mock data - hardcoded for demonstration
const MOCK_CONTACTS: Contact[] = [
  {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah.j@acmecorp.com",
    company: "Acme Corp",
    status: "customer",
    value: 15000,
    lastContact: "2025-11-10",
    avatar: "SJ"
  },
  {
    id: "2",
    name: "Michael Chen",
    email: "mchen@techstart.io",
    company: "TechStart",
    status: "lead",
    value: 8500,
    lastContact: "2025-11-08",
    avatar: "MC"
  },
  {
    id: "3",
    name: "Emily Rodriguez",
    email: "e.rodriguez@innovate.co",
    company: "Innovate Co",
    status: "customer",
    value: 25000,
    lastContact: "2025-11-12",
    avatar: "ER"
  },
  {
    id: "4",
    name: "David Kim",
    email: "dkim@startupxyz.com",
    company: "Startup XYZ",
    status: "inactive",
    value: 3000,
    lastContact: "2025-10-15",
    avatar: "DK"
  },
  {
    id: "5",
    name: "Lisa Anderson",
    email: "lisa@globaltech.com",
    company: "GlobalTech",
    status: "lead",
    value: 12000,
    lastContact: "2025-11-11",
    avatar: "LA"
  }
];

export default function Crm() {
  const { t } = useTranslation();
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading
    setTimeout(() => setIsLoading(false), 800);
  }, []);

  return (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold mb-2">{t("crm.title")}</h1>
        <p className="text-muted-foreground">
          {t("crm.description")}
        </p>
      </div>

      <Tabs defaultValue="contacts" className="space-y-6">
        <TabsList>
          <TabsTrigger value="contacts">{t("crm.tabs.contacts")}</TabsTrigger>
          <TabsTrigger value="pipeline">{t("crm.tabs.pipeline")}</TabsTrigger>
          <TabsTrigger value="reports">{t("crm.tabs.reports")}</TabsTrigger>
          <TabsTrigger value="templates">{t("crm.tabs.emailTemplates")}</TabsTrigger>
        </TabsList>

        <TabsContent value="contacts" className="space-y-6">
          <CrmStats contacts={MOCK_CONTACTS} />
          <ContactsTable
            contacts={MOCK_CONTACTS}
            onSelectContact={setSelectedContact}
            isLoading={isLoading}
          />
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
