import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import StatsCard from "@/components/dashboard/stats-card";
import RecentResources from "@/components/dashboard/recent-resources";
import RecentActivity from "@/components/dashboard/recent-activity";
import { Brain, Users, FolderOpen, Book } from "lucide-react";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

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

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    retry: false,
  });

  // Default stats for development/testing
  const defaultStats = {
    totalStudents: 0,
    activeTeachers: 0,
    totalResources: 0,
    activeCourses: 0
  };

  const currentStats = stats || defaultStats;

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
                    Dashboard Overview
                  </h1>
                  <p className="text-neutral-600" data-testid="text-page-subtitle">
                    Welcome back! Here's what's happening with your educational platform today.
                  </p>
                </div>
                <div className="mt-4 lg:mt-0 flex flex-col sm:flex-row gap-3">
                  <button 
                    className="bg-secondary text-white px-4 py-2 rounded-lg font-medium hover:bg-green-600 transition-colors flex items-center space-x-2"
                    data-testid="button-add-resource"
                  >
                    <span className="text-sm">+</span>
                    <span>Add New Resource</span>
                  </button>
                  <button 
                    className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
                    data-testid="button-invite-users"
                  >
                    <Users className="w-4 h-4" />
                    <span>Invite Users</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatsCard
                title="Total Students"
                value={statsLoading ? "Loading..." : (currentStats.totalStudents ?? 0).toString()}
                change="+12%"
                icon={Users}
                iconBgColor="bg-blue-100"
                iconColor="text-primary"
                testId="card-total-students"
              />
              <StatsCard
                title="Active Teachers"
                value={statsLoading ? "Loading..." : (currentStats.activeTeachers ?? 0).toString()}
                change="+5%"
                icon={Users}
                iconBgColor="bg-green-100"
                iconColor="text-secondary"
                testId="card-active-teachers"
              />
              <StatsCard
                title="Total Resources"
                value={statsLoading ? "Loading..." : (currentStats.totalResources ?? 0).toString()}
                change="+28%"
                icon={FolderOpen}
                iconBgColor="bg-orange-100"
                iconColor="text-accent"
                testId="card-total-resources"
              />
              <StatsCard
                title="Active Courses"
                value={statsLoading ? "Loading..." : (currentStats.activeCourses ?? 0).toString()}
                change="+8%"
                icon={Book}
                iconBgColor="bg-purple-100"
                iconColor="text-purple-600"
                testId="card-active-courses"
              />
            </div>

            {/* Main Dashboard Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <div className="lg:col-span-2">
                <RecentResources />
              </div>
              <div>
                <RecentActivity />
              </div>
            </div>

            {/* User Management Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Students Overview */}
              <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
                <div className="p-6 border-b border-neutral-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-neutral-800" data-testid="text-recent-students">
                      Recent Students
                    </h2>
                    <button className="text-primary hover:text-blue-700 text-sm font-medium" data-testid="button-manage-students">
                      Manage All
                    </button>
                  </div>
                </div>
                <div className="p-6">
                  <div className="text-center py-8 text-neutral-500" data-testid="text-no-students">
                    No student data available
                  </div>
                </div>
              </div>

              {/* Teachers Overview */}
              <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
                <div className="p-6 border-b border-neutral-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-neutral-800" data-testid="text-active-teachers">
                      Active Teachers
                    </h2>
                    <button className="text-primary hover:text-blue-700 text-sm font-medium" data-testid="button-view-teachers">
                      View All
                    </button>
                  </div>
                </div>
                <div className="p-6">
                  <div className="text-center py-8 text-neutral-500" data-testid="text-no-teachers">
                    No teacher data available
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
