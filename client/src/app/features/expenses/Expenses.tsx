/**
 * Expenses Tracker - DEMO FEATURE
 *
 * Demonstrates expense tracking for group travel.
 * UI complete with mock data. Add backend API for production use.
 */

import { useTranslation } from "react-i18next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { TripsTab } from "./components/TripsTab";
import { ExpensesTab } from "./components/ExpensesTab";
import { SettlementTab } from "./components/SettlementTab";
import { ReceiptsTab } from "./components/ReceiptsTab";

export default function Expenses() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("expenses.title")}</h1>
        <p className="text-muted-foreground">
          {t("expenses.description")}
        </p>
      </div>

      <Tabs defaultValue="trips" className="space-y-6">
        <TabsList>
          <TabsTrigger value="trips">{t("expenses.tabs.trips")}</TabsTrigger>
          <TabsTrigger value="expenses">{t("expenses.tabs.expenses")}</TabsTrigger>
          <TabsTrigger value="settlement">{t("expenses.tabs.settlement")}</TabsTrigger>
          <TabsTrigger value="receipts">{t("expenses.tabs.receipts")}</TabsTrigger>
        </TabsList>

        <TabsContent value="trips">
          <TripsTab />
        </TabsContent>

        <TabsContent value="expenses">
          <ExpensesTab />
        </TabsContent>

        <TabsContent value="settlement">
          <SettlementTab />
        </TabsContent>

        <TabsContent value="receipts">
          <ReceiptsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
