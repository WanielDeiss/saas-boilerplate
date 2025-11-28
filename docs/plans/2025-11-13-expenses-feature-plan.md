# Expenses (Group Travel Tracker) - Implementation Plan

**Date:** 2025-11-13
**Feature:** Expenses / Group Travel Tracker
**Current State:** Does not exist (NEW feature)
**Target State:** 4 tabs (Trips, Expenses, Settlement, Receipts)
**Priority:** Tier 2 (Medium Feature - New)

---

## Overview

Create a B2C-focused group expense tracking feature for travel scenarios (like Splitwise + Expensify). Users can create trips, upload receipts with mock OCR extraction, split expenses, and settle balances.

**Features:**
1. **Trips** - Create and manage group trips
2. **Expenses** - Upload receipts and track spending
3. **Settlement** - Calculate who owes whom
4. **Receipts** - Gallery view of all receipt documents

---

## Tab 1: Trips

### Component Structure
```
expenses/
├── Expenses.tsx (main file with tabs)
├── components/
│   ├── TripsOverview.tsx
│   ├── TripCard.tsx
│   ├── CreateTripDialog.tsx
│   └── TripStats.tsx
```

### TripsOverview Component
```tsx
export interface Trip {
  id: string;
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  members: TripMember[];
  totalExpenses: number;
  status: "upcoming" | "active" | "completed";
  currency: string;
  coverImage?: string;
  createdBy: string;
  createdAt: string;
}

export interface TripMember {
  id: string;
  name: string;
  email: string;
  avatar: string;
  isCurrentUser?: boolean;
}

export function TripsOverview() {
  const [trips, setTrips] = useState<Trip[]>(MOCK_TRIPS);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);

  const filteredTrips = filterStatus === "all"
    ? trips
    : trips.filter(t => t.status === filterStatus);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">Your Trips</h2>
          <p className="text-muted-foreground">
            Manage group expenses for your travels
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <PlusIcon className="w-4 h-4 mr-2" />
          Create Trip
        </Button>
      </div>

      {/* Stats */}
      <TripStats trips={trips} />

      {/* Filter */}
      <Tabs value={filterStatus} onValueChange={setFilterStatus}>
        <TabsList>
          <TabsTrigger value="all">All Trips ({trips.length})</TabsTrigger>
          <TabsTrigger value="upcoming">
            Upcoming ({trips.filter(t => t.status === "upcoming").length})
          </TabsTrigger>
          <TabsTrigger value="active">
            Active ({trips.filter(t => t.status === "active").length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({trips.filter(t => t.status === "completed").length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Trip Cards Grid */}
      <div className="grid grid-cols-3 gap-4">
        {filteredTrips.map(trip => (
          <TripCard
            key={trip.id}
            trip={trip}
            onClick={() => setSelectedTrip(trip)}
          />
        ))}
      </div>

      {filteredTrips.length === 0 && (
        <Card className="p-8">
          <div className="text-center text-muted-foreground">
            <PlaneIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No trips found</p>
            <Button
              variant="link"
              onClick={() => setCreateDialogOpen(true)}
            >
              Create your first trip
            </Button>
          </div>
        </Card>
      )}

      {/* Create Trip Dialog */}
      <CreateTripDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
      />
    </div>
  );
}
```

### TripCard Component
```tsx
export function TripCard({ trip, onClick }: Props) {
  const statusColors = {
    upcoming: "bg-blue-500",
    active: "bg-green-500",
    completed: "bg-gray-500",
  };

  const statusLabels = {
    upcoming: "Upcoming",
    active: "Active",
    completed: "Completed",
  };

  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow overflow-hidden"
      onClick={onClick}
    >
      {/* Cover Image or Gradient */}
      <div className={`h-32 ${statusColors[trip.status]} bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center`}>
        <div className="text-center text-white">
          <PlaneIcon className="w-8 h-8 mx-auto mb-2" />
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
            {statusLabels[trip.status]}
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
            {trip.members.length} members
          </span>
        </div>

        {/* Total Expenses */}
        <div className="flex items-center justify-between pt-2 border-t">
          <span className="text-sm text-muted-foreground">Total Expenses</span>
          <span className="text-lg font-bold text-primary">
            {trip.currency}{trip.totalExpenses.toLocaleString()}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
```

