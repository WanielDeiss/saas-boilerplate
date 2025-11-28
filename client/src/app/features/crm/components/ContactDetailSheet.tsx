import { useTranslation } from "react-i18next";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Mail, Building2, DollarSign, Calendar, Phone, MapPin } from "lucide-react";
import type { Contact } from "../Crm";

interface ContactDetailSheetProps {
  contact: Contact | null;
  open: boolean;
  onClose: () => void;
}

export function ContactDetailSheet({ contact, open, onClose }: ContactDetailSheetProps) {
  const { t } = useTranslation();

  if (!contact) return null;

  const getStatusVariant = (status: Contact["status"]) => {
    switch (status) {
      case "customer": return "default";
      case "lead": return "secondary";
      case "inactive": return "outline";
    }
  };

  // Mock activity timeline
  const activities = [
    { date: "2025-11-12", action: "Email sent", description: "Follow-up on proposal" },
    { date: "2025-11-08", action: "Meeting scheduled", description: "Product demo" },
    { date: "2025-11-01", action: "Call completed", description: "Initial consultation" },
  ];

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-lg">
                {contact.avatar}
              </AvatarFallback>
            </Avatar>
            <div>
              <SheetTitle>{contact.name}</SheetTitle>
              <SheetDescription>{contact.company}</SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Status Badge */}
          <div>
            <Badge variant={getStatusVariant(contact.status)} className="capitalize">
              {t(`crm.statuses.${contact.status}`)}
            </Badge>
          </div>

          {/* Contact Information */}
          <div className="space-y-3">
            <h3 className="font-semibold">{t("crm.contactInformation")}</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-4 w-4" />
                <span>{contact.email}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Building2 className="h-4 w-4" />
                <span>{contact.company}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="h-4 w-4" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>San Francisco, CA</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Deal Information */}
          <div className="space-y-3">
            <h3 className="font-semibold">{t("crm.dealInformation")}</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{t("crm.potentialValue")}</span>
                <span className="font-medium">${contact.value.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{t("crm.lastContact")}</span>
                <span className="font-medium">
                  {new Date(contact.lastContact).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{t("crm.nextFollowUp")}</span>
                <span className="font-medium">Nov 15, 2025</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Activity Timeline */}
          <div className="space-y-3">
            <h3 className="font-semibold">{t("crm.recentActivity")}</h3>
            <div className="space-y-4">
              {activities.map((activity, index) => (
                <div key={index} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    {index < activities.length - 1 && (
                      <div className="w-px h-full bg-border mt-1" />
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-3 w-3 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {new Date(activity.date).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="font-medium text-sm mt-1">{activity.action}</p>
                    <p className="text-sm text-muted-foreground">{activity.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4">
            <Button className="flex-1">{t("crm.sendEmail")}</Button>
            <Button variant="outline" className="flex-1">{t("crm.scheduleCall")}</Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
