// client/src/app/features/crm/components/CrmStats.tsx
import { useTranslation } from "react-i18next";
import { StatCard } from "@/shared/components/patterns/StatCard";
import { Users, DollarSign, TrendingUp, UserCheck } from "lucide-react";
import { Contact } from "../Crm";

interface CrmStatsProps {
  contacts: Contact[];
}

export function CrmStats({ contacts }: CrmStatsProps) {
  const { t } = useTranslation();
  const totalValue = contacts.reduce((sum, c) => sum + c.value, 0);
  const customers = contacts.filter(c => c.status === "customer").length;
  const leads = contacts.filter(c => c.status === "lead").length;
  const conversionRate = contacts.length > 0 ? ((customers / contacts.length) * 100).toFixed(1) : 0;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 animate-in fade-in duration-500">
      <StatCard
        label={t("crm.totalContacts")}
        value={contacts.length}
        icon={Users}
        iconColor="text-blue-600 dark:text-blue-400"
        trend={{ value: 12, label: t("crm.vsLastMonth") }}
      />
      <StatCard
        label={t("crm.totalValue")}
        value={`$${(totalValue / 1000).toFixed(1)}k`}
        icon={DollarSign}
        iconColor="text-green-600 dark:text-green-400"
        trend={{ value: 8, label: t("crm.vsLastMonth") }}
      />
      <StatCard
        label={t("crm.activeCustomers")}
        value={customers}
        icon={UserCheck}
        iconColor="text-purple-600 dark:text-purple-400"
      />
      <StatCard
        label={t("crm.conversionRate")}
        value={`${conversionRate}%`}
        icon={TrendingUp}
        iconColor="text-orange-600 dark:text-orange-400"
        trend={{ value: 3.2, label: t("crm.vsLastMonth") }}
      />
    </div>
  );
}
