import { useQuery } from "@tanstack/react-query";
import { FileText, Play, FileIcon, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function RecentResources() {
  const { data: resources, isLoading } = useQuery({
    queryKey: ["/api/resources/recent?limit=4"],
    retry: false,
  });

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

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays === 1) return '1 day ago';
    return `${diffDays} days ago`;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
      <div className="p-6 border-b border-neutral-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-neutral-800" data-testid="text-recent-resources-title">
            Recent Resources
          </h2>
          <Button
            variant="ghost"
            size="sm"
            className="text-primary hover:text-blue-700 text-sm font-medium"
            data-testid="button-view-all-resources"
          >
            View All
          </Button>
        </div>
      </div>
      <div className="p-6">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4 p-4 animate-pulse">
                <div className="w-12 h-12 bg-neutral-200 rounded-lg"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
                  <div className="h-3 bg-neutral-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : !resources || resources.length === 0 ? (
          <div className="text-center py-8 text-neutral-500" data-testid="text-no-resources">
            No resources available
          </div>
        ) : (
          <div className="space-y-4">
            {resources.map((resource: any) => {
              const { icon: Icon, color, bgColor } = getResourceIcon(resource.type);
              
              return (
                <div
                  key={resource.id}
                  className="flex items-center space-x-4 p-4 hover:bg-neutral-50 rounded-lg transition-colors cursor-pointer"
                  data-testid={`resource-item-${resource.id}`}
                >
                  <div className={`w-12 h-12 ${bgColor} rounded-lg flex items-center justify-center`}>
                    <Icon className={`${color} w-5 h-5`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-neutral-800 truncate" data-testid={`resource-title-${resource.id}`}>
                      {resource.title}
                    </h3>
                    <p className="text-xs text-neutral-600 mt-1" data-testid={`resource-meta-${resource.id}`}>
                      {resource.subject} • {formatTimeAgo(resource.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {resource.createdAt && new Date().getTime() - new Date(resource.createdAt).getTime() < 24 * 60 * 60 * 1000 && (
                      <span className="text-xs bg-secondary text-white px-2 py-1 rounded" data-testid={`resource-new-badge-${resource.id}`}>
                        NEW
                      </span>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-neutral-400 hover:text-neutral-600 p-1"
                      data-testid={`resource-menu-${resource.id}`}
                    >
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
