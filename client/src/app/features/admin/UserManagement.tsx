import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useListUsers, useDeleteUser, type User } from './hooks/use-admin-api';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { Badge } from '@/shared/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { Search, Trash2, Edit, ChevronLeft, ChevronRight, UserPlus, ArrowUpDown, ArrowUp, ArrowDown, Loader2 } from 'lucide-react';
import { useToast } from '@/shared/hooks/use-toast';
import { EditUserDialog } from './components/EditUserDialog';
import { AddUserDialog } from './components/AddUserDialog';
import { TableSkeleton } from '@/shared/components/ui/table-skeleton';
import { cn } from '@/shared/lib/utils';

export default function UserManagement() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'user' | 'admin' | undefined>(undefined);
  const [sortBy, setSortBy] = useState<'createdAt' | 'email' | 'firstName' | 'lastName'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const limit = 20;

  const { data, isLoading, isFetching, refetch } = useListUsers({
    page,
    limit,
    search: search || undefined,
    role: roleFilter,
    sortBy,
    sortOrder,
  });

  const deleteUser = useDeleteUser();
  const { toast } = useToast();

  const handleSort = (column: 'createdAt' | 'email' | 'firstName' | 'lastName') => {
    if (sortBy === column) {
      // Toggle sort order if same column
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      // Set new column with default desc order
      setSortBy(column);
      setSortOrder('desc');
    }
    setPage(1); // Reset to first page when sorting changes
  };

  const handleEdit = (user: User) => {
    setSelectedUser(user);
    setEditDialogOpen(true);
  };

  const handleDelete = async (id: string, email: string | null) => {
    if (confirm(t('adminPanel.confirmDeleteUser', { email }))) {
      try {
        await deleteUser.mutateAsync(id);
        toast({
          title: t('adminPanel.userDeleted'),
          description: t('adminPanel.userDeletedDesc'),
        });
        refetch();
      } catch (error: any) {
        toast({
          title: t('common.error'),
          description: error.message || t('adminPanel.failedDeleteUser'),
          variant: 'destructive',
        });
      }
    }
  };

  const SortableHeader = ({
    column,
    children
  }: {
    column: 'createdAt' | 'email' | 'firstName' | 'lastName',
    children: React.ReactNode
  }) => {
    const isActive = sortBy === column;
    const Icon = isActive ? (sortOrder === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown;

    return (
      <TableHead
        className="font-medium cursor-pointer select-none hover:bg-muted/50"
        onClick={() => handleSort(column)}
      >
        <div className="flex items-center gap-2">
          {children}
          <Icon className={`h-4 w-4 ${isActive ? 'text-foreground' : 'text-muted-foreground'}`} />
        </div>
      </TableHead>
    );
  };

  return (
    <>
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-semibold mb-2">{t('adminPanel.userManagement')}</h1>
          <p className="text-muted-foreground">
            {t('adminPanel.userManagementDesc')}
          </p>
        </div>
        <Button onClick={() => setAddDialogOpen(true)}>
          <UserPlus className="h-4 w-4 mr-2" />
          {t('adminPanel.addUser')}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex items-center gap-3">
              <CardTitle>{t('adminPanel.usersCount', { count: data?.total || 0 })}</CardTitle>
              {isFetching && !isLoading && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t('common.processing')}</span>
                </div>
              )}
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t('adminPanel.searchUsers')}
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="pl-8"
                />
              </div>
              <Select
                value={roleFilter || 'all'}
                onValueChange={(value) => {
                  setRoleFilter(value === 'all' ? undefined : value as 'user' | 'admin');
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder={t('adminPanel.allRoles')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('adminPanel.allRoles')}</SelectItem>
                  <SelectItem value="user">{t('adminPanel.user')}</SelectItem>
                  <SelectItem value="admin">{t('adminPanel.admin')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading && !data ? (
            <TableSkeleton rows={5} columns={7} />
          ) : (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <SortableHeader column="email">{t('common.email')}</SortableHeader>
                    <TableHead className="font-medium hidden sm:table-cell">{t('common.name')}</TableHead>
                    <TableHead className="font-medium">{t('common.role')}</TableHead>
                    <TableHead className="font-medium hidden md:table-cell">{t('adminPanel.subscription')}</TableHead>
                    <TableHead className="font-medium hidden lg:table-cell">{t('adminPanel.verified')}</TableHead>
                    <TableHead className="font-medium hidden lg:table-cell">{t('adminPanel.created')}</TableHead>
                    <TableHead className="text-right font-medium">{t('common.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className={cn(isFetching && 'opacity-60 transition-opacity')}>
                  {data?.items.map((user) => (
                  <TableRow key={user.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium text-foreground py-4">
                      {user.email || '-'}
                    </TableCell>
                    <TableCell className="text-foreground py-4 hidden sm:table-cell">
                      {user.firstName && user.lastName
                        ? `${user.firstName} ${user.lastName}`
                        : <span className="text-muted-foreground">-</span>}
                    </TableCell>
                    <TableCell className="py-4">
                      <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4 hidden md:table-cell">
                      <div
                        className="flex items-center gap-2"
                        title={user.subscription?.status ? `Tier: ${user.subscription.tier}, Status: ${user.subscription.status}` : `Tier: ${user.subscription?.tier || 'free'}`}
                      >
                        <Badge
                          variant={
                            user.subscription?.tier === 'pro'
                              ? 'default'
                              : user.subscription?.tier === 'ultra'
                              ? 'default'
                              : 'secondary'
                          }
                        >
                          {user.subscription?.tier || 'free'}
                        </Badge>
                        {user.subscription?.status && user.subscription.status !== 'active' && (
                          <Badge
                            variant={
                              user.subscription.status === 'trialing'
                                ? 'secondary'
                                : user.subscription.status === 'canceled'
                                ? 'secondary'
                                : 'destructive'
                            }
                            className="text-xs"
                          >
                            {user.subscription.status}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="py-4 hidden lg:table-cell">
                      <Badge variant={user.emailVerified ? 'default' : 'secondary'}>
                        {user.emailVerified ? t('common.yes') : t('common.no')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground py-4 hidden lg:table-cell">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right py-4">
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(user)}
                          title={t('adminPanel.editUser')}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(user.id, user.email)}
                          title={t('adminPanel.deleteUser')}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-muted-foreground">
              {t('adminPanel.showingRange', { start: ((page - 1) * limit) + 1, end: Math.min(page * limit, data?.total || 0), total: data?.total || 0 })}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="h-4 w-4" />
                {t('common.previous')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= (data?.totalPages || 1)}
              >
                {t('common.next')}
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <AddUserDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        onSuccess={refetch}
      />

      <EditUserDialog
        user={selectedUser}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onSuccess={refetch}
      />
    </>
  );
}
