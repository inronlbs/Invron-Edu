import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Search, FileText, Play, FileIcon, MoreVertical, Download, Edit, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Resources() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");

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

  const buildQueryString = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.append('search', searchQuery);
    if (selectedSubject && selectedSubject !== 'all') params.append('subject', selectedSubject);
    const queryString = params.toString();
    return queryString ? `?${queryString}` : '';
  };

  const { data: resources, isLoading: resourcesLoading } = useQuery({
    queryKey: [`/api/resources${buildQueryString()}`],
    retry: false,
  });

  // Default empty array for resources
  const currentResources = resources || [];

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'pdf':
        return { icon: FileText, color: 'text-red-600', bgColor: 'bg-red-100' };
      case 'video':
        return { icon: Play, color: 'text-blue-600', bgColor: 'bg-blue-100' };
      case 'article':
        return { icon: FileText, color: 'text-green-600', bgColor: 'bg-green-100' };
      default:
        return { icon: FileIcon, color: 'text-purple-600', bgColor: 'bg-purple-100' };
    }
  };

  const formatFileSize = (bytes: number) => {
    if (!bytes) return '';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  // Default user object for type safety
  const currentUser = user || { role: 'student', id: null };

  const canEditResource = (resource: any) => {
    return currentUser.role === 'admin' || resource.uploadedById === currentUser.id;
  };

  if (isLoading || !isAuthenticated) {
    return <div>Loading...</div>;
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
                    Resource Library
                  </h1>
                  <p className="text-neutral-600" data-testid="text-page-subtitle">
                    Browse and manage educational resources across all subjects.
                  </p>
                </div>
                {(currentUser.role === 'admin' || currentUser.role === 'teacher') && (
                  <div className="mt-4 lg:mt-0">
                    <Button 
                      onClick={() => window.location.href = '/upload'}
                      className="bg-primary hover:bg-primary/90"
                      data-testid="button-upload-resource"
                    >
                      Upload New Resource
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Search and Filters */}
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 mb-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 w-4 h-4" />
                  <Input
                    type="text"
                    placeholder="Search resources..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-resources"
                  />
                </div>
                <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                  <SelectTrigger className="w-full sm:w-48" data-testid="select-subject-filter">
                    <SelectValue placeholder="All Subjects" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Subjects</SelectItem>
                    <SelectItem value="ai">Artificial Intelligence</SelectItem>
                    <SelectItem value="robotics">Robotics</SelectItem>
                    <SelectItem value="computer_science">Computer Science</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Resources Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {resourcesLoading ? (
                // Loading skeletons
                [...Array(8)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 bg-neutral-200 rounded-lg"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-neutral-200 rounded"></div>
                          <div className="h-3 bg-neutral-200 rounded w-2/3"></div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="h-3 bg-neutral-200 rounded"></div>
                        <div className="h-3 bg-neutral-200 rounded w-1/2"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : !currentResources || (currentResources as any[]).length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <div className="w-24 h-24 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-12 h-12 text-neutral-400" />
                  </div>
                  <h3 className="text-lg font-medium text-neutral-800 mb-2" data-testid="text-no-resources">
                    No resources found
                  </h3>
                  <p className="text-neutral-600 mb-4">
                    {searchQuery || selectedSubject 
                      ? "Try adjusting your search criteria or filters."
                      : "Get started by uploading your first resource."}
                  </p>
                  {(currentUser.role === 'admin' || currentUser.role === 'teacher') && !searchQuery && !selectedSubject && (
                    <Button 
                      onClick={() => window.location.href = '/upload'}
                      data-testid="button-upload-first-resource"
                    >
                      Upload Resource
                    </Button>
                  )}
                </div>
              ) : (
                (currentResources as any[]).map((resource: any) => {
                  const { icon: Icon, color, bgColor } = getResourceIcon(resource.type);
                  
                  return (
                    <Card key={resource.id} className="hover:shadow-md transition-shadow" data-testid={`resource-card-${resource.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className={`w-12 h-12 ${bgColor} rounded-lg flex items-center justify-center flex-shrink-0`}>
                              <Icon className={`${color} w-5 h-5`} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h3 className="font-medium text-neutral-800 text-sm truncate" data-testid={`resource-title-${resource.id}`}>
                                {resource.title}
                              </h3>
                              <p className="text-xs text-neutral-600 mt-1">
                                {resource.subject?.replace('_', ' ')} • {formatDate(resource.createdAt)}
                              </p>
                            </div>
                          </div>
                          
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                data-testid={`resource-menu-${resource.id}`}
                              >
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {resource.fileUrl && (
                                <DropdownMenuItem data-testid={`resource-download-${resource.id}`}>
                                  <Download className="mr-2 h-4 w-4" />
                                  Download
                                </DropdownMenuItem>
                              )}
                              {canEditResource(resource) && (
                                <>
                                  <DropdownMenuItem data-testid={`resource-edit-${resource.id}`}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    className="text-destructive"
                                    data-testid={`resource-delete-${resource.id}`}
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        
                        {resource.description && (
                          <p className="text-xs text-neutral-600 mb-3 line-clamp-2" data-testid={`resource-description-${resource.id}`}>
                            {resource.description}
                          </p>
                        )}
                        
                        <div className="flex items-center justify-between text-xs text-neutral-500">
                          <span data-testid={`resource-type-${resource.id}`}>
                            {resource.type?.toUpperCase()}
                          </span>
                          {resource.fileSize && (
                            <span data-testid={`resource-size-${resource.id}`}>
                              {formatFileSize(resource.fileSize)}
                            </span>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
