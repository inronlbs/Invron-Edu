import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { seedDatabase } from "./seed";
import { insertCourseSchema, insertResourceSchema, insertCourseEnrollmentSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage_multer = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage_multer,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx', '.mp4', '.avi', '.mov', '.txt', '.md'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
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

  // Development test endpoints (no auth required for testing)
  app.get('/api/test/dashboard/stats', async (req, res) => {
    try {
      const mockStats = {
        totalStudents: 145,
        activeTeachers: 12,
        totalResources: 89,
        activeCourses: 24
      };
      res.json(mockStats);
    } catch (error) {
      console.error("Error fetching test dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch test dashboard stats" });
    }
  });

  app.get('/api/test/resources', async (req, res) => {
    try {
      const mockResources = [
        {
          id: "1",
          title: "Introduction to Artificial Intelligence",
          description: "A comprehensive guide to AI fundamentals",
          type: "pdf",
          subject: "ai",
          filePath: "/uploads/ai-intro.pdf",
          fileName: "ai-intro.pdf",
          fileSize: 2456789,
          uploadedById: "instructor1",
          courseId: "course1",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: "2",
          title: "Robotics Programming Basics",
          description: "Learn the fundamentals of robot programming",
          type: "video",
          subject: "robotics",
          filePath: "/uploads/robotics-basics.mp4",
          fileName: "robotics-basics.mp4",
          fileSize: 15678234,
          uploadedById: "instructor2",
          courseId: "course2",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: "3",
          title: "Data Structures and Algorithms",
          description: "Essential computer science concepts",
          type: "pdf",
          subject: "computer_science",
          filePath: "/uploads/data-structures.pdf",
          fileName: "data-structures.pdf",
          fileSize: 3456789,
          uploadedById: "instructor3",
          courseId: "course3",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      res.json(mockResources);
    } catch (error) {
      console.error("Error fetching test resources:", error);
      res.status(500).json({ message: "Failed to fetch test resources" });
    }
  });

  app.get('/api/test/courses', async (req, res) => {
    try {
      const mockCourses = [
        {
          id: "course1",
          name: "AI Fundamentals",
          description: "Learn the basics of artificial intelligence",
          subject: "ai",
          instructorId: "instructor1",
          status: "active",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: "course2",
          name: "Robotics Engineering",
          description: "Build and program robots from scratch",
          subject: "robotics",
          instructorId: "instructor2",
          status: "active",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: "course3",
          name: "Computer Science Principles",
          description: "Core concepts in computer science",
          subject: "computer_science",
          instructorId: "instructor3",
          status: "draft",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      res.json(mockCourses);
    } catch (error) {
      console.error("Error fetching test courses:", error);
      res.status(500).json({ message: "Failed to fetch test courses" });
    }
  });

  app.get('/api/test/auth/user', async (req, res) => {
    try {
      const mockUser = {
        id: "test-user-123",
        email: "test@invronlabs.com",
        firstName: "Test",
        lastName: "User",
        role: "admin",
        profileImageUrl: "https://via.placeholder.com/150",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      res.json(mockUser);
    } catch (error) {
      console.error("Error fetching test user:", error);
      res.status(500).json({ message: "Failed to fetch test user" });
    }
  });

  // User management routes
  app.get('/api/users', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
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
      const user = await storage.getUser(req.user.claims.sub);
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

  app.get('/api/courses/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const course = await storage.getCourseById(id);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.json(course);
    } catch (error) {
      console.error("Error fetching course:", error);
      res.status(500).json({ message: "Failed to fetch course" });
    }
  });

  app.post('/api/courses', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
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
      const user = await storage.getUser(req.user.claims.sub);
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
      const user = await storage.getUser(req.user.claims.sub);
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

  app.post('/api/resources', isAuthenticated, upload.single('file'), async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin' && user?.role !== 'teacher') {
        return res.status(403).json({ message: "Teacher or admin access required" });
      }

      const resourceData = {
        ...req.body,
        uploadedById: req.user.claims.sub,
        fileUrl: req.file ? `/uploads/${req.file.filename}` : null,
        fileName: req.file?.originalname,
        fileSize: req.file?.size,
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
      const user = await storage.getUser(req.user.claims.sub);
      const resource = await storage.getResourceById(req.params.id);
      
      if (!resource) {
        return res.status(404).json({ message: "Resource not found" });
      }
      
      // Only admin or the uploader can delete
      if (user?.role !== 'admin' && resource.uploadedById !== user?.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      await storage.deleteResource(req.params.id);
      
      // Delete file from filesystem if it exists
      if (resource.fileUrl) {
        const filePath = path.join(uploadDir, path.basename(resource.fileUrl));
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting resource:", error);
      res.status(500).json({ message: "Failed to delete resource" });
    }
  });

  // Serve uploaded files
  app.use('/uploads', isAuthenticated, (req, res, next) => {
    const filePath = path.join(uploadDir, req.path);
    if (fs.existsSync(filePath)) {
      res.sendFile(path.resolve(filePath));
    } else {
      res.status(404).json({ message: "File not found" });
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
      const user = await storage.getUser(req.user.claims.sub);
      
      // Students can enroll themselves, teachers/admins can enroll others
      const enrollmentData = {
        ...req.body,
        studentId: user?.role === 'student' ? req.user.claims.sub : req.body.studentId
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

  const httpServer = createServer(app);
  return httpServer;
}