### TripStats Component
```tsx
export function TripStats({ trips }: Props) {
  const totalExpenses = trips.reduce((sum, t) => sum + t.totalExpenses, 0);
  const activeTrips = trips.filter(t => t.status === "active").length;
  const totalMembers = new Set(trips.flatMap(t => t.members.map(m => m.id))).size;

  return (
    <div className="grid grid-cols-3 gap-4">
      <Card>
        <CardHeader className="pb-2">
          <CardDescription>Total Expenses</CardDescription>
          <CardTitle className="text-3xl">
            ${totalExpenses.toLocaleString()}
          </CardTitle>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardDescription>Active Trips</CardDescription>
          <CardTitle className="text-3xl">{activeTrips}</CardTitle>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardDescription>Travel Buddies</CardDescription>
          <CardTitle className="text-3xl">{totalMembers}</CardTitle>
        </CardHeader>
      </Card>
    </div>
  );
}
```

### CreateTripDialog Component
```tsx
export function CreateTripDialog({ open, onClose }: Props) {
  const [formData, setFormData] = useState({
    name: "",
    destination: "",
    startDate: "",
    endDate: "",
    members: [] as string[],
  });

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Trip</DialogTitle>
          <DialogDescription>
            Set up a trip to track group expenses
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor="name">Trip Name</Label>
            <Input
              id="name"
              placeholder="Barcelona Weekend"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>

          <div>
            <Label htmlFor="destination">Destination</Label>
            <Input
              id="destination"
              placeholder="Barcelona, Spain"
              value={formData.destination}
              onChange={(e) => setFormData({...formData, destination: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({...formData, startDate: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
              />
            </div>
          </div>

          <div>
            <Label>Invite Members</Label>
            <Input
              placeholder="Enter email addresses (comma separated)"
            />
            <p className="text-xs text-muted-foreground mt-1">
              You'll be added automatically as trip organizer
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button>Create Trip</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

### Mock Data
```tsx
const MOCK_TRIPS: Trip[] = [
  {
    id: "t1",
    name: "Barcelona Weekend",
    destination: "Barcelona, Spain",
    startDate: "2025-12-15",
    endDate: "2025-12-18",
    members: [
      { id: "u1", name: "You", email: "you@example.com", avatar: "YO", isCurrentUser: true },
      { id: "u2", name: "Sarah J.", email: "sarah@example.com", avatar: "SJ" },
      { id: "u3", name: "Michael C.", email: "michael@example.com", avatar: "MC" },
      { id: "u4", name: "Emily R.", email: "emily@example.com", avatar: "ER" },
    ],
    totalExpenses: 2847,
    status: "upcoming",
    currency: "€",
    createdBy: "u1",
    createdAt: "2025-11-01",
  },
  {
    id: "t2",
    name: "Ski Weekend",
    destination: "Chamonix, France",
    startDate: "2025-11-20",
    endDate: "2025-11-24",
    members: [
      { id: "u1", name: "You", email: "you@example.com", avatar: "YO", isCurrentUser: true },
      { id: "u5", name: "David K.", email: "david@example.com", avatar: "DK" },
      { id: "u6", name: "Lisa A.", email: "lisa@example.com", avatar: "LA" },
    ],
    totalExpenses: 1834,
    status: "active",
    currency: "€",
    createdBy: "u1",
    createdAt: "2025-10-15",
  },
  {
    id: "t3",
    name: "Tokyo Adventure",
    destination: "Tokyo, Japan",
    startDate: "2025-09-10",
    endDate: "2025-09-20",
    members: [
      { id: "u1", name: "You", email: "you@example.com", avatar: "YO", isCurrentUser: true },
      { id: "u2", name: "Sarah J.", email: "sarah@example.com", avatar: "SJ" },
    ],
    totalExpenses: 5642,
    status: "completed",
    currency: "¥",
    createdBy: "u1",
    createdAt: "2025-07-20",
  },
  // Add 1-2 more trips
];
```

---

## Tab 2: Expenses

### Component Structure
```
expenses/
├── components/
│   ├── ExpensesList.tsx
│   ├── ExpenseCard.tsx
│   ├── UploadReceiptDialog.tsx
│   └── ExpenseDetailSheet.tsx
```

### ExpensesList Component
```tsx
export interface Expense {
  id: string;
  tripId: string;
  title: string;
  amount: number;
  currency: string;
  category: "food" | "accommodation" | "transport" | "activities" | "other";
  paidBy: TripMember;
  splitWith: string[]; // member IDs
  date: string;
  receiptUrl?: string;
  receiptThumb?: string;
  notes?: string;
  ocrData?: {
    vendor: string;
    amount: number;
    date: string;
    category: string;
  };
  createdAt: string;
}

