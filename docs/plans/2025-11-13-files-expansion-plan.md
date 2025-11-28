# Files Expansion - Implementation Plan

**Date:** 2025-11-13
**Feature:** Files / File Manager
**Current State:** Single page with Grid/List view and upload
**Target State:** 3 tabs (All Files, Recent, Shared)
**Priority:** Tier 2 (Medium Feature)

---

## Tab 1: All Files (Enhance Existing)

**Keep:**
- Grid/List toggle
- Upload dropzone
- File type icons
- Context menu

**Add:**
- Breadcrumb navigation (mock folders)
- Advanced filters (file type, size, date)
- Bulk selection + actions
- Sort by (name, size, date modified)

```tsx
<div className="flex items-center gap-2 mb-4">
  {/* Breadcrumbs */}
  <Breadcrumb>
    <BreadcrumbItem>All Files</BreadcrumbItem>
    <BreadcrumbItem>Documents</BreadcrumbItem>
    <BreadcrumbItem>Reports</BreadcrumbItem>
  </Breadcrumb>

  {/* Filters */}
  <Select>
    <SelectItem value="all">All Types</SelectItem>
    <SelectItem value="pdf">PDF</SelectItem>
    <SelectItem value="image">Images</SelectItem>
    <SelectItem value="doc">Documents</SelectItem>
  </Select>

  <Select>
    <SelectItem value="date">Sort by Date</SelectItem>
    <SelectItem value="name">Sort by Name</SelectItem>
    <SelectItem value="size">Sort by Size</SelectItem>
  </Select>
</div>
```

---

## Tab 2: Recent (NEW)

Recently viewed/modified files:

```tsx
export function RecentFiles() {
  const recentFiles = MOCK_FILES
    .sort((a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime())
    .slice(0, 20);

  return (
    <div className="space-y-4">
      <h2>Recently Modified</h2>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Modified</TableHead>
              <TableHead>Size</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentFiles.map(file => (
              <TableRow key={file.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <FileIcon type={file.type} />
                    <span>{file.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  {formatDistanceToNow(new Date(file.modifiedAt), { addSuffix: true })}
                </TableCell>
                <TableCell>{formatFileSize(file.size)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <h2>Recently Viewed</h2>
      {/* Same table structure */}
    </div>
  );
}
```

---

## Tab 3: Shared (NEW)

Files shared with team:

```tsx
export interface SharedFile extends File {
  sharedWith: {
    id: string;
    name: string;
    avatar: string;
    permission: "view" | "edit";
  }[];
  sharedBy: {
    id: string;
    name: string;
    avatar: string;
  };
  shareLink?: string;
  sharedAt: string;
}

export function SharedFiles() {
  const sharedFiles = MOCK_SHARED_FILES;

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h2>Shared Files</h2>
        <Button>
          <ShareIcon className="w-4 h-4 mr-2" />
          Share File
        </Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Shared With</TableHead>
              <TableHead>Shared By</TableHead>
              <TableHead>Permission</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sharedFiles.map(file => (
              <TableRow key={file.id}>
                <TableCell>{file.name}</TableCell>
                <TableCell>
                  <div className="flex -space-x-2">
                    {file.sharedWith.slice(0, 3).map(user => (
                      <Avatar key={user.id} className="w-6 h-6 border-2 border-background">
                        <AvatarFallback>{user.avatar}</AvatarFallback>
                      </Avatar>
                    ))}
                    {file.sharedWith.length > 3 && (
                      <Avatar className="w-6 h-6 border-2 border-background">
                        <AvatarFallback>+{file.sharedWith.length - 3}</AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="w-6 h-6">
                      <AvatarFallback>{file.sharedBy.avatar}</AvatarFallback>
                    </Avatar>
                    <span>{file.sharedBy.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">
                    {file.sharedWith[0].permission}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm">
                    Manage Access
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
```

---

## Mock Data Extension

```tsx
const MOCK_FILES = [
  {
    id: "f1",
    name: "Project Proposal.pdf",
    type: "pdf",
    size: 2458000, // bytes
    createdAt: "2025-10-15",
    modifiedAt: "2025-11-10",
    lastViewedAt: "2025-11-12",
  },
  // Add 20-30 files total
];

const MOCK_SHARED_FILES: SharedFile[] = [
  {
    ...MOCK_FILES[0],
    sharedWith: [
      { id: "u2", name: "Sarah J.", avatar: "SJ", permission: "view" },
      { id: "u3", name: "Michael C.", avatar: "MC", permission: "edit" },
    ],
    sharedBy: { id: "u1", name: "You", avatar: "YO" },
    shareLink: "https://app.example.com/share/abc123",
    sharedAt: "2025-11-05",
  },
  // Add 10-15 shared files
];
```

---

## Implementation Steps

1. Add tabs to Files.tsx
2. Enhance All Files tab (filters, breadcrumbs, bulk actions)
3. Create Recent tab with sorted views
4. Create Shared tab with share management
5. Extend mock data
6. Test all views

---

## Success Criteria

- ✅ 3 tabs functional
- ✅ Enhanced filters and sorting
- ✅ Recent files display
- ✅ Shared files with permissions
- ✅ Responsive design

**Estimated Effort: ~8-10 hours**
