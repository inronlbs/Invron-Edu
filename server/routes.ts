import type { Express } from "express";
import { storage } from "./storage";
import { isAuthenticated } from "./auth";
import { seedDatabase } from "./seed";
import { insertCourseSchema, insertResourceSchema, insertCourseEnrollmentSchema } from "@shared/schema";
import path from "path";
import fs from "fs";

export function registerRoutes(app: Express) {
  // Sync user with database
  app.post('/api/users/sync', isAuthenticated, async (req: any, res) => {
    try {
      const { uid, email, name } = req.user;
      const [firstName, lastName] = name ? name.split(' ') : [null, null];

      await storage.upsertUser({
        id: uid,
        email: email,
        firstName: firstName,
        lastName: lastName,
        profileImageUrl: req.user.picture || null,
      });

      const user = await storage.getUser(uid);
      res.json(user);
    } catch (error) {
      console.error("Error syncing user:", error);
      res.status(500).json({ message: "Failed to sync user" });
    }
  });

  // Dashboard stats
  app.get('/api/dashboard/stats', isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });


  // User management routes
  app.get('/api/users', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.uid);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get('/api/users/role/:role', isAuthenticated, async (req: any, res) => {
    try {
      const { role } = req.params;
      const users = await storage.getUsersByRole(role as any);
      res.json(users);
    } catch (error) {
      console.error("Error fetching users by role:", error);
      res.status(500).json({ message: "Failed to fetch users by role" });
    }
  });

  app.patch('/api/users/:id/role', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.uid);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      const { id } = req.params;
      const { role } = req.body;
      const updatedUser = await storage.updateUserRole(id, role);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });

  // Course management routes
  app.get('/api/courses', isAuthenticated, async (req, res) => {
    try {
      const courses = await storage.getAllCourses();
      res.json(courses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.get('/api/courses/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const course = await storage.getCourseById(id);

      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }

      const resources = await storage.getResourcesByCourse(id);

      let students = [];
      const user = await storage.getUser(req.user.uid);
      if (user?.role === 'teacher' || user?.role === 'admin') {
        students = await storage.getEnrolledStudentsByCourseId(id);
      }

      res.json({ ...course, resources, students });
    } catch (error) {
      console.error("Error fetching course:", error);
      res.status(500).json({ message: "Failed to fetch course" });
    }
  });

  app.post('/api/courses', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.uid);
      if (user?.role !== 'admin' && user?.role !== 'teacher') {
        return res.status(403).json({ message: "Teacher or admin access required" });
      }
      
      const courseData = insertCourseSchema.parse(req.body);
      const course = await storage.createCourse(courseData);
      res.status(201).json(course);
    } catch (error) {
      console.error("Error creating course:", error);
      res.status(500).json({ message: "Failed to create course" });
    }
  });

  app.patch('/api/courses/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.uid);
      if (user?.role !== 'admin' && user?.role !== 'teacher') {
        return res.status(403).json({ message: "Teacher or admin access required" });
      }
      
      const { id } = req.params;
      const courseData = req.body;
      const course = await storage.updateCourse(id, courseData);
      res.json(course);
    } catch (error) {
      console.error("Error updating course:", error);
      res.status(500).json({ message: "Failed to update course" });
    }
  });

  app.delete('/api/courses/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.uid);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const { id } = req.params;
      await storage.deleteCourse(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting course:", error);
      res.status(500).json({ message: "Failed to delete course" });
    }
  });

  // Resource management routes
  app.post('/api/resources/upload-url', isAuthenticated, async (req, res) => {
    try {
      const { fileName, contentType } = req.body;
      if (!fileName || !contentType) {
        return res.status(400).json({ message: 'fileName and contentType are required' });
      }

      const { storage } = await import('./firebase');
      const bucket = storage.bucket();
      const file = bucket.file(`resources/${Date.now()}-${fileName}`);

      const options = {
        version: 'v4' as const,
        action: 'write' as const,
        expires: Date.now() + 15 * 60 * 1000, // 15 minutes
        contentType,
      };

      const [url] = await file.getSignedUrl(options);
      res.json({ uploadUrl: url, fileUrl: file.publicUrl() });
    } catch (error) {
      console.error("Error creating signed URL:", error);
      res.status(500).json({ message: "Failed to create signed URL" });
    }
  });

  app.get('/api/resources', isAuthenticated, async (req, res) => {
    try {
      const { subject, course, search } = req.query;
      
      let resources;
      if (search) {
        resources = await storage.searchResources(search as string);
      } else if (subject) {
        resources = await storage.getResourcesBySubject(subject as any);
      } else if (course) {
        resources = await storage.getResourcesByCourse(course as string);
      } else {
        resources = await storage.getAllResources();
      }
      
      res.json(resources);
    } catch (error) {
      console.error("Error fetching resources:", error);
      res.status(500).json({ message: "Failed to fetch resources" });
    }
  });

  app.get('/api/resources/recent', isAuthenticated, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const resources = await storage.getRecentResources(limit);
      res.json(resources);
    } catch (error) {
      console.error("Error fetching recent resources:", error);
      res.status(500).json({ message: "Failed to fetch recent resources" });
    }
  });

  app.post('/api/resources', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.uid);
      if (user?.role !== 'admin' && user?.role !== 'teacher') {
        return res.status(403).json({ message: "Teacher or admin access required" });
      }

      const resourceData = {
        ...req.body,
        uploadedById: req.user.uid,
      };

      const validatedData = insertResourceSchema.parse(resourceData);
      const resource = await storage.createResource(validatedData);
      res.status(201).json(resource);
    } catch (error) {
      console.error("Error creating resource:", error);
      res.status(500).json({ message: "Failed to create resource" });
    }
  });

  app.delete('/api/resources/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.uid);
      const resource = await storage.getResourceById(req.params.id);
      
      if (!resource) {
        return res.status(404).json({ message: "Resource not found" });
      }
      
      // Only admin or the uploader can delete
      if (user?.role !== 'admin' && resource.uploadedById !== user?.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      if (resource.fileUrl) {
        try {
          const { storage: firebaseStorage } = await import('./firebase');
          const bucket = firebaseStorage.bucket();
          const filePath = new URL(resource.fileUrl).pathname.split('/').slice(2).join('/');
          await bucket.file(filePath).delete();
        } catch (error) {
          console.error("Error deleting file from Firebase Storage:", error);
          // Don't block the resource deletion if the file deletion fails
        }
      }

      await storage.deleteResource(req.params.id);
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting resource:", error);
      res.status(500).json({ message: "Failed to delete resource" });
    }
  });


  // Database seeding endpoint (development only)
  app.post('/api/seed', async (req, res) => {
    try {
      await seedDatabase();
      res.json({ message: 'Database seeded successfully' });
    } catch (error) {
      console.error('Seeding error:', error);
      res.status(500).json({ error: 'Failed to seed database' });
    }
  });

  // Enrollment routes
  app.post('/api/enrollments', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.uid);
      
      // Students can enroll themselves, teachers/admins can enroll others
      const enrollmentData = {
        ...req.body,
        studentId: user?.role === 'student' ? req.user.uid : req.body.studentId
      };
      
      const validatedData = insertCourseEnrollmentSchema.parse(enrollmentData);
      const enrollment = await storage.enrollStudent(validatedData);
      res.status(201).json(enrollment);
    } catch (error) {
      console.error("Error creating enrollment:", error);
      res.status(500).json({ message: "Failed to create enrollment" });
    }
  });

  app.delete('/api/enrollments/:courseId/:studentId', isAuthenticated, async (req: any, res) => {
    try {
      const { courseId, studentId } = req.params;
      await storage.unenrollStudent(courseId, studentId);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing enrollment:", error);
      res.status(500).json({ message: "Failed to remove enrollment" });
    }
  });

  // Student-specific routes
  app.get('/api/student/courses', isAuthenticated, async (req: any, res) => {
    try {
      const courses = await storage.getEnrolledCoursesByStudentId(req.user.uid);
      res.json(courses);
    } catch (error) {
      console.error("Error fetching student courses:", error);
      res.status(500).json({ message: "Failed to fetch student courses" });
    }
  });
}
