import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Button } from "@/shared/components/ui/button";
import { ArrowRight, Share } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export function SettlementTab() {
  const balances = [
    { member: { name: "You", avatar: "YO" }, spent: 454.50, share: 151.50, balance: 303.00 },
    { member: { name: "David K.", avatar: "DK" }, spent: 240.00, share: 151.50, balance: 88.50 },
    { member: { name: "Lisa A.", avatar: "LA" }, spent: 125.50, share: 151.50, balance: -26.00 },
  ];

  const categoryData = [
    { name: 'Food', value: 125.50, color: '#f97316' },
    { name: 'Accommodation', value: 240.00, color: '#3b82f6' },
    { name: 'Activities', value: 89.00, color: '#a855f7' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Settlement</h2>
          <p className="text-muted-foreground">Who owes whom for Ski Weekend</p>
        </div>
        <Button variant="outline" className="w-full sm:w-auto">
          <Share className="w-4 h-4 mr-2" />
          Share
        </Button>
      </div>

      {/* Balance Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Balance Summary</CardTitle>
          <CardDescription>Current balances for all members</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {balances.map((balance, index) => (
              <div key={index} className="flex items-center gap-4">
                <Avatar>
                  <AvatarFallback>{balance.member.avatar}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium">{balance.member.name}</p>
                  <div className="flex gap-4 text-sm text-muted-foreground">
                    <span>Spent: €{balance.spent.toFixed(2)}</span>
                    <span>Share: €{balance.share.toFixed(2)}</span>
                  </div>
                </div>
                <div className="text-right">
                  {balance.balance > 0 ? (
                    <div>
                      <p className="text-lg font-bold text-green-600">+€{balance.balance.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">is owed</p>
                    </div>
                  ) : balance.balance < 0 ? (
                    <div>
                      <p className="text-lg font-bold text-red-600">-€{Math.abs(balance.balance).toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">owes</p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-lg font-bold text-muted-foreground">€0.00</p>
                      <p className="text-xs text-muted-foreground">settled</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Settlement Suggestion */}
      <Card>
        <CardHeader>
          <CardTitle>Settlement Suggestions</CardTitle>
          <CardDescription>Minimize transactions with 1 payment</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-lg border bg-muted/30">
            <Avatar>
              <AvatarFallback>LA</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">Lisa A.</span>
                <ArrowRight className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">You</span>
              </div>
              <p className="text-sm text-muted-foreground">Payment 1 of 1</p>
            </div>
            <div className="text-left sm:text-right w-full sm:w-auto">
              <p className="text-2xl font-bold text-primary">€26.00</p>
              <Button size="sm" variant="outline" className="mt-2 w-full sm:w-auto">Mark Paid</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Spending Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Spending by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => `${entry.name}: €${entry.value.toFixed(0)}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `€${value}`} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
