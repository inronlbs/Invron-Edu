import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Search, GraduationCap, Presentation, Shield, MoreVertical, Edit, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Users() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [editingUser, setEditingUser] = useState<any>(null);
  const [newRole, setNewRole] = useState<string>("");

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Check if user has admin access
  useEffect(() => {
    if (user && user.role !== 'admin') {
      toast({
        title: "Access Denied",
        description: "Only administrators can access user management.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.history.back();
      }, 1000);
      return;
    }
  }, [user, toast]);

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ["/api/users"],
    retry: false,
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      return await apiRequest('PATCH', `/api/users/${userId}/role`, { role });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "User role updated successfully!",
      });
      setEditingUser(null);
      setNewRole("");
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to update user role",
        variant: "destructive",
      });
    },
  });

  const getUserIcon = (role: string) => {
    switch (role) {
      case 'student':
        return { icon: GraduationCap, color: 'text-blue-600', bgColor: 'bg-blue-100' };
      case 'teacher':
        return { icon: Presentation, color: 'text-green-600', bgColor: 'bg-green-100' };
      case 'admin':
        return { icon: Shield, color: 'text-purple-600', bgColor: 'bg-purple-100' };
      default:
        return { icon: GraduationCap, color: 'text-gray-600', bgColor: 'bg-gray-100' };
    }
  };

  const formatRoleName = (role: string) => {
    switch (role) {
      case 'student':
        return 'Student';
      case 'teacher':
        return 'Teacher';
      case 'admin':
        return 'Administrator';
      default:
        return role;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Badge className="bg-purple-600 text-white">Administrator</Badge>;
      case 'teacher':
        return <Badge className="bg-secondary text-white">Teacher</Badge>;
      case 'student':
        return <Badge className="bg-primary text-white">Student</Badge>;
      default:
        return <Badge variant="secondary">{role}</Badge>;
    }
  };

  const handleEditRole = (user: any) => {
    setEditingUser(user);
    setNewRole(user.role);
  };

  const handleSaveRole = () => {
    if (editingUser && newRole && newRole !== editingUser.role) {
      updateRoleMutation.mutate({ userId: editingUser.id, role: newRole });
    } else {
      setEditingUser(null);
      setNewRole("");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const filteredUsers = users?.filter((userItem: any) => {
    const matchesSearch = !searchQuery || 
      userItem.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      userItem.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      userItem.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = !selectedRole || userItem.role === selectedRole;
    return matchesSearch && matchesRole;
  }) || [];

  if (isLoading || !isAuthenticated) {
    return <div>Loading...</div>;
  }

  if (user?.role !== 'admin') {
    return <div>Access denied...</div>;
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 overflow-hidden">
          <div className="p-6 lg:p-8">
            {/* Page Header */}
            <div className="mb-8">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h1 className="text-2xl lg:text-3xl font-bold text-neutral-800 mb-2" data-testid="text-page-title">
                    User Management
                  </h1>
                  <p className="text-neutral-600" data-testid="text-page-subtitle">
                    Manage students, teachers, and administrators across the platform.
                  </p>
                </div>
                <div className="mt-4 lg:mt-0">
                  <Button 
                    className="bg-primary hover:bg-primary/90"
                    data-testid="button-invite-user"
                  >
                    Invite New User
                  </Button>
                </div>
              </div>
            </div>

            {/* Search and Filters */}
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 mb-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 w-4 h-4" />
                  <Input
                    type="text"
                    placeholder="Search users..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-users"
                  />
                </div>
                <Select value={selectedRole} onValueChange={setSelectedRole}>
                  <SelectTrigger className="w-full sm:w-48" data-testid="select-role-filter">
                    <SelectValue placeholder="All Roles" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Roles</SelectItem>
                    <SelectItem value="admin">Administrators</SelectItem>
                    <SelectItem value="teacher">Teachers</SelectItem>
                    <SelectItem value="student">Students</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-neutral-50">
                      <TableHead data-testid="header-user">User</TableHead>
                      <TableHead data-testid="header-email">Email</TableHead>
                      <TableHead data-testid="header-role">Role</TableHead>
                      <TableHead data-testid="header-grade">Grade</TableHead>
                      <TableHead data-testid="header-joined">Joined</TableHead>
                      <TableHead data-testid="header-status">Status</TableHead>
                      <TableHead data-testid="header-actions">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {usersLoading ? (
                      // Loading rows
                      [...Array(10)].map((_, i) => (
                        <TableRow key={i} className="animate-pulse">
                          <TableCell>
                            <div className="flex items-center space-x-4">
                              <div className="w-10 h-10 bg-neutral-200 rounded-full"></div>
                              <div className="space-y-2">
                                <div className="h-4 bg-neutral-200 rounded w-32"></div>
                                <div className="h-3 bg-neutral-200 rounded w-24"></div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell><div className="h-4 bg-neutral-200 rounded w-40"></div></TableCell>
                          <TableCell><div className="h-6 bg-neutral-200 rounded w-20"></div></TableCell>
                          <TableCell><div className="h-4 bg-neutral-200 rounded w-16"></div></TableCell>
                          <TableCell><div className="h-4 bg-neutral-200 rounded w-20"></div></TableCell>
                          <TableCell><div className="h-6 bg-neutral-200 rounded w-16"></div></TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <div className="h-4 w-4 bg-neutral-200 rounded"></div>
                              <div className="h-4 w-4 bg-neutral-200 rounded"></div>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : filteredUsers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-12">
                          <div className="text-neutral-500" data-testid="text-no-users">
                            {searchQuery || selectedRole ? "No users found matching your criteria." : "No users available."}
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredUsers.map((userItem: any) => {
                        const { icon: Icon, color, bgColor } = getUserIcon(userItem.role);
                        const displayName = userItem.firstName && userItem.lastName 
                          ? `${userItem.firstName} ${userItem.lastName}` 
                          : userItem.firstName || userItem.email || 'Unknown User';
                        
                        return (
                          <TableRow key={userItem.id} className="hover:bg-neutral-50" data-testid={`user-row-${userItem.id}`}>
                            <TableCell>
                              <div className="flex items-center space-x-4">
                                <div className={`w-10 h-10 ${bgColor} rounded-full flex items-center justify-center`}>
                                  {userItem.profileImageUrl ? (
                                    <img 
                                      src={userItem.profileImageUrl} 
                                      alt={displayName}
                                      className="w-10 h-10 rounded-full object-cover"
                                    />
                                  ) : (
                                    <Icon className={`${color} w-5 h-5`} />
                                  )}
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-neutral-800" data-testid={`user-name-${userItem.id}`}>
                                    {displayName}
                                  </div>
                                  <div className="text-xs text-neutral-600" data-testid={`user-id-${userItem.id}`}>
                                    ID: {userItem.id.slice(0, 8)}...
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm text-neutral-800" data-testid={`user-email-${userItem.id}`}>
                                {userItem.email || 'No email'}
                              </span>
                            </TableCell>
                            <TableCell data-testid={`user-role-${userItem.id}`}>
                              {getRoleBadge(userItem.role)}
                            </TableCell>
                            <TableCell>
                              <span className="text-sm text-neutral-800" data-testid={`user-grade-${userItem.id}`}>
                                {userItem.grade || '-'}
                              </span>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm text-neutral-800" data-testid={`user-joined-${userItem.id}`}>
                                {userItem.createdAt ? formatDate(userItem.createdAt) : '-'}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge className="bg-secondary text-white" data-testid={`user-status-${userItem.id}`}>
                                Active
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0"
                                    data-testid={`user-menu-${userItem.id}`}
                                  >
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem 
                                    onClick={() => handleEditRole(userItem)}
                                    data-testid={`user-edit-role-${userItem.id}`}
                                  >
                                    <Edit className="mr-2 h-4 w-4" />
                                    Change Role
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    className="text-destructive"
                                    data-testid={`user-remove-${userItem.id}`}
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Remove User
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
              
              {!usersLoading && filteredUsers.length > 0 && (
                <div className="px-6 py-4 border-t border-neutral-200">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-neutral-600" data-testid="text-pagination-info">
                      Showing <span className="font-medium">1</span> to{" "}
                      <span className="font-medium">{filteredUsers.length}</span> of{" "}
                      <span className="font-medium">{filteredUsers.length}</span> users
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Edit Role Dialog */}
      <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent data-testid="dialog-edit-role">
          <DialogHeader>
            <DialogTitle data-testid="text-dialog-title">Change User Role</DialogTitle>
            <DialogDescription data-testid="text-dialog-description">
              Update the role for {editingUser?.firstName || editingUser?.email || 'this user'}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-neutral-700">Current Role</label>
              <div className="mt-1">
                {editingUser && getRoleBadge(editingUser.role)}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-neutral-700">New Role</label>
              <Select value={newRole} onValueChange={setNewRole}>
                <SelectTrigger className="mt-1" data-testid="select-new-role">
                  <SelectValue placeholder="Select new role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">Student</SelectItem>
                  <SelectItem value="teacher">Teacher</SelectItem>
                  <SelectItem value="admin">Administrator</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setEditingUser(null)}
                data-testid="button-cancel-role-change"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveRole}
                disabled={updateRoleMutation.isPending || !newRole || newRole === editingUser?.role}
                className="bg-primary hover:bg-primary/90"
                data-testid="button-save-role-change"
              >
                {updateRoleMutation.isPending ? "Updating..." : "Update Role"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