export function ExpensesList() {
  const [activeTrip, setActiveTrip] = useState<string>("t2"); // Ski Weekend
  const [expenses, setExpenses] = useState<Expense[]>(MOCK_EXPENSES);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterPaidBy, setFilterPaidBy] = useState<string>("all");

  const trip = MOCK_TRIPS.find(t => t.id === activeTrip);
  const tripExpenses = expenses.filter(e => e.tripId === activeTrip);

  const filteredExpenses = tripExpenses.filter(expense => {
    if (filterCategory !== "all" && expense.category !== filterCategory) return false;
    if (filterPaidBy !== "all" && expense.paidBy.id !== filterPaidBy) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Trip Selector */}
      <div className="flex justify-between items-center">
        <Select value={activeTrip} onValueChange={setActiveTrip}>
          <SelectTrigger className="w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MOCK_TRIPS.map(trip => (
              <SelectItem key={trip.id} value={trip.id}>
                {trip.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button onClick={() => setUploadDialogOpen(true)}>
          <UploadIcon className="w-4 h-4 mr-2" />
          Upload Receipt
        </Button>
      </div>

      {/* Trip Info Banner */}
      {trip && (
        <Card className="bg-gradient-to-r from-primary/10 to-purple-500/10">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{trip.name}</CardTitle>
                <CardDescription>
                  {format(new Date(trip.startDate), 'MMM d')} - {format(new Date(trip.endDate), 'MMM d, yyyy')}
                </CardDescription>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Total Expenses</p>
                <p className="text-3xl font-bold text-primary">
                  {trip.currency}{trip.totalExpenses.toLocaleString()}
                </p>
              </div>
            </div>
          </CardHeader>
        </Card>
      )}

      {/* Filters */}
      <div className="flex gap-2">
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="food">Food & Drinks</SelectItem>
            <SelectItem value="accommodation">Accommodation</SelectItem>
            <SelectItem value="transport">Transport</SelectItem>
            <SelectItem value="activities">Activities</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterPaidBy} onValueChange={setFilterPaidBy}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Paid by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Members</SelectItem>
            {trip?.members.map(member => (
              <SelectItem key={member.id} value={member.id}>
                {member.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Input
          type="search"
          placeholder="Search expenses..."
          className="flex-1"
        />
      </div>

      {/* Expenses List */}
      <div className="space-y-3">
        {filteredExpenses.map(expense => (
          <ExpenseCard
            key={expense.id}
            expense={expense}
            onClick={() => setSelectedExpense(expense)}
          />
        ))}
      </div>

      {filteredExpenses.length === 0 && (
        <Card className="p-8">
          <div className="text-center text-muted-foreground">
            <ReceiptIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No expenses found</p>
            <Button
              variant="link"
              onClick={() => setUploadDialogOpen(true)}
            >
              Upload your first receipt
            </Button>
          </div>
        </Card>
      )}

      {/* Upload Receipt Dialog */}
      <UploadReceiptDialog
        open={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
        tripId={activeTrip}
        tripMembers={trip?.members || []}
      />

      {/* Expense Detail Sheet */}
      <ExpenseDetailSheet
        expense={selectedExpense}
        open={!!selectedExpense}
        onClose={() => setSelectedExpense(null)}
      />
    </div>
  );
}
```

### ExpenseCard Component
```tsx
export function ExpenseCard({ expense, onClick }: Props) {
  const categoryIcons = {
    food: <UtensilsIcon className="w-4 h-4" />,
    accommodation: <HomeIcon className="w-4 h-4" />,
    transport: <CarIcon className="w-4 h-4" />,
    activities: <TicketIcon className="w-4 h-4" />,
    other: <MoreHorizontalIcon className="w-4 h-4" />,
  };

  const categoryColors = {
    food: "bg-orange-500",
    accommodation: "bg-blue-500",
    transport: "bg-green-500",
    activities: "bg-purple-500",
    other: "bg-gray-500",
  };

  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          {/* Receipt Thumbnail */}
          <div className="flex-shrink-0">
            {expense.receiptThumb ? (
              <img
                src={expense.receiptThumb}
                alt="Receipt"
                className="w-16 h-16 rounded object-cover border"
              />
            ) : (
              <div className="w-16 h-16 rounded bg-muted flex items-center justify-center">
                <ReceiptIcon className="w-8 h-8 text-muted-foreground" />
              </div>
            )}
          </div>

          {/* Expense Info */}
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-medium">{expense.title}</h4>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(expense.date), 'MMM d, yyyy')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-primary">
                  {expense.currency}{expense.amount.toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Split {expense.splitWith.length} ways
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-2">
              {/* Category */}
              <Badge className={categoryColors[expense.category]}>
                {categoryIcons[expense.category]}
                <span className="ml-1">{expense.category}</span>
              </Badge>

              {/* Paid by */}
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <span>Paid by</span>
                <Avatar className="w-5 h-5">
                  <AvatarFallback className="text-xs">
                    {expense.paidBy.avatar}
                  </AvatarFallback>
                </Avatar>
                <span className="font-medium">{expense.paidBy.name}</span>
              </div>

              {/* OCR Badge */}
              {expense.ocrData && (
                <Badge variant="secondary" className="text-xs">
                  <ScanIcon className="w-3 h-3 mr-1" />
                  OCR Scanned
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
```

### UploadReceiptDialog Component
```tsx
export function UploadReceiptDialog({ open, onClose, tripId, tripMembers }: Props) {
  const [uploading, setUploading] = useState(false);
  const [ocrExtracted, setOcrExtracted] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    category: "food",
    paidBy: tripMembers.find(m => m.isCurrentUser)?.id || "",
    splitWith: tripMembers.map(m => m.id),
    date: format(new Date(), 'yyyy-MM-dd'),
    notes: "",
  });

  const handleFileUpload = async (file: File) => {
    setUploading(true);

    // Simulate OCR processing
    setTimeout(() => {
      // Mock OCR extraction
      setFormData({
        ...formData,
        title: "Restaurant La Rambla",
        amount: "142.50",
        category: "food",
        date: "2025-11-22",
      });
      setOcrExtracted(true);
      setUploading(false);
    }, 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Upload Receipt</DialogTitle>
          <DialogDescription>
            Upload a photo or PDF of your receipt. We'll extract the details automatically.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* File Upload */}
          <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer">
            <UploadIcon className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
            <p className="font-medium">Click to upload or drag and drop</p>
            <p className="text-sm text-muted-foreground">
              PNG, JPG or PDF (max 10MB)
            </p>
            <input
              type="file"
              className="hidden"
              accept="image/*,.pdf"
              onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
            />
          </div>

          {uploading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <LoaderIcon className="w-4 h-4 animate-spin" />
              <span>Scanning receipt with OCR...</span>
            </div>
          )}

          {ocrExtracted && (
            <Alert>
              <ScanIcon className="w-4 h-4" />
              <AlertTitle>Receipt scanned!</AlertTitle>
              <AlertDescription>
                We've extracted the details below. Please review and confirm.
              </AlertDescription>
            </Alert>
          )}

          {/* Form Fields */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label htmlFor="title">Description</Label>
              <Input
                id="title"
                placeholder="e.g., Dinner at Restaurant"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
              />
            </div>

            <div>
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={formData.amount}
                onChange={(e) => setFormData({...formData, amount: e.target.value})}
              />
            </div>

            <div>
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
              />
            </div>

            <div>
              <Label htmlFor="category">Category</Label>
              <Select value={formData.category} onValueChange={(v) => setFormData({...formData, category: v})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="food">Food & Drinks</SelectItem>
                  <SelectItem value="accommodation">Accommodation</SelectItem>
                  <SelectItem value="transport">Transport</SelectItem>
                  <SelectItem value="activities">Activities</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="paidBy">Paid By</Label>
              <Select value={formData.paidBy} onValueChange={(v) => setFormData({...formData, paidBy: v})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {tripMembers.map(member => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="col-span-2">
              <Label>Split With</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {tripMembers.map(member => (
                  <div key={member.id} className="flex items-center gap-2">
                    <Checkbox
                      checked={formData.splitWith.includes(member.id)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setFormData({...formData, splitWith: [...formData.splitWith, member.id]});
                        } else {
                          setFormData({...formData, splitWith: formData.splitWith.filter(id => id !== member.id)});
                        }
                      }}
                    />
                    <Avatar className="w-6 h-6">
                      <AvatarFallback className="text-xs">{member.avatar}</AvatarFallback>
                    </Avatar>
                    <span className="text-sm">{member.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-span-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                placeholder="Add any additional notes..."
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button>Add Expense</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

### Mock Data
```tsx
const MOCK_EXPENSES: Expense[] = [
  {
    id: "e1",
    tripId: "t2",
    title: "Ski Pass - Day 1",
    amount: 89.00,
    currency: "€",
    category: "activities",
    paidBy: { id: "u1", name: "You", email: "you@example.com", avatar: "YO", isCurrentUser: true },
    splitWith: ["u1", "u5", "u6"],
    date: "2025-11-20",
    receiptThumb: "/placeholder-receipt.jpg",
    notes: "Full day ski pass at Chamonix",
    ocrData: {
      vendor: "Chamonix Ski Resort",
      amount: 89.00,
      date: "2025-11-20",
      category: "activities",
    },
    createdAt: "2025-11-20T10:30:00Z",
  },
  // Add 15-20 more expenses
];
```

---

## Tab 3: Settlement

### Component Structure
```
expenses/
├── components/
│   ├── SettlementView.tsx
│   ├── BalanceSummary.tsx
│   ├── SettlementSuggestions.tsx
│   ├── SpendingByPersonChart.tsx
│   └── SpendingByCategoryChart.tsx
```

### SettlementView Component
```tsx
export interface Balance {
  member: TripMember;
  spent: number;
  share: number;
  balance: number; // positive = owed, negative = owes
}

export interface Settlement {
  from: TripMember;
  to: TripMember;
  amount: number;
}

export function SettlementView() {
  const [activeTrip, setActiveTrip] = useState<string>("t2");
  const trip = MOCK_TRIPS.find(t => t.id === activeTrip);
  const expenses = MOCK_EXPENSES.filter(e => e.tripId === activeTrip);

  // Calculate balances
  const balances = calculateBalances(trip, expenses);
  const settlements = calculateSettlements(balances);

  return (
    <div className="space-y-6">
      {/* Trip Selector */}
      <Select value={activeTrip} onValueChange={setActiveTrip}>
        <SelectTrigger className="w-64">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {MOCK_TRIPS.map(trip => (
            <SelectItem key={trip.id} value={trip.id}>
              {trip.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Balance Summary */}
      <BalanceSummary balances={balances} trip={trip} />

      {/* Settlement Suggestions */}
      <SettlementSuggestions settlements={settlements} trip={trip} />

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6">
        <SpendingByPersonChart expenses={expenses} members={trip?.members || []} />
        <SpendingByCategoryChart expenses={expenses} />
      </div>
    </div>
  );
}

function calculateBalances(trip: Trip | undefined, expenses: Expense[]): Balance[] {
  if (!trip) return [];

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const sharePerPerson = totalExpenses / trip.members.length;

  return trip.members.map(member => {
    const spent = expenses
      .filter(e => e.paidBy.id === member.id)
      .reduce((sum, e) => sum + e.amount, 0);

    const share = expenses
      .filter(e => e.splitWith.includes(member.id))
      .reduce((sum, e) => sum + (e.amount / e.splitWith.length), 0);

    return {
      member,
      spent,
      share,
      balance: spent - share,
    };
  });
}

function calculateSettlements(balances: Balance[]): Settlement[] {
  // Simple algorithm: those who overpaid get paid by those who underpaid
  const creditors = balances.filter(b => b.balance > 0).sort((a, b) => b.balance - a.balance);
  const debtors = balances.filter(b => b.balance < 0).sort((a, b) => a.balance - b.balance);

  const settlements: Settlement[] = [];

  let i = 0, j = 0;
  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];
    const amount = Math.min(creditor.balance, Math.abs(debtor.balance));

    settlements.push({
      from: debtor.member,
      to: creditor.member,
      amount,
    });

    creditor.balance -= amount;
    debtor.balance += amount;

    if (creditor.balance === 0) i++;
    if (debtor.balance === 0) j++;
  }

  return settlements;
}
```

### BalanceSummary Component
```tsx
export function BalanceSummary({ balances, trip }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Balance Summary</CardTitle>
        <CardDescription>Who owes what for {trip?.name}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {balances.map(balance => (
            <div key={balance.member.id} className="flex items-center gap-4">
              <Avatar>
                <AvatarFallback>{balance.member.avatar}</AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <p className="font-medium">{balance.member.name}</p>
                <div className="flex gap-4 text-sm text-muted-foreground">
                  <span>Spent: {trip?.currency}{balance.spent.toFixed(2)}</span>
                  <span>Share: {trip?.currency}{balance.share.toFixed(2)}</span>
                </div>
              </div>

              <div className="text-right">
                {balance.balance > 0 ? (
                  <div>
                    <p className="text-lg font-bold text-green-600">
                      +{trip?.currency}{balance.balance.toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground">is owed</p>
                  </div>
                ) : balance.balance < 0 ? (
                  <div>
                    <p className="text-lg font-bold text-red-600">
                      -{trip?.currency}{Math.abs(balance.balance).toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground">owes</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-lg font-bold text-muted-foreground">
                      {trip?.currency}0.00
                    </p>
                    <p className="text-xs text-muted-foreground">settled</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
```

### SettlementSuggestions Component
```tsx
export function SettlementSuggestions({ settlements, trip }: Props) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Settlement Suggestions</CardTitle>
            <CardDescription>
              Minimize transactions with {settlements.length} payment{settlements.length !== 1 ? 's' : ''}
            </CardDescription>
          </div>
          <Button variant="outline">
            <ShareIcon className="w-4 h-4 mr-2" />
            Share
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {settlements.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <CheckCircleIcon className="w-12 h-12 mx-auto mb-2 text-green-600" />
            <p className="font-medium">All settled up!</p>
            <p className="text-sm">No payments needed for this trip.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {settlements.map((settlement, index) => (
              <div key={index} className="flex items-center gap-4 p-4 rounded-lg border bg-muted/30">
                <Avatar>
                  <AvatarFallback>{settlement.from.avatar}</AvatarFallback>
                </Avatar>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{settlement.from.name}</span>
                    <ArrowRightIcon className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium">{settlement.to.name}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Payment {index + 1} of {settlements.length}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-2xl font-bold text-primary">
                    {trip?.currency}{settlement.amount.toFixed(2)}
                  </p>
                  <Button size="sm" variant="outline" className="mt-2">
                    Mark Paid
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
```

### SpendingByPersonChart Component
```tsx
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function SpendingByPersonChart({ expenses, members }: Props) {
  const data = members.map(member => {
    const spent = expenses
      .filter(e => e.paidBy.id === member.id)
      .reduce((sum, e) => sum + e.amount, 0);

    return {
      name: member.name,
      spent: spent,
    };
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending by Person</CardTitle>
        <CardDescription>Total paid by each member</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip formatter={(value) => `€${value}`} />
            <Bar dataKey="spent" fill="hsl(var(--primary))" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
```

### SpendingByCategoryChart Component
```tsx
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

export function SpendingByCategoryChart({ expenses }: Props) {
  const categoryTotals = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {} as Record<string, number>);

  const data = Object.entries(categoryTotals).map(([category, amount]) => ({
    name: category,
    value: amount,
  }));

  const COLORS = {
    food: '#f97316',
    accommodation: '#3b82f6',
    transport: '#22c55e',
    activities: '#a855f7',
    other: '#94a3b8',
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending by Category</CardTitle>
        <CardDescription>Breakdown of expenses</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={(entry) => `${entry.name}: €${entry.value.toFixed(0)}`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => `€${value}`} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
```

---

## Tab 4: Receipts

### Component Structure
```
expenses/
├── components/
│   ├── ReceiptsGallery.tsx
│   ├── ReceiptPreviewDialog.tsx
│   └── ReceiptFilters.tsx
```

### ReceiptsGallery Component
```tsx
export function ReceiptsGallery() {
  const [activeTrip, setActiveTrip] = useState<string>("t2");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedReceipt, setSelectedReceipt] = useState<Expense | null>(null);

  const trip = MOCK_TRIPS.find(t => t.id === activeTrip);
  const receipts = MOCK_EXPENSES.filter(e => e.tripId === activeTrip && e.receiptUrl);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <Select value={activeTrip} onValueChange={setActiveTrip}>
          <SelectTrigger className="w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MOCK_TRIPS.map(trip => (
              <SelectItem key={trip.id} value={trip.id}>
                {trip.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex gap-2">
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as any)}>
            <TabsList>
              <TabsTrigger value="grid">
                <GridIcon className="w-4 h-4" />
              </TabsTrigger>
              <TabsTrigger value="list">
                <ListIcon className="w-4 h-4" />
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Button variant="outline">
            <DownloadIcon className="w-4 h-4 mr-2" />
            Export All
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Receipts</CardDescription>
            <CardTitle className="text-3xl">{receipts.length}</CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Value</CardDescription>
            <CardTitle className="text-3xl">
              {trip?.currency}{receipts.reduce((sum, r) => sum + r.amount, 0).toFixed(2)}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>OCR Scanned</CardDescription>
            <CardTitle className="text-3xl">
              {receipts.filter(r => r.ocrData).length}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Gallery */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-4 gap-4">
          {receipts.map(receipt => (
            <Card
              key={receipt.id}
              className="cursor-pointer hover:shadow-md transition-shadow overflow-hidden"
              onClick={() => setSelectedReceipt(receipt)}
            >
              <div className="aspect-square bg-muted flex items-center justify-center">
                {receipt.receiptThumb ? (
                  <img
                    src={receipt.receiptThumb}
                    alt={receipt.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ReceiptIcon className="w-16 h-16 text-muted-foreground" />
                )}
              </div>
              <CardContent className="p-3">
                <p className="text-sm font-medium truncate">{receipt.title}</p>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(receipt.date), 'MMM d, yyyy')}
                </p>
                <p className="text-lg font-bold text-primary mt-1">
                  {receipt.currency}{receipt.amount.toFixed(2)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Receipt</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Paid By</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {receipts.map(receipt => (
                  <TableRow
                    key={receipt.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => setSelectedReceipt(receipt)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded bg-muted flex items-center justify-center flex-shrink-0">
                          <ReceiptIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-medium">{receipt.title}</p>
                          {receipt.ocrData && (
                            <Badge variant="secondary" className="text-xs">OCR</Badge>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{format(new Date(receipt.date), 'MMM d, yyyy')}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{receipt.category}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {receipt.currency}{receipt.amount.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="w-6 h-6">
                          <AvatarFallback className="text-xs">
                            {receipt.paidBy.avatar}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm">{receipt.paidBy.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">
                        <DownloadIcon className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Receipt Preview Dialog */}
      <ReceiptPreviewDialog
        expense={selectedReceipt}
        open={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
      />
    </div>
  );
}
```

---

## Implementation Steps

1. Create main `Expenses.tsx` with tabs
2. Create all Tab 1 components (Trips)
3. Create all Tab 2 components (Expenses)
4. Create all Tab 3 components (Settlement)
5. Create all Tab 4 components (Receipts)
6. Add comprehensive mock data
7. Test all functionality

---

## Success Criteria

- ✅ 4 tabs fully implemented
- ✅ Trip creation and management
- ✅ Receipt upload with mock OCR
- ✅ Settlement calculations with balance summary
- ✅ Receipt gallery with grid/list views
- ✅ All charts render correctly
- ✅ Responsive design
- ✅ Dark mode support

---

## Estimated Effort

- Tab structure: 1 hour
- Trips tab: 3-4 hours
- Expenses tab: 4-5 hours
- Settlement tab: 4-5 hours
- Receipts tab: 3 hours
- Mock data: 2 hours
- Testing: 2 hours

**Total: ~20-24 hours**
