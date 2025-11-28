import { Card, CardContent } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
  File,
  FileText,
  Image,
  Video,
  Music,
  MoreVertical,
  Download,
  Trash2,
  Clock,
  Eye,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useTranslation } from "react-i18next";

interface RecentFile {
  id: string;
  name: string;
  type: "image" | "video" | "audio" | "document" | "other";
  size: string;
  lastViewed: Date;
  lastModified: Date;
  views: number;
}

const MOCK_RECENT_FILES: RecentFile[] = [
  {
    id: "r1",
    name: "presentation.pdf",
    type: "document",
    size: "1.8 MB",
    lastViewed: new Date(Date.now() - 1000 * 60 * 15), // 15 minutes ago
    lastModified: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    views: 8,
  },
  {
    id: "r2",
    name: "logo-design.svg",
    type: "image",
    size: "234 KB",
    lastViewed: new Date(Date.now() - 1000 * 60 * 45), // 45 minutes ago
    lastModified: new Date(Date.now() - 1000 * 60 * 60 * 5), // 5 hours ago
    views: 12,
  },
  {
    id: "r3",
    name: "product-screenshot.png",
    type: "image",
    size: "2.4 MB",
    lastViewed: new Date(Date.now() - 1000 * 60 * 60 * 3), // 3 hours ago
    lastModified: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    views: 24,
  },
  {
    id: "r4",
    name: "demo-video.mp4",
    type: "video",
    size: "45.2 MB",
    lastViewed: new Date(Date.now() - 1000 * 60 * 60 * 6), // 6 hours ago
    lastModified: new Date(Date.now() - 1000 * 60 * 60 * 48), // 2 days ago
    views: 16,
  },
  {
    id: "r5",
    name: "user-guide.docx",
    type: "document",
    size: "512 KB",
    lastViewed: new Date(Date.now() - 1000 * 60 * 60 * 12), // 12 hours ago
    lastModified: new Date(Date.now() - 1000 * 60 * 60 * 72), // 3 days ago
    views: 5,
  },
  {
    id: "r6",
    name: "background-music.mp3",
    type: "audio",
    size: "3.6 MB",
    lastViewed: new Date(Date.now() - 1000 * 60 * 60 * 20), // 20 hours ago
    lastModified: new Date(Date.now() - 1000 * 60 * 60 * 96), // 4 days ago
    views: 3,
  },
];

export function RecentTab() {
  const { t } = useTranslation();

  const getFileIcon = (type: RecentFile["type"]) => {
    switch (type) {
      case "image": return <Image className="h-5 w-5 text-blue-500" />;
      case "video": return <Video className="h-5 w-5 text-purple-500" />;
      case "audio": return <Music className="h-5 w-5 text-green-500" />;
      case "document": return <FileText className="h-5 w-5 text-orange-500" />;
      default: return <File className="h-5 w-5 text-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-1">{t("files.recentFiles")}</h2>
        <p className="text-muted-foreground">{t("files.recentFilesDescription")}</p>
      </div>

      {/* Recent Activity Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{MOCK_RECENT_FILES.length}</p>
                <p className="text-xs text-muted-foreground">{t("files.recentlyAccessed")}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                <Eye className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-semibold">
                  {MOCK_RECENT_FILES.reduce((sum, file) => sum + file.views, 0)}
                </p>
                <p className="text-xs text-muted-foreground">{t("files.totalViews")}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-semibold">
                  {MOCK_RECENT_FILES.filter(f => f.type === "document").length}
                </p>
                <p className="text-xs text-muted-foreground">{t("files.documents")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Files List */}
      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {MOCK_RECENT_FILES.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between p-4 hover:bg-accent transition-colors"
              >
                <div className="flex items-center gap-3 flex-1">
                  {getFileIcon(file.type)}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{file.name}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                      <span>{file.size}</span>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        <span>{t("files.viewsCount", { count: file.views })}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right hidden md:block">
                    <p className="text-xs text-muted-foreground">
                      {t("files.viewed")} {formatDistanceToNow(file.lastViewed, { addSuffix: true })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t("files.modified")} {formatDistanceToNow(file.lastModified, { addSuffix: true })}
                    </p>
                  </div>

                  <Badge variant="outline" className="capitalize">
                    {file.type}
                  </Badge>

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
                      <DropdownMenuItem className="text-destructive">
                        <Trash2 className="h-4 w-4 mr-2" />
                        {t("files.delete")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
