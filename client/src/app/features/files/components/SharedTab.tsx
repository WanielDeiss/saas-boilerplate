import { Card, CardContent } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import {
  File,
  FileText,
  Image,
  Video,
  Music,
  MoreVertical,
  Download,
  Trash2,
  Share2,
  Users,
  Lock,
  Eye,
  Edit,
  UserPlus,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useTranslation } from "react-i18next";

interface SharedFile {
  id: string;
  name: string;
  type: "image" | "video" | "audio" | "document" | "other";
  size: string;
  sharedWith: Array<{
    id: string;
    name: string;
    email: string;
    permission: "view" | "edit" | "admin";
    avatar?: string;
  }>;
  sharedBy: {
    name: string;
    email: string;
  };
  sharedAt: Date;
  link?: string;
}

const MOCK_SHARED_FILES: SharedFile[] = [
  {
    id: "s1",
    name: "Q4-2025-report.pdf",
    type: "document",
    size: "3.2 MB",
    sharedWith: [
      { id: "u1", name: "Sarah Johnson", email: "sarah.j@company.com", permission: "edit" },
      { id: "u2", name: "Michael Chen", email: "michael.c@company.com", permission: "view" },
      { id: "u3", name: "Emily Rodriguez", email: "emily.r@company.com", permission: "view" },
    ],
    sharedBy: { name: "You", email: "you@company.com" },
    sharedAt: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    link: "https://files.app/shared/q4-report",
  },
  {
    id: "s2",
    name: "marketing-assets.zip",
    type: "other",
    size: "125 MB",
    sharedWith: [
      { id: "u4", name: "David Kim", email: "david.k@company.com", permission: "admin" },
      { id: "u5", name: "Lisa Anderson", email: "lisa.a@company.com", permission: "edit" },
    ],
    sharedBy: { name: "David Kim", email: "david.k@company.com" },
    sharedAt: new Date(Date.now() - 1000 * 60 * 60 * 48), // 2 days ago
    link: "https://files.app/shared/marketing-assets",
  },
  {
    id: "s3",
    name: "product-demo.mp4",
    type: "video",
    size: "85.4 MB",
    sharedWith: [
      { id: "u1", name: "Sarah Johnson", email: "sarah.j@company.com", permission: "view" },
      { id: "u6", name: "Team Sales", email: "sales@company.com", permission: "view" },
    ],
    sharedBy: { name: "You", email: "you@company.com" },
    sharedAt: new Date(Date.now() - 1000 * 60 * 60 * 72), // 3 days ago
  },
  {
    id: "s4",
    name: "brand-guidelines.pdf",
    type: "document",
    size: "5.8 MB",
    sharedWith: [
      { id: "u7", name: "All Team Members", email: "team@company.com", permission: "view" },
    ],
    sharedBy: { name: "Emily Rodriguez", email: "emily.r@company.com" },
    sharedAt: new Date(Date.now() - 1000 * 60 * 60 * 120), // 5 days ago
    link: "https://files.app/shared/brand-guidelines",
  },
];

