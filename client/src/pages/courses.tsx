import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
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
import { Search, Brain, Bot, Monitor, Edit, Eye, Trash2 } from "lucide-react";
import { CourseDetailDrawer } from "@/components/dashboard/CourseDetailDrawer";

export default function Courses() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const { data: courses, isLoading: coursesLoading } = useQuery({
    queryKey: ["/api/courses"],
    enabled: !!user,
  });

  const currentUser = user || { role: 'student', id: null };

  const handleViewDetails = (course: any) => {
    setSelectedCourse(course);
    setIsDrawerOpen(true);
  };

  const getSubjectIcon = (subject: string) => {
    switch (subject) {
      case 'ai':
        return { icon: Brain, color: 'text-blue-600', bgColor: 'bg-blue-100' };
      case 'robotics':
        return { icon: Bot, color: 'text-orange-600', bgColor: 'bg-orange-100' };
      case 'computer_science':
        return { icon: Monitor, color: 'text-green-600', bgColor: 'bg-green-100' };
      default:
        return { icon: Monitor, color: 'text-gray-600', bgColor: 'bg-gray-100' };
    }
  };

  const formatSubjectName = (subject: string) => {
    switch (subject) {
      case 'ai':
        return 'Artificial Intelligence';
      case 'robotics':
        return 'Robotics';
      case 'computer_science':
        return 'Computer Science';
      default:
        return subject;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-secondary text-white">Active</Badge>;
      case 'draft':
        return <Badge className="bg-accent text-white">Draft</Badge>;
      case 'archived':
        return <Badge variant="secondary">Archived</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const filteredCourses = (courses as any[])?.filter((course: any) => {
    const matchesSearch = !searchQuery || 
      course.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSubject = !selectedSubject || selectedSubject === 'all' || course.subject === selectedSubject;
    return matchesSearch && matchesSubject;
  }) || [];

  if (!user) {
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
                    Course Management
                  </h1>
                  <p className="text-neutral-600" data-testid="text-page-subtitle">
                    Manage all courses and their content across different subjects.
                  </p>
                </div>
                {(currentUser.role === 'admin' || currentUser.role === 'teacher') && (
                  <div className="mt-4 lg:mt-0">
                    <Button 
                      className="bg-primary hover:bg-primary/90"
                      data-testid="button-create-course"
                    >
                      Create New Course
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
                    placeholder="Search courses..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-courses"
                  />
                </div>
                <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                  <SelectTrigger className="w-full sm:w-48" data-testid="select-subject-filter">
                    <SelectValue placeholder="All Subjects" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Subjects</SelectItem>
                    <SelectItem value="ai">AI & Machine Learning</SelectItem>
                    <SelectItem value="robotics">Robotics</SelectItem>
                    <SelectItem value="computer_science">Computer Science</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Courses Table */}
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-neutral-50">
                      <TableHead data-testid="header-course">Course</TableHead>
                      <TableHead data-testid="header-subject">Subject</TableHead>
                      <TableHead data-testid="header-instructor">Instructor</TableHead>
                      <TableHead data-testid="header-students">Students</TableHead>
                      <TableHead data-testid="header-resources">Resources</TableHead>
                      <TableHead data-testid="header-status">Status</TableHead>
                      <TableHead data-testid="header-actions">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {coursesLoading ? (
                      [...Array(5)].map((_, i) => (
                        <TableRow key={i} className="animate-pulse">
                          <TableCell>
                            <div className="flex items-center space-x-4">
                              <div className="w-10 h-10 bg-neutral-200 rounded-lg"></div>
                              <div className="space-y-2">
                                <div className="h-4 bg-neutral-200 rounded w-32"></div>
                                <div className="h-3 bg-neutral-200 rounded w-24"></div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell><div className="h-4 bg-neutral-200 rounded w-20"></div></TableCell>
                          <TableCell><div className="h-4 bg-neutral-200 rounded w-24"></div></TableCell>
                          <TableCell><div className="h-4 bg-neutral-200 rounded w-12"></div></TableCell>
                          <TableCell><div className="h-4 bg-neutral-200 rounded w-12"></div></TableCell>
                          <TableCell><div className="h-6 bg-neutral-200 rounded w-16"></div></TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <div className="h-4 w-4 bg-neutral-200 rounded"></div>
                              <div className="h-4 w-4 bg-neutral-200 rounded"></div>
                              <div className="h-4 w-4 bg-neutral-200 rounded"></div>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : filteredCourses.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-12">
                          <div className="text-neutral-500" data-testid="text-no-courses">
                            {searchQuery || selectedSubject ? "No courses found matching your criteria." : "No courses available."}
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredCourses.map((course: any) => {
                        const { icon: Icon, color, bgColor } = getSubjectIcon(course.subject);
                        
                        return (
                          <TableRow key={course.id} className="hover:bg-neutral-50" data-testid={`course-row-${course.id}`}>
                            <TableCell>
                              <div className="flex items-center space-x-4">
                                <div className={`w-10 h-10 ${bgColor} rounded-lg flex items-center justify-center`}>
                                  <Icon className={`${color} w-5 h-5`} />
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-neutral-800" data-testid={`course-name-${course.id}`}>
                                    {course.name}
                                  </div>
                                  <div className="text-sm text-neutral-600" data-testid={`course-grade-${course.id}`}>
                                    {course.grade}
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm text-neutral-800" data-testid={`course-subject-${course.id}`}>
                                {formatSubjectName(course.subject)}
                              </span>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm text-neutral-800" data-testid={`course-instructor-${course.id}`}>
                                {course.instructorId}
                              </span>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm text-neutral-800" data-testid={`course-students-${course.id}`}>
                                {course.students?.length || 0}
                              </span>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm text-neutral-800" data-testid={`course-resources-${course.id}`}>
                                {course.resources?.length || 0}
                              </span>
                            </TableCell>
                            <TableCell data-testid={`course-status-${course.id}`}>
                              {getStatusBadge(course.status)}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center space-x-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-primary hover:text-blue-700"
                                  data-testid={`course-edit-${course.id}`}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-neutral-500 hover:text-neutral-700"
                                  data-testid={`course-view-${course.id}`}
                                  onClick={() => handleViewDetails(course)}
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                {(currentUser.role === 'admin') && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-neutral-500 hover:text-red-600"
                                    data-testid={`course-delete-${course.id}`}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
              
              {!coursesLoading && filteredCourses.length > 0 && (
                <div className="px-6 py-4 border-t border-neutral-200">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-neutral-600" data-testid="text-pagination-info">
                      Showing <span className="font-medium">1</span> to{" "}
                      <span className="font-medium">{filteredCourses.length}</span> of{" "}
                      <span className="font-medium">{filteredCourses.length}</span> courses
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
      <CourseDetailDrawer
        course={selectedCourse}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </div>
  );
}
