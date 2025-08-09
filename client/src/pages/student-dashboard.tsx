import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen } from "lucide-react";
import { Link } from "wouter";

export default function StudentDashboard() {
  const { user } = useAuth();
  const { data: courses, isLoading, error } = useQuery({
    queryKey: ["/api/student/courses"],
    enabled: !!user,
  });

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 overflow-hidden">
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl lg:text-3xl font-bold text-neutral-800 mb-2">
              Student Dashboard
            </h1>
            <p className="text-neutral-600 mb-8">
              Welcome, {user?.name || 'Student'}! Here are your enrolled courses.
            </p>

            <Card>
              <CardHeader>
                <CardTitle>My Courses</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading && <p>Loading courses...</p>}
                {error && <p className="text-red-500">Error fetching courses: {error.message}</p>}
                {courses && courses.length === 0 && <p>You are not enrolled in any courses yet.</p>}
                {courses && courses.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courses.map((course) => (
                      <Link key={course.id} href={`/courses/${course.id}`}>
                        <a className="block hover:scale-105 transition-transform">
                          <Card className="h-full">
                            <CardHeader>
                              <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                                  <BookOpen className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                  <CardTitle className="text-lg">{course.name}</CardTitle>
                                  <p className="text-sm text-neutral-500">{course.subject}</p>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent>
                              <p className="text-neutral-600 line-clamp-3">{course.description}</p>
                            </CardContent>
                          </Card>
                        </a>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
