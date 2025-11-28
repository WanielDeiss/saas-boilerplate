import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Upload } from "lucide-react";

export function ExpensesTab() {
  const expenses = [
    { id: "e1", title: "Ski Pass - Day 1", amount: 89.00, category: "activities", paidBy: "You", date: "2025-11-20" },
    { id: "e2", title: "Hotel Chamonix", amount: 240.00, category: "accommodation", paidBy: "David K.", date: "2025-11-20" },
    { id: "e3", title: "Dinner at La Table", amount: 125.50, category: "food", paidBy: "Lisa A.", date: "2025-11-21" },
  ];

  const categoryColors = {
    food: "bg-orange-500",
    accommodation: "bg-blue-500",
    transport: "bg-green-500",
    activities: "bg-purple-500",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Expenses</h2>
          <p className="text-muted-foreground">Track spending for Ski Weekend</p>
        </div>
        <Button className="w-full sm:w-auto">
          <Upload className="w-4 h-4 mr-2" />
          Upload Receipt
        </Button>
      </div>

      <div className="space-y-3">
        {expenses.map(expense => (
          <Card key={expense.id} className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex-1 w-full sm:w-auto">
                  <p className="font-medium">{expense.title}</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    <Badge className={categoryColors[expense.category as keyof typeof categoryColors]} variant="secondary">
                      {expense.category}
                    </Badge>
                    <span className="text-sm text-muted-foreground">Paid by {expense.paidBy}</span>
                  </div>
                </div>
                <div className="text-left sm:text-right w-full sm:w-auto">
                  <p className="text-2xl font-bold text-primary">€{expense.amount.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">Split 3 ways</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
