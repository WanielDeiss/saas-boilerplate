import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCreateInvitation } from '../hooks/use-admin-api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { useToast } from '@/shared/hooks/use-toast';
import { Loader2 } from 'lucide-react';

interface AddUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

interface FormData {
  email: string;
  role: 'user' | 'admin';
}

export function AddUserDialog({ open, onOpenChange, onSuccess }: AddUserDialogProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const createInvitation = useCreateInvitation();

  const [formData, setFormData] = useState<FormData>({
    email: '',
    role: 'user',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};

    if (!formData.email.trim()) {
      newErrors.email = t('adminPanel.inviteUserDialog.emailRequired');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t('adminPanel.inviteUserDialog.invalidEmail');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      await createInvitation.mutateAsync({
        email: formData.email.trim(),
        role: formData.role,
      });

      toast({
        title: t('adminPanel.inviteUserDialog.invitationSent'),
        description: t('adminPanel.inviteUserDialog.invitationSentDesc', { email: formData.email }),
      });

      // Reset form
      setFormData({
        email: '',
        role: 'user',
      });
      setErrors({});

      onOpenChange(false);
      onSuccess();
    } catch (error: any) {
      toast({
        title: t('common.error'),
        description: error.message || t('adminPanel.inviteUserDialog.failedToSend'),
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{t('adminPanel.inviteUserDialog.title')}</DialogTitle>
          <DialogDescription>
            {t('adminPanel.inviteUserDialog.description')}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-4">
            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">
                {t('adminPanel.inviteUserDialog.emailLabel')} <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => {
                  setFormData({ ...formData, email: e.target.value });
                  if (errors.email) {
                    setErrors({ ...errors, email: undefined });
                  }
                }}
                placeholder="user@example.com"
                className={errors.email ? 'border-destructive' : ''}
              />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email}</p>
              )}
            </div>

            {/* Role */}
            <div className="space-y-2">
              <Label htmlFor="role">
                {t('adminPanel.inviteUserDialog.roleLabel')} <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.role}
                onValueChange={(value: 'user' | 'admin') =>
                  setFormData({ ...formData, role: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('adminPanel.inviteUserDialog.selectRole')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">{t('adminPanel.user')}</SelectItem>
                  <SelectItem value="admin">{t('adminPanel.admin')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
                // Reset form on cancel
                setFormData({
                  email: '',
                  role: 'user',
                });
                setErrors({});
              }}
              disabled={createInvitation.isPending}
            >
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={createInvitation.isPending}>
              {createInvitation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {t('adminPanel.inviteUserDialog.sendInvitation')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