export function SharedTab() {
  const { t } = useTranslation();

  const getFileIcon = (type: SharedFile["type"]) => {
    switch (type) {
      case "image": return <Image className="h-5 w-5 text-blue-500" />;
      case "video": return <Video className="h-5 w-5 text-purple-500" />;
      case "audio": return <Music className="h-5 w-5 text-green-500" />;
      case "document": return <FileText className="h-5 w-5 text-orange-500" />;
      default: return <File className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getPermissionIcon = (permission: "view" | "edit" | "admin") => {
    switch (permission) {
      case "view": return <Eye className="w-3 h-3" />;
      case "edit": return <Edit className="w-3 h-3" />;
      case "admin": return <Lock className="w-3 h-3" />;
    }
  };

  const getPermissionColor = (permission: "view" | "edit" | "admin") => {
    switch (permission) {
      case "view": return "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400";
      case "edit": return "bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400";
      case "admin": return "bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400";
    }
  };

  const totalSharedWith = MOCK_SHARED_FILES.reduce(
    (sum, file) => sum + file.sharedWith.length,
    0
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-1">{t("files.sharedFiles")}</h2>
        <p className="text-muted-foreground">{t("files.sharedFilesDesc")}</p>
      </div>

      {/* Sharing Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <Share2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{MOCK_SHARED_FILES.length}</p>
                <p className="text-xs text-muted-foreground">{t("files.sharedFiles")}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{totalSharedWith}</p>
                <p className="text-xs text-muted-foreground">{t("files.collaborators")}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <Lock className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-semibold">
                  {MOCK_SHARED_FILES.filter(f => f.link).length}
                </p>
                <p className="text-xs text-muted-foreground">{t("files.publicLinks")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Shared Files List */}
      <div className="space-y-4">
        {MOCK_SHARED_FILES.map((file) => (
          <Card key={file.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3 flex-1">
                  {getFileIcon(file.type)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium truncate">{file.name}</p>
                      <Badge variant="outline" className="capitalize">
                        {file.type}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                      <span>{file.size}</span>
                      <span>•</span>
                      <span>{t("files.sharedBy", { name: file.sharedBy.name })}</span>
                      <span>•</span>
                      <span>{formatDistanceToNow(file.sharedAt, { addSuffix: true })}</span>
                    </div>
                  </div>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Download className="h-4 w-4 mr-2" />
                      {t("files.download")}
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Share2 className="h-4 w-4 mr-2" />
                      {t("files.manageSharing")}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive">
                      <Trash2 className="h-4 w-4 mr-2" />
                      {t("files.removeAccess")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Shared With */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <p className="text-sm text-muted-foreground">{t("files.sharedWith")}:</p>
                  <div className="flex -space-x-2">
                    {file.sharedWith.slice(0, 3).map((user) => (
                      <Avatar key={user.id} className="w-7 h-7 border-2 border-background">
                        <AvatarFallback className="text-xs">
                          {user.name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    ))}
                    {file.sharedWith.length > 3 && (
                      <div className="w-7 h-7 rounded-full bg-muted border-2 border-background flex items-center justify-center">
                        <span className="text-xs text-muted-foreground">
                          +{file.sharedWith.length - 3}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <UserPlus className="w-4 h-4 mr-2" />
                      {t("files.manage")}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                      <DialogTitle>{t("files.manageAccess")} - {file.name}</DialogTitle>
                      <DialogDescription>
                        {t("files.controlAccess")}
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                      {/* Add User */}
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <Input placeholder={t("files.enterEmail")} />
                        </div>
                        <Select defaultValue="view">
                          <SelectTrigger className="w-[120px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="view">{t("files.view")}</SelectItem>
                            <SelectItem value="edit">{t("files.edit")}</SelectItem>
                            <SelectItem value="admin">{t("files.admin")}</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button>{t("common.add")}</Button>
                      </div>

                      {/* Current Users */}
                      <div className="space-y-2">
                        <Label>{t("files.peopleWithAccess")}</Label>
                        <div className="space-y-2 max-h-[300px] overflow-y-auto">
                          {file.sharedWith.map((user) => (
                            <div
                              key={user.id}
                              className="flex items-center justify-between p-2 rounded-lg hover:bg-accent"
                            >
                              <div className="flex items-center gap-2">
                                <Avatar className="w-8 h-8">
                                  <AvatarFallback className="text-xs">
                                    {user.name.substring(0, 2).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="text-sm font-medium">{user.name}</p>
                                  <p className="text-xs text-muted-foreground">{user.email}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant="secondary"
                                  className={`text-xs ${getPermissionColor(user.permission)}`}
                                >
                                  <span className="mr-1">{getPermissionIcon(user.permission)}</span>
                                  {user.permission}
                                </Badge>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Public Link */}
                      {file.link && (
                        <div className="space-y-2">
                          <Label>{t("files.publicLink")}</Label>
                          <div className="flex gap-2">
                            <Input value={file.link} readOnly />
                            <Button variant="outline">{t("files.copy")}</Button>
                          </div>
                        </div>
                      )}
                    </div>

                    <DialogFooter>
                      <Button variant="outline">{t("common.cancel")}</Button>
                      <Button>{t("files.saveChanges")}</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
