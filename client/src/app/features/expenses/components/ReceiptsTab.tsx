import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Download, Receipt } from "lucide-react";
import { format } from "date-fns";

export function ReceiptsTab() {
  const receipts = [
    { id: "r1", title: "Ski Pass - Day 1", amount: 89.00, date: "2025-11-20" },
    { id: "r2", title: "Hotel Chamonix", amount: 240.00, date: "2025-11-20" },
    { id: "r3", title: "Dinner at La Table", amount: 125.50, date: "2025-11-21" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Receipts</h2>
          <p className="text-muted-foreground">All receipt documents for Ski Weekend</p>
        </div>
        <Button variant="outline" className="w-full sm:w-auto">
          <Download className="w-4 h-4 mr-2" />
          Export All
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <p className="text-sm text-muted-foreground">Total Receipts</p>
            <CardTitle className="text-3xl">{receipts.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <p className="text-sm text-muted-foreground">Total Value</p>
            <CardTitle className="text-3xl">
              €{receipts.reduce((sum, r) => sum + r.amount, 0).toFixed(2)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <p className="text-sm text-muted-foreground">OCR Scanned</p>
            <CardTitle className="text-3xl">{receipts.length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Gallery */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {receipts.map(receipt => (
          <Card key={receipt.id} className="cursor-pointer hover:shadow-md transition-shadow overflow-hidden">
            <div className="aspect-square bg-muted flex items-center justify-center">
              <Receipt className="w-16 h-16 text-muted-foreground" />
            </div>
            <CardContent className="p-3">
              <p className="text-sm font-medium truncate">{receipt.title}</p>
              <p className="text-xs text-muted-foreground">
                {format(new Date(receipt.date), 'MMM d, yyyy')}
              </p>
              <p className="text-lg font-bold text-primary mt-1">
                €{receipt.amount.toFixed(2)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
