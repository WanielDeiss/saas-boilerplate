import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Button } from "@/shared/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Switch } from "@/shared/components/ui/switch";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/shared/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import { Upload } from "lucide-react";
import { useAuth } from "@/shared/hooks/use-auth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/shared/hooks/use-toast";
import Billing from "@/app/features/billing/Billing";
import { useUpdateProfile, useDeleteAccount, useChangePassword } from './hooks/use-settings-api';
import { useRestartOnboarding } from "@/shared/hooks/use-onboarding";

export function SettingsTabs() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [locale, setLocale] = useState(user?.locale || "en");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Profile update mutation
  const updateProfileMutation = useUpdateProfile();
  const deleteAccountMutation = useDeleteAccount();
  const changePasswordMutation = useChangePassword();
  const restartOnboardingMutation = useRestartOnboarding();

  // Update state when user data changes
  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || "");
      setLastName(user.lastName || "");
      setLocale(user.locale || "en");
    }
  }, [user]);

  // Avatar upload mutation
  const uploadAvatarMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await fetch('/api/user/avatar', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Upload failed');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      toast({
        title: t("common.success"),
        description: t("settings.profile.avatarUpdated"),
      });
    },
    onError: (error: Error) => {
      toast({
        title: t("common.error"),
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: t("common.error"),
          description: t("settings.profile.fileSizeError"),
          variant: 'destructive',
        });
        return;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: t("common.error"),
          description: t("settings.profile.fileTypeError"),
          variant: 'destructive',
        });
        return;
      }

      uploadAvatarMutation.mutate(file);
    }
  };

  const handleSaveProfile = () => {
    updateProfileMutation.mutate({
      firstName: firstName || undefined,
      lastName: lastName || undefined,
      locale,
    });
  };

  const handleDeleteAccount = () => {
    deleteAccountMutation.mutate();
  };

  const handleChangePassword = () => {
    if (newPassword !== confirmPassword) {
      toast({
        title: t("common.error"),
        description: t("settings.account.passwordMismatch"),
        variant: 'destructive',
      });
      return;
    }

    changePasswordMutation.mutate(
      {
        currentPassword,
        newPassword,
      },
      {
        onSuccess: () => {
          setShowPasswordDialog(false);
          setCurrentPassword('');
          setNewPassword('');
          setConfirmPassword('');
        },
      }
    );
  };

  const handleRestartOnboarding = () => {
    restartOnboardingMutation.mutate(undefined, {
      onSuccess: () => {
        toast({
          title: "Onboarding Restarted",
          description: "Reload the page to start the onboarding process again.",
        });
        // Reload page after 2 seconds
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      },
      onError: () => {
        toast({
          title: t("common.error"),
          description: "Failed to restart onboarding. Please try again.",
          variant: 'destructive',
        });
      },
    });
  };

  return (
    <Tabs defaultValue="profile" className="w-full">
      <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3" data-testid="tabs-settings">
        <TabsTrigger value="profile" data-testid="tab-profile">{t("settings.profile.title")}</TabsTrigger>
        <TabsTrigger value="account" data-testid="tab-account">{t("settings.account.title")}</TabsTrigger>
        <TabsTrigger value="billing" data-testid="tab-billing">{t("settings.billing.title")}</TabsTrigger>
      </TabsList>

      <TabsContent value="profile" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>{t("settings.profile.subtitle")}</CardTitle>
            <CardDescription>
              {t("settings.profile.description")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-6">
              <Avatar className="h-24 w-24">
                <AvatarImage
                  src={user?.profileImageUrl || undefined}
                  onError={(e) => {
                    // Hide broken image, show fallback
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <AvatarFallback className="text-lg">
                  {firstName && lastName ? `${firstName[0]}${lastName[0]}` : user?.email?.[0].toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  data-testid="button-upload-avatar"
                  className="hover-elevate active-elevate-2"
                  onClick={handleAvatarClick}
                  disabled={uploadAvatarMutation.isPending}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  {uploadAvatarMutation.isPending ? t("settings.profile.uploading") : t("settings.profile.uploadPhoto")}
                </Button>
                <p className="text-xs text-muted-foreground mt-2">
                  {t("settings.profile.maxFileSize")}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">{t("settings.profile.firstName")}</Label>
                <Input
                  id="firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  data-testid="input-first-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">{t("settings.profile.lastName")}</Label>
                <Input
                  id="lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  data-testid="input-last-name"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">{t("settings.profile.email")}</Label>
              <Input
                id="email"
                type="email"
                value={user?.email || ""}
                disabled
                data-testid="input-email"
              />
              <p className="text-xs text-muted-foreground">
                {t("settings.profile.emailHelp")}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="locale">{t("settings.profile.language")}</Label>
              <Select value={locale} onValueChange={(value) => setLocale(value as "en" | "de")}>
                <SelectTrigger data-testid="select-locale">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="de">Deutsch</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              data-testid="button-save-profile"
              className="hover-elevate active-elevate-2"
              onClick={handleSaveProfile}
              disabled={updateProfileMutation.isPending}
            >
              {updateProfileMutation.isPending ? t("settings.profile.saving") : t("settings.profile.saveChanges")}
            </Button>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="account" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>{t("settings.account.subtitle")}</CardTitle>
            <CardDescription>
              {t("settings.account.description")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium mb-4">{t("settings.account.password")}</h3>
                <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      data-testid="button-change-password"
                      className="hover-elevate active-elevate-2"
                      disabled={user?.authProvider !== "email"}
                      title={user?.authProvider !== "email" ? t("settings.account.oauthPasswordHelp") : undefined}
                    >
                      {t("settings.account.changePassword")}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{t("settings.account.changePassword")}</DialogTitle>
                      <DialogDescription>
                        {t("settings.account.passwordChangeDescription")}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="current-password">{t("settings.account.currentPassword")}</Label>
                        <Input
                          id="current-password"
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          data-testid="input-current-password"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="new-password">{t("settings.account.newPassword")}</Label>
                        <Input
                          id="new-password"
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          data-testid="input-new-password"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirm-password">{t("settings.account.confirmPassword")}</Label>
                        <Input
                          id="confirm-password"
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          data-testid="input-confirm-password"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setShowPasswordDialog(false)}
                      >
                        {t("common.cancel")}
                      </Button>
                      <Button
                        onClick={handleChangePassword}
                        disabled={changePasswordMutation.isPending || !currentPassword || !newPassword || !confirmPassword}
                        data-testid="button-submit-password-change"
                      >
                        {changePasswordMutation.isPending ? t("settings.account.changing") : t("settings.account.changePassword")}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="email-notifications">{t("settings.account.emailNotifications")}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t("settings.account.emailNotificationsHelp")}
                  </p>
                </div>
                <Switch
                  id="email-notifications"
                  checked={emailNotifications}
                  onCheckedChange={setEmailNotifications}
                  data-testid="switch-email-notifications"
                />
              </div>

              <div className="pt-6 border-t">
                <h3 className="text-sm font-medium mb-2">
                  Onboarding
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Restart the onboarding process to see the setup guide and product tour again.
                </p>
                <Button
                  variant="outline"
                  onClick={handleRestartOnboarding}
                  disabled={restartOnboardingMutation.isPending}
                  data-testid="button-restart-onboarding"
                  className="hover-elevate active-elevate-2"
                >
                  {restartOnboardingMutation.isPending ? "Restarting..." : "Restart Onboarding"}
                </Button>
              </div>
            </div>

            <div className="pt-6 border-t">
              <h3 className="text-sm font-medium mb-2 text-destructive">
                {t("settings.account.deleteAccount")}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                {t("settings.account.deleteAccountDescription")}
              </p>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="destructive"
                    data-testid="button-delete-account"
                    className="hover-elevate active-elevate-2"
                  >
                    {t("settings.account.deleteAccount")}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>{t("settings.account.deleteConfirmTitle")}</AlertDialogTitle>
                    <AlertDialogDescription>
                      {t("settings.account.deleteConfirmDescription")}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel data-testid="button-cancel-delete">
                      {t("common.cancel")}
                    </AlertDialogCancel>
                    <AlertDialogAction
                      data-testid="button-confirm-delete"
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      onClick={handleDeleteAccount}
                      disabled={deleteAccountMutation.isPending}
                    >
                      {deleteAccountMutation.isPending ? t("settings.account.deleting") : t("settings.account.deleteAccount")}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="billing" className="space-y-4">
        <Billing />
      </TabsContent>
    </Tabs>
  );
}
