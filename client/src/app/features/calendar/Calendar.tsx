/**
 * Calendar - DEMO FEATURE
 *
 * Demonstrates event management and scheduling patterns.
 * UI complete with mock data. Add backend API for production use.
 */

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Calendar as CalendarUI } from "@/shared/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { format, isSameDay, startOfWeek, endOfWeek, eachDayOfInterval, addDays } from "date-fns";
import { CalendarDays, Plus, Clock, MapPin, Users, Filter } from "lucide-react";

interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  time: string;
  type: "meeting" | "deadline" | "event" | "reminder";
  description?: string;
  location?: string;
  attendees?: string[];
}

// Mock events - hardcoded for demonstration
const MOCK_EVENTS: CalendarEvent[] = [
  {
    id: "1",
    title: "Team Standup",
    date: new Date(2025, 10, 15), // Nov 15
    time: "09:00 AM",
    type: "meeting",
    description: "Daily team sync to discuss progress and blockers",
    location: "Conference Room A",
    attendees: ["Sarah J.", "Michael C.", "Emily R."],
  },
  {
    id: "2",
    title: "Project Deadline - Q4 Report",
    date: new Date(2025, 10, 15),
    time: "05:00 PM",
    type: "deadline",
    description: "Submit final Q4 quarterly report to management",
  },
  {
    id: "3",
    title: "Product Launch Event",
    date: new Date(2025, 10, 18),
    time: "02:00 PM",
    type: "event",
    description: "Major product release celebration with stakeholders",
    location: "Main Auditorium",
    attendees: ["All Team Members", "Executives", "Partners"],
  },
  {
    id: "4",
    title: "Client Call - Acme Corp",
    date: new Date(2025, 10, 19),
    time: "11:00 AM",
    type: "meeting",
    description: "Quarterly business review and renewal discussion",
    location: "Zoom",
    attendees: ["David K.", "Lisa A."],
  },
  {
    id: "5",
    title: "Payment Reminder",
    date: new Date(2025, 10, 20),
    time: "12:00 PM",
    type: "reminder",
    description: "Invoice #1234 payment due",
  },
  {
    id: "6",
    title: "Design Review",
    date: new Date(2025, 10, 22),
    time: "03:30 PM",
    type: "meeting",
    description: "Review new UI/UX designs for mobile app",
    location: "Design Studio",
    attendees: ["Emily R.", "Design Team"],
  },
  {
    id: "7",
    title: "Sprint Planning",
    date: new Date(2025, 10, 25),
    time: "10:00 AM",
    type: "meeting",
    description: "Plan sprint goals and assign tasks for next iteration",
    location: "Conference Room B",
    attendees: ["Engineering Team", "Product Managers"],
  },
  {
    id: "8",
    title: "Tax Filing Deadline",
    date: new Date(2025, 10, 28),
    time: "11:59 PM",
    type: "deadline",
    description: "Submit Q4 tax documents",
  },
];

