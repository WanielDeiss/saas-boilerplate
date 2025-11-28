/**
 * File Manager - DEMO FEATURE
 *
 * Demonstrates file upload and sharing patterns.
 * UI complete with mock data. Add backend API + storage for production.
 */

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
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
  Grid3x3,
  List,
  Upload,
  Search,
  MoreVertical,
  Download,
  Trash2,
} from "lucide-react";
import { RecentTab } from "./components/RecentTab";
import { SharedTab } from "./components/SharedTab";

interface FileItem {
  id: string;
  name: string;
  type: "image" | "video" | "audio" | "document" | "other";
  size: string;
  uploadedAt: string;
}

// Mock files - hardcoded for demonstration
const MOCK_FILES: FileItem[] = [
  {
    id: "1",
    name: "product-screenshot.png",
    type: "image",
    size: "2.4 MB",
    uploadedAt: "2025-11-10"
  },
  {
    id: "2",
    name: "demo-video.mp4",
    type: "video",
    size: "45.2 MB",
    uploadedAt: "2025-11-08"
  },
  {
    id: "3",
    name: "presentation.pdf",
    type: "document",
    size: "1.8 MB",
    uploadedAt: "2025-11-12"
  },
  {
    id: "4",
    name: "logo-design.svg",
    type: "image",
    size: "234 KB",
    uploadedAt: "2025-11-11"
  },
  {
    id: "5",
    name: "background-music.mp3",
    type: "audio",
    size: "3.6 MB",
    uploadedAt: "2025-11-09"
  },
  {
    id: "6",
    name: "user-guide.docx",
    type: "document",
    size: "512 KB",
    uploadedAt: "2025-11-07"
  }
];

export default function Files() {
  const { t } = useTranslation();
  const [files] = useState<FileItem[]>(MOCK_FILES);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredFiles = files.filter(file =>
    file.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getFileIcon = (type: FileItem["type"]) => {
    switch (type) {
      case "image": return <Image className="h-8 w-8 text-blue-500" />;
      case "video": return <Video className="h-8 w-8 text-purple-500" />;
      case "audio": return <Music className="h-8 w-8 text-green-500" />;
      case "document": return <FileText className="h-8 w-8 text-orange-500" />;
      default: return <File className="h-8 w-8 text-muted-foreground" />;
    }
  };

  const getFileTypeColor = (type: FileItem["type"]) => {
    switch (type) {
      case "image": return "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400";
      case "video": return "bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400";
      case "audio": return "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400";
      case "document": return "bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold mb-2">{t("files.title")}</h1>
        <p className="text-muted-foreground">
          {t("files.description")}
        </p>
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all">{t("files.allFiles")}</TabsTrigger>
          <TabsTrigger value="recent">{t("files.recent")}</TabsTrigger>
          <TabsTrigger value="shared">{t("files.shared")}</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          {/* Upload Zone */}
          <Card>
            <CardContent className="p-8">
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="font-semibold mb-1">{t("files.dropFilesToUpload")}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {t("files.orClickToBrowse")}
                </p>
                <Button>{t("files.chooseFiles")}</Button>
              </div>
            </CardContent>
          </Card>

          {/* Toolbar */}
          <div className="flex items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder={t("files.searchFiles")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("grid")}
              >
                <Grid3x3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("list")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Files Grid/List */}
          {viewMode === "grid" ? (
            <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
              {filteredFiles.map((file) => (
                <Card key={file.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className={`p-2 rounded-lg ${getFileTypeColor(file.type)}`}>
                        {getFileIcon(file.type)}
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
                          <DropdownMenuItem className="text-destructive">
                            <Trash2 className="h-4 w-4 mr-2" />
                            {t("files.delete")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <h4 className="font-medium text-sm mb-1 truncate" title={file.name}>
                      {file.name}
                    </h4>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{file.size}</span>
                      <span>{new Date(file.uploadedAt).toLocaleDateString()}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-0">
                <div className="divide-y">
                  {filteredFiles.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between p-4 hover:bg-accent"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        {getFileIcon(file.type)}
                        <div className="flex-1">
                          <p className="font-medium">{file.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {file.size} • {t("files.uploaded")} {new Date(file.uploadedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="capitalize">
                          {t(`files.fileTypes.${file.type}`)}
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
          )}
        </TabsContent>

        <TabsContent value="recent">
          <RecentTab />
        </TabsContent>

        <TabsContent value="shared">
          <SharedTab />
        </TabsContent>
      </Tabs>
    </>
  );
}
