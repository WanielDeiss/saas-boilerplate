import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Search, Mail, Building, DollarSign, Users } from "lucide-react";
import { Contact } from "../Crm";
import { EmptyState } from "@/shared/components/patterns/EmptyState";
import { LoadingCard } from "@/shared/components/patterns/LoadingCard";

interface ContactsTableProps {
  contacts: Contact[];
  onSelectContact: (contact: Contact) => void;
  isLoading?: boolean;
}

export function ContactsTable({ contacts, onSelectContact, isLoading }: ContactsTableProps) {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: Contact["status"]) => {
    switch (status) {
      case "customer": return "default";
      case "lead": return "secondary";
      case "inactive": return "outline";
    }
  };

  return (
    <Card className="animate-in slide-in-from-bottom-4 duration-500">
      <CardHeader>
        <CardTitle>{t("crm.contacts")}</CardTitle>
        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t("crm.searchContacts")}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <LoadingCard key={i} variant="list" />
            ))}
          </div>
        ) : filteredContacts.length === 0 ? (
          <EmptyState
            icon={Users}
            title={searchTerm ? t("crm.noContactsFound") : t("crm.noContactsYet")}
            description={searchTerm ? t("crm.noResultsFor", { term: searchTerm }) : t("crm.startAddingContact")}
            action={!searchTerm ? { label: t("crm.addContact"), onClick: () => {} } : undefined}
          />
        ) : (
          <div className="divide-y">
            {filteredContacts.map((contact) => (
              <div
                key={contact.id}
                className="flex items-center gap-4 p-4 hover:bg-accent cursor-pointer transition-colors duration-200 rounded-lg group"
                onClick={() => onSelectContact(contact)}
              >
                <Avatar className="h-12 w-12 transition-transform duration-200 group-hover:scale-110">
                  <AvatarFallback>{contact.avatar}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold truncate">{contact.name}</p>
                    <Badge variant={getStatusColor(contact.status)} className="capitalize">
                      {t(`crm.statuses.${contact.status}`)}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      {contact.email}
                    </span>
                    <span className="flex items-center gap-1">
                      <Building className="h-3 w-3" />
                      {contact.company}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <div className="text-right">
                    <p className="font-semibold flex items-center gap-1">
                      <DollarSign className="h-3 w-3" />
                      {contact.value.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">{t("crm.value")}</p>
                  </div>
                  <div className="text-right hidden md:block">
                    <p className="font-medium">{new Date(contact.lastContact).toLocaleDateString()}</p>
                    <p className="text-xs text-muted-foreground">{t("crm.lastContact")}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
