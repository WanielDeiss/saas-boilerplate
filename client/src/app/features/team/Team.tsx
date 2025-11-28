import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { UserPlus, MoreVertical, Mail, Shield, User as UserIcon, Trash2, CheckCircle, FolderOpen, Clock, Filter } from "lucide-react";
import { InviteDialog } from "./components/InviteDialog";
import { ActivityLog } from "./components/ActivityLog";
import { formatDistanceToNow } from "date-fns";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "owner" | "admin" | "member";
  avatar: string;
  status: "active" | "invited";
  joinedAt: string;
  lastActive?: Date;
  projects?: number;
  tasksCompleted?: number;
}

// Mock team members - hardcoded for demonstration
const MOCK_TEAM: TeamMember[] = [
  {
    id: "1",
    name: "You",
    email: "you@example.com",
    role: "owner",
    avatar: "YO",
    status: "active",
    joinedAt: "2025-01-15",
    lastActive: new Date(Date.now() - 1000 * 60 * 5), // 5 minutes ago
    projects: 8,
    tasksCompleted: 147,
  },
  {
    id: "2",
    name: "Sarah Johnson",
    email: "sarah@example.com",
    role: "admin",
    avatar: "SJ",
    status: "active",
    joinedAt: "2025-03-22",
    lastActive: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    projects: 6,
    tasksCompleted: 89,
  },
  {
    id: "3",
    name: "Michael Chen",
    email: "michael@example.com",
    role: "member",
    avatar: "MC",
    status: "active",
    joinedAt: "2025-06-10",
    lastActive: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    projects: 4,
    tasksCompleted: 62,
  },
  {
    id: "4",
    name: "Emily Rodriguez",
    email: "emily@example.com",
    role: "member",
    avatar: "ER",
    status: "active",
    joinedAt: "2025-07-18",
    lastActive: new Date(Date.now() - 1000 * 60 * 60 * 6), // 6 hours ago
    projects: 3,
    tasksCompleted: 45,
  },
  {
    id: "5",
    name: "David Kim",
    email: "david@example.com",
    role: "member",
    avatar: "DK",
    status: "invited",
    joinedAt: "2025-11-12",
  },
];

export default function Team() {
  const { t } = useTranslation();
  const [team, setTeam] = useState<TeamMember[]>(MOCK_TEAM);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [roleFilter, setRoleFilter] = useState<TeamMember["role"] | "all">("all");

  const filteredTeam = roleFilter === "all"
    ? team
    : team.filter(m => m.role === roleFilter);

  const updateMemberRole = (memberId: string, newRole: TeamMember["role"]) => {
    setTeam(team.map(member =>
      member.id === memberId ? { ...member, role: newRole } : member
    ));
  };

  const removeMember = (memberId: string) => {
    setTeam(team.filter(member => member.id !== memberId));
  };

  const getRoleBadgeVariant = (role: TeamMember["role"]) => {
    switch (role) {
      case "owner": return "default";
      case "admin": return "secondary";
      case "member": return "outline";
    }
  };

  const getRoleIcon = (role: TeamMember["role"]) => {
    switch (role) {
      case "owner": return <Shield className="h-3 w-3" />;
      case "admin": return <Shield className="h-3 w-3" />;
      case "member": return <UserIcon className="h-3 w-3" />;
    }
  };

  const getRoleColor = (role: TeamMember["role"]) => {
    switch (role) {
      case "owner": return "bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400";
      case "admin": return "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400";
      case "member": return "bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400";
    }
  };

  return (
    <>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold mb-2">{t("team.title")}</h1>
            <p className="text-muted-foreground">
              {t("team.description")}
            </p>
          </div>
          <Button onClick={() => setInviteDialogOpen(true)}>
            <UserPlus className="h-4 w-4 mr-2" />
            {t("team.inviteMember")}
          </Button>
        </div>
      </div>

      {/* Team Stats */}
      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                <UserIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{team.length}</p>
                <p className="text-xs text-muted-foreground">{t("team.stats.totalMembers")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-semibold">
                  {team.filter(m => m.status === "active").length}
                </p>
                <p className="text-xs text-muted-foreground">{t("team.stats.activeMembers")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <FolderOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-semibold">
                  {team.reduce((sum, m) => sum + (m.projects || 0), 0)}
                </p>
                <p className="text-xs text-muted-foreground">{t("team.stats.totalProjects")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-2xl font-semibold">
                  {team.reduce((sum, m) => sum + (m.tasksCompleted || 0), 0)}
                </p>
                <p className="text-xs text-muted-foreground">{t("team.stats.tasksCompleted")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="members" className="space-y-6">
        <TabsList>
          <TabsTrigger value="members">{t("team.tabs.members")}</TabsTrigger>
          <TabsTrigger value="activity">{t("team.tabs.activity")}</TabsTrigger>
        </TabsList>

        <TabsContent value="members" className="space-y-6">
          {/* Filter */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{t("team.filterByRole")}:</span>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant={roleFilter === "all" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setRoleFilter("all")}
                  >
                    {t("team.all")}
                  </Button>
                  <Button
                    variant={roleFilter === "owner" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setRoleFilter("owner")}
                  >
                    {t("team.roles.owners")}
                  </Button>
                  <Button
                    variant={roleFilter === "admin" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setRoleFilter("admin")}
                  >
                    {t("team.roles.admins")}
                  </Button>
                  <Button
                    variant={roleFilter === "member" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setRoleFilter("member")}
                  >
                    {t("team.roles.members")}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Team Members Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTeam.map((member) => (
              <Card key={member.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback>{member.avatar}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className="font-semibold">{member.name}</h4>
                        <p className="text-sm text-muted-foreground">{member.email}</p>
                      </div>
                    </div>
                    {member.role !== "owner" && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {member.status === "invited" && (
                            <DropdownMenuItem>
                              <Mail className="h-4 w-4 mr-2" />
                              {t("team.resendInvite")}
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => removeMember(member.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            {t("team.remove")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{t("team.role")}</span>
                      {member.role === "owner" ? (
                        <Badge className={getRoleColor(member.role)}>
                          {getRoleIcon(member.role)}
                          <span className="ml-1 capitalize">{t(`team.roles.${member.role}`)}</span>
                        </Badge>
                      ) : (
                        <Select
                          value={member.role}
                          onValueChange={(value) => updateMemberRole(member.id, value as TeamMember["role"])}
                        >
                          <SelectTrigger className="w-32 h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">{t("team.roles.admin")}</SelectItem>
                            <SelectItem value="member">{t("team.roles.member")}</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{t("team.status")}</span>
                      <Badge variant={member.status === "active" ? "default" : "secondary"}>
                        {t(`team.statuses.${member.status}`)}
                      </Badge>
                    </div>

                    {member.status === "active" && (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">{t("team.projects")}</span>
                          <span className="text-sm font-medium">{member.projects}</span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">{t("team.tasks")}</span>
                          <span className="text-sm font-medium">{member.tasksCompleted}</span>
                        </div>

                        {member.lastActive && (
                          <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2 border-t">
                            <Clock className="w-3 h-3" />
                            <span>{t("team.active")} {formatDistanceToNow(member.lastActive, { addSuffix: true })}</span>
                          </div>
                        )}
                      </>
                    )}

                    {member.status === "invited" && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">{t("team.invited")}</span>
                        <span className="text-sm font-medium">
                          {new Date(member.joinedAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="activity">
          <ActivityLog />
        </TabsContent>
      </Tabs>

      <InviteDialog
        open={inviteDialogOpen}
        onClose={() => setInviteDialogOpen(false)}
      />
    </>
  );
}
