import {
  users,
  courses,
  resources,
  courseEnrollments,
  type User,
  type UpsertUser,
  type Course,
  type InsertCourse,
  type Resource,
  type InsertResource,
  type CourseEnrollment,
  type InsertCourseEnrollment,
  type UserRole,
  type Subject,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, count, and, ilike, or } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // User management
  getUsersByRole(role: UserRole): Promise<User[]>;
  updateUserRole(userId: string, role: UserRole): Promise<User>;
  getAllUsers(): Promise<User[]>;
  
  // Course operations
  getAllCourses(): Promise<Course[]>;
  getCourseById(id: string): Promise<Course | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: string, course: Partial<InsertCourse>): Promise<Course>;
  deleteCourse(id: string): Promise<void>;
  getCoursesByInstructor(instructorId: string): Promise<Course[]>;
  getCoursesBySubject(subject: Subject): Promise<Course[]>;
  
  // Resource operations
  getAllResources(): Promise<Resource[]>;
  getResourceById(id: string): Promise<Resource | undefined>;
  createResource(resource: InsertResource): Promise<Resource>;
  updateResource(id: string, resource: Partial<InsertResource>): Promise<Resource>;
  deleteResource(id: string): Promise<void>;
  getResourcesBySubject(subject: Subject): Promise<Resource[]>;
  getResourcesByCourse(courseId: string): Promise<Resource[]>;
  getResourcesByUploader(uploaderId: string): Promise<Resource[]>;
  getRecentResources(limit?: number): Promise<Resource[]>;
  searchResources(query: string): Promise<Resource[]>;
  
  // Enrollment operations
  enrollStudent(enrollment: InsertCourseEnrollment): Promise<CourseEnrollment>;
  unenrollStudent(courseId: string, studentId: string): Promise<void>;
  getStudentEnrollments(studentId: string): Promise<CourseEnrollment[]>;
  getCourseEnrollments(courseId: string): Promise<CourseEnrollment[]>;
  getEnrolledCoursesByStudentId(studentId: string): Promise<Course[]>;
  getEnrolledStudentsByCourseId(courseId: string): Promise<User[]>;
  
  // Statistics
  getDashboardStats(): Promise<{
    totalStudents: number;
    activeTeachers: number;
    totalResources: number;
    activeCourses: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // User management
  async getUsersByRole(role: UserRole): Promise<User[]> {
    return await db.select().from(users).where(eq(users.role, role));
  }

  async updateUserRole(userId: string, role: UserRole): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  // Course operations
  async getAllCourses(): Promise<Course[]> {
    return await db.select().from(courses).orderBy(desc(courses.createdAt));
  }

  async getCourseById(id: string): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course;
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    const [newCourse] = await db.insert(courses).values(course).returning();
    return newCourse;
  }

  async updateCourse(id: string, courseData: Partial<InsertCourse>): Promise<Course> {
    const [course] = await db
      .update(courses)
      .set({ ...courseData, updatedAt: new Date() })
      .where(eq(courses.id, id))
      .returning();
    return course;
  }

  async deleteCourse(id: string): Promise<void> {
    await db.delete(courses).where(eq(courses.id, id));
  }

  async getCoursesByInstructor(instructorId: string): Promise<Course[]> {
    return await db.select().from(courses).where(eq(courses.instructorId, instructorId));
  }

  async getCoursesBySubject(subject: Subject): Promise<Course[]> {
    return await db.select().from(courses).where(eq(courses.subject, subject));
  }

  // Resource operations
  async getAllResources(): Promise<Resource[]> {
    return await db.select().from(resources).orderBy(desc(resources.createdAt));
  }

  async getResourceById(id: string): Promise<Resource | undefined> {
    const [resource] = await db.select().from(resources).where(eq(resources.id, id));
    return resource;
  }

  async createResource(resource: InsertResource): Promise<Resource> {
    const [newResource] = await db.insert(resources).values(resource).returning();
    return newResource;
  }

  async updateResource(id: string, resourceData: Partial<InsertResource>): Promise<Resource> {
    const [resource] = await db
      .update(resources)
      .set({ ...resourceData, updatedAt: new Date() })
      .where(eq(resources.id, id))
      .returning();
    return resource;
  }

  async deleteResource(id: string): Promise<void> {
    await db.delete(resources).where(eq(resources.id, id));
  }

  async getResourcesBySubject(subject: Subject): Promise<Resource[]> {
    return await db.select().from(resources).where(eq(resources.subject, subject));
  }

  async getResourcesByCourse(courseId: string): Promise<Resource[]> {
    return await db.select().from(resources).where(eq(resources.courseId, courseId));
  }

  async getResourcesByUploader(uploaderId: string): Promise<Resource[]> {
    return await db.select().from(resources).where(eq(resources.uploadedById, uploaderId));
  }

  async getRecentResources(limit: number = 10): Promise<Resource[]> {
    return await db
      .select()
      .from(resources)
      .orderBy(desc(resources.createdAt))
      .limit(limit);
  }

  async searchResources(query: string): Promise<Resource[]> {
    return await db
      .select()
      .from(resources)
      .where(
        or(
          ilike(resources.title, `%${query}%`),
          ilike(resources.description, `%${query}%`)
        )
      );
  }

  // Enrollment operations
  async enrollStudent(enrollment: InsertCourseEnrollment): Promise<CourseEnrollment> {
    const [newEnrollment] = await db.insert(courseEnrollments).values(enrollment).returning();
    return newEnrollment;
  }

  async unenrollStudent(courseId: string, studentId: string): Promise<void> {
    await db.delete(courseEnrollments).where(
      and(
        eq(courseEnrollments.courseId, courseId),
        eq(courseEnrollments.studentId, studentId)
      )
    );
  }

  async getStudentEnrollments(studentId: string): Promise<CourseEnrollment[]> {
    return await db.select().from(courseEnrollments).where(eq(courseEnrollments.studentId, studentId));
  }

  async getCourseEnrollments(courseId: string): Promise<CourseEnrollment[]> {
    return await db.select().from(courseEnrollments).where(eq(courseEnrollments.courseId, courseId));
  }

  async getEnrolledCoursesByStudentId(studentId: string): Promise<Course[]> {
    const enrollments = await db
      .select({ courseId: courseEnrollments.courseId })
      .from(courseEnrollments)
      .where(eq(courseEnrollments.studentId, studentId));

    if (enrollments.length === 0) {
      return [];
    }

    const courseIds = enrollments.map((e) => e.courseId);

    return await db
      .select()
      .from(courses)
      .where(or(...courseIds.map((id) => eq(courses.id, id))));
  }

  async getEnrolledStudentsByCourseId(courseId: string): Promise<User[]> {
    const enrollments = await db
      .select({ studentId: courseEnrollments.studentId })
      .from(courseEnrollments)
      .where(eq(courseEnrollments.courseId, courseId));

    if (enrollments.length === 0) {
      return [];
    }

    const studentIds = enrollments.map((e) => e.studentId);

    return await db
      .select()
      .from(users)
      .where(or(...studentIds.map((id) => eq(users.id, id))));
  }

  // Statistics
  async getDashboardStats() {
    const [totalStudentsResult] = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.role, 'student'));

    const [activeTeachersResult] = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.role, 'teacher'));

    const [totalResourcesResult] = await db
      .select({ count: count() })
      .from(resources);

    const [activeCoursesResult] = await db
      .select({ count: count() })
      .from(courses)
      .where(eq(courses.status, 'active'));

    return {
      totalStudents: totalStudentsResult.count,
      activeTeachers: activeTeachersResult.count,
      totalResources: totalResourcesResult.count,
      activeCourses: activeCoursesResult.count,
    };
  }
}

export const storage = new DatabaseStorage();