export default function Calendar() {
  const { t } = useTranslation();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [events] = useState<CalendarEvent[]>(MOCK_EVENTS);
  const [filterType, setFilterType] = useState<CalendarEvent["type"] | "all">("all");
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  const filteredEvents = filterType === "all"
    ? events
    : events.filter(e => e.type === filterType);

  const getEventsForDate = (date: Date) => {
    return filteredEvents.filter(event => isSameDay(event.date, date));
  };

  const selectedDayEvents = date ? getEventsForDate(date) : [];

  const getEventTypeColor = (type: CalendarEvent["type"]) => {
    switch (type) {
      case "meeting": return "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400";
      case "deadline": return "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400";
      case "event": return "bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400";
      case "reminder": return "bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400";
    }
  };

  const modifiers = {
    hasEvent: filteredEvents.map(e => e.date),
  };

  const modifiersStyles = {
    hasEvent: {
      fontWeight: "bold" as const,
      textDecoration: "underline",
    },
  };

  // Week view data
  const weekStart = date ? startOfWeek(date, { weekStartsOn: 0 }) : startOfWeek(new Date(), { weekStartsOn: 0 });
  const weekEnd = endOfWeek(weekStart, { weekStartsOn: 0 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  return (
    <>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold mb-2">{t("calendar.title")}</h1>
            <p className="text-muted-foreground">
              {t("calendar.description")}
            </p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                {t("calendar.addEvent")}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>{t("calendar.createNewEvent")}</DialogTitle>
                <DialogDescription>
                  {t("calendar.addNewEventDescription")}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="title">{t("calendar.eventTitle")}</Label>
                  <Input id="title" placeholder={t("calendar.eventTitlePlaceholder")} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="date">{t("calendar.date")}</Label>
                    <Input id="date" type="date" />
                  </div>
                  <div>
                    <Label htmlFor="time">{t("calendar.time")}</Label>
                    <Input id="time" type="time" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="type">{t("calendar.type")}</Label>
                  <Select defaultValue="meeting">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="meeting">{t("calendar.eventTypes.meeting")}</SelectItem>
                      <SelectItem value="deadline">{t("calendar.eventTypes.deadline")}</SelectItem>
                      <SelectItem value="event">{t("calendar.eventTypes.event")}</SelectItem>
                      <SelectItem value="reminder">{t("calendar.eventTypes.reminder")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="location">{t("calendar.locationOptional")}</Label>
                  <Input id="location" placeholder={t("calendar.locationPlaceholder")} />
                </div>
                <div>
                  <Label htmlFor="description">{t("calendar.descriptionOptional")}</Label>
                  <Textarea id="description" placeholder={t("calendar.eventDetailsPlaceholder")} rows={3} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline">{t("calendar.cancel")}</Button>
                <Button>{t("calendar.createEvent")}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filter */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">{t("calendar.filter")}:</span>
            </div>
            <div className="flex gap-2">
              <Button
                variant={filterType === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType("all")}
              >
                {t("calendar.all")}
              </Button>
              <Button
                variant={filterType === "meeting" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType("meeting")}
              >
                {t("calendar.meetings")}
              </Button>
              <Button
                variant={filterType === "deadline" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType("deadline")}
              >
                {t("calendar.deadlines")}
              </Button>
              <Button
                variant={filterType === "event" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType("event")}
              >
                {t("calendar.events")}
              </Button>
              <Button
                variant={filterType === "reminder" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType("reminder")}
              >
                {t("calendar.reminders")}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="month" className="space-y-6">
        <TabsList>
          <TabsTrigger value="month">{t("calendar.tabs.monthView")}</TabsTrigger>
          <TabsTrigger value="week">{t("calendar.tabs.weekView")}</TabsTrigger>
          <TabsTrigger value="list">{t("calendar.tabs.listView")}</TabsTrigger>
        </TabsList>

        {/* Month View */}
        <TabsContent value="month" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Calendar */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarDays className="h-5 w-5" />
                  {t("calendar.calendar")}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex justify-center">
                <CalendarUI
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  modifiers={modifiers}
                  modifiersStyles={modifiersStyles}
                  className="rounded-md border"
                />
              </CardContent>
            </Card>

            {/* Events for selected day */}
            <Card>
              <CardHeader>
                <CardTitle>
                  {date ? format(date, "MMMM d, yyyy") : t("calendar.selectADate")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedDayEvents.length > 0 ? (
                  <div className="space-y-3">
                    {selectedDayEvents.map((event) => (
                      <div
                        key={event.id}
                        className="p-3 rounded-lg border hover:bg-accent cursor-pointer transition-colors"
                        onClick={() => setSelectedEvent(event)}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <p className="font-medium">{event.title}</p>
                          <Badge className={getEventTypeColor(event.type)}>
                            {event.type}
                          </Badge>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            <span>{event.time}</span>
                          </div>
                          {event.location && (
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <MapPin className="w-3 h-3" />
                              <span>{event.location}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">{t("calendar.noEventsScheduled")}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Week View */}
        <TabsContent value="week">
          <Card>
            <CardHeader>
              <CardTitle>
                Week of {format(weekStart, "MMM d")} - {format(weekEnd, "MMM d, yyyy")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2">
                {weekDays.map((day) => {
                  const dayEvents = getEventsForDate(day);
                  const isToday = isSameDay(day, new Date());

                  return (
                    <div
                      key={day.toISOString()}
                      className={`p-3 rounded-lg border ${isToday ? 'border-primary bg-primary/5' : ''}`}
                    >
                      <div className="text-center mb-2">
                        <p className="text-xs text-muted-foreground">
                          {format(day, "EEE")}
                        </p>
                        <p className={`text-lg font-semibold ${isToday ? 'text-primary' : ''}`}>
                          {format(day, "d")}
                        </p>
                      </div>
                      <div className="space-y-1">
                        {dayEvents.map((event) => (
                          <div
                            key={event.id}
                            className={`text-xs p-1 rounded cursor-pointer ${getEventTypeColor(event.type)}`}
                            onClick={() => setSelectedEvent(event)}
                          >
                            <p className="font-medium truncate">{event.title}</p>
                            <p className="truncate">{event.time}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* List View */}
        <TabsContent value="list">
          <Card>
            <CardHeader>
              <CardTitle>{t("calendar.allEvents")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {filteredEvents
                  .sort((a, b) => a.date.getTime() - b.date.getTime())
                  .map((event) => (
                    <div
                      key={event.id}
                      className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent cursor-pointer transition-colors"
                      onClick={() => setSelectedEvent(event)}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium">{event.title}</p>
                          <Badge className={getEventTypeColor(event.type)}>
                            {event.type}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <CalendarDays className="w-3 h-3" />
                            <span>{format(event.date, "MMM d, yyyy")}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{event.time}</span>
                          </div>
                          {event.location && (
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              <span>{event.location}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Event Detail Dialog */}
      {selectedEvent && (
        <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{selectedEvent.title}</DialogTitle>
              <Badge className={`w-fit ${getEventTypeColor(selectedEvent.type)}`}>
                {selectedEvent.type}
              </Badge>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-3">
                <CalendarDays className="w-4 h-4 text-muted-foreground" />
                <span>{format(selectedEvent.date, "EEEE, MMMM d, yyyy")}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span>{selectedEvent.time}</span>
              </div>
              {selectedEvent.location && (
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>{selectedEvent.location}</span>
                </div>
              )}
              {selectedEvent.attendees && selectedEvent.attendees.length > 0 && (
                <div className="flex items-start gap-3">
                  <Users className="w-4 h-4 text-muted-foreground mt-1" />
                  <div className="flex-1">
                    <p className="text-sm font-medium mb-1">{t("calendar.attendees")}</p>
                    <div className="flex flex-wrap gap-1">
                      {selectedEvent.attendees.map((attendee, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {attendee}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {selectedEvent.description && (
                <div>
                  <p className="text-sm font-medium mb-1">{t("calendar.eventDescription")}</p>
                  <p className="text-sm text-muted-foreground">{selectedEvent.description}</p>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline">{t("calendar.edit")}</Button>
              <Button variant="destructive">{t("calendar.delete")}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
