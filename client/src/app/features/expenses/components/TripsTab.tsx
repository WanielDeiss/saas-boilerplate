import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Plus, Plane } from "lucide-react";
import { format } from "date-fns";
import { useTranslation } from "react-i18next";

const MOCK_TRIPS = [
  {
    id: "t1",
    name: "Barcelona Weekend",
    destination: "Barcelona, Spain",
    startDate: "2025-12-15",
    endDate: "2025-12-18",
    members: [
      { id: "u1", name: "You", avatar: "YO" },
      { id: "u2", name: "Sarah J.", avatar: "SJ" },
      { id: "u3", name: "Michael C.", avatar: "MC" },
      { id: "u4", name: "Emily R.", avatar: "ER" },
    ],
    totalExpenses: 2847,
    status: "upcoming" as const,
    currency: "€",
  },
  {
    id: "t2",
    name: "Ski Weekend",
    destination: "Chamonix, France",
    startDate: "2025-11-20",
    endDate: "2025-11-24",
    members: [
      { id: "u1", name: "You", avatar: "YO" },
      { id: "u5", name: "David K.", avatar: "DK" },
      { id: "u6", name: "Lisa A.", avatar: "LA" },
    ],
    totalExpenses: 1834,
    status: "active" as const,
    currency: "€",
  },
  {
    id: "t3",
    name: "Tokyo Adventure",
    destination: "Tokyo, Japan",
    startDate: "2025-09-10",
    endDate: "2025-09-20",
    members: [
      { id: "u1", name: "You", avatar: "YO" },
      { id: "u2", name: "Sarah J.", avatar: "SJ" },
    ],
    totalExpenses: 5642,
    status: "completed" as const,
    currency: "¥",
  },
];

export function TripsTab() {
  const { t } = useTranslation();

  const statusColors = {
    upcoming: "bg-blue-500",
    active: "bg-green-500",
    completed: "bg-gray-500",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-semibold">{t("expenses.yourTrips")}</h2>
          <p className="text-muted-foreground">
            {t("expenses.manageGroupExpenses")}
          </p>
        </div>
        <Button className="w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" />
          {t("expenses.createTrip")}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{t("expenses.totalExpenses")}</CardDescription>
            <CardTitle className="text-3xl">
              ${MOCK_TRIPS.reduce((sum, trip) => sum + trip.totalExpenses, 0).toLocaleString()}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{t("expenses.activeTrips")}</CardDescription>
            <CardTitle className="text-3xl">
              {MOCK_TRIPS.filter(trip => trip.status === "active").length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{t("expenses.travelBuddies")}</CardDescription>
            <CardTitle className="text-3xl">
              {new Set(MOCK_TRIPS.flatMap(trip => trip.members.map(m => m.id))).size}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Trip Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {MOCK_TRIPS.map(trip => (
          <Card key={trip.id} className="cursor-pointer hover:shadow-md transition-shadow overflow-hidden">
            <div className={`h-32 ${statusColors[trip.status]} bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center`}>
              <div className="text-center text-white">
                <Plane className="w-8 h-8 mx-auto mb-2" />
                <h3 className="font-semibold text-lg">{trip.destination}</h3>
              </div>
            </div>

            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-base">{trip.name}</CardTitle>
                  <CardDescription className="text-sm">
                    {format(new Date(trip.startDate), 'MMM d')} - {format(new Date(trip.endDate), 'MMM d, yyyy')}
                  </CardDescription>
                </div>
                <Badge variant="secondary" className={statusColors[trip.status]}>
                  {t(`expenses.tripStatuses.${trip.status}`)}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              {/* Members */}
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {trip.members.slice(0, 3).map((member) => (
                    <Avatar key={member.id} className="w-6 h-6 border-2 border-background">
                      <AvatarFallback className="text-xs">
                        {member.avatar}
                      </AvatarFallback>
                    </Avatar>
                  ))}
                  {trip.members.length > 3 && (
                    <Avatar className="w-6 h-6 border-2 border-background bg-muted">
                      <AvatarFallback className="text-xs">
                        +{trip.members.length - 3}
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">
                  {t("expenses.membersCount", { count: trip.members.length })}
                </span>
              </div>

              {/* Total Expenses */}
              <div className="flex items-center justify-between pt-2 border-t">
                <span className="text-sm text-muted-foreground">{t("expenses.totalExpenses")}</span>
                <span className="text-lg font-bold text-primary">
                  {trip.currency}{trip.totalExpenses.toLocaleString()}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
