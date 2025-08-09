import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from '@/components/ui/drawer';
import { useQuery } from '@tanstack/react-query';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Users } from 'lucide-react';

export function CourseDetailDrawer({ course, isOpen, onClose }) {
  const { data: courseDetails, isLoading, error } = useQuery({
    queryKey: ['/api/courses', course?.id],
    enabled: !!course,
  });

  if (!course) {
    return null;
  }

  return (
    <Drawer open={isOpen} onOpenChange={onClose}>
      <DrawerContent className="p-6">
        <DrawerHeader>
          <DrawerTitle>{course.name}</DrawerTitle>
          <DrawerDescription>{course.description}</DrawerDescription>
        </DrawerHeader>

        {isLoading && <p>Loading details...</p>}
        {error && <p className="text-red-500">Error: {error.message}</p>}

        {courseDetails && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
            {/* Resources */}
            <div>
              <h3 className="text-lg font-semibold flex items-center mb-4">
                <BookOpen className="w-5 h-5 mr-2" />
                Resources ({courseDetails.resources.length})
              </h3>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {courseDetails.resources.map((resource) => (
                  <div key={resource.id} className="p-4 bg-neutral-100 rounded-lg">
                    <p className="font-medium">{resource.title}</p>
                    <p className="text-sm text-neutral-600">{resource.description}</p>
                    {resource.fileUrl && (
                      <a href={resource.fileUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                        View File
                      </a>
                    )}
                  </div>
                ))}
                {courseDetails.resources.length === 0 && <p className="text-neutral-500">No resources for this course yet.</p>}
              </div>
            </div>

            {/* Enrolled Students */}
            <div>
              <h3 className="text-lg font-semibold flex items-center mb-4">
                <Users className="w-5 h-5 mr-2" />
                Enrolled Students ({courseDetails.students.length})
              </h3>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {courseDetails.students.map((student) => (
                  <div key={student.id} className="flex items-center space-x-4 p-2 bg-neutral-100 rounded-lg">
                    <Avatar>
                      <AvatarImage src={student.profileImageUrl} />
                      <AvatarFallback>{student.firstName?.[0]}{student.lastName?.[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{student.firstName} {student.lastName}</p>
                      <p className="text-sm text-neutral-500">{student.email}</p>
                    </div>
                  </div>
                ))}
                {courseDetails.students.length === 0 && <p className="text-neutral-500">No students enrolled in this course yet.</p>}
              </div>
            </div>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}
