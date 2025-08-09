import { db } from "./db";
import { users, courses, resources, courseEnrollments } from "@shared/schema";

const sampleUsers = [
  {
    id: "admin-001",
    email: "admin@invronlabs.com",
    firstName: "Sarah",
    lastName: "Chen",
    role: "admin" as const,
    profileImageUrl: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
    grade: null,
  },
  {
    id: "teacher-001",
    email: "dr.johnson@invronlabs.com",
    firstName: "Michael",
    lastName: "Johnson",
    role: "teacher" as const,
    profileImageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
    grade: null,
  },
  {
    id: "teacher-002",
    email: "prof.davis@invronlabs.com",
    firstName: "Emily",
    lastName: "Davis",
    role: "teacher" as const,
    profileImageUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
    grade: null,
  },
  {
    id: "teacher-003",
    email: "mr.wilson@invronlabs.com",
    firstName: "David",
    lastName: "Wilson",
    role: "teacher" as const,
    profileImageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
    grade: null,
  },
  // Students
  {
    id: "student-001",
    email: "alex.smith@student.invronlabs.com",
    firstName: "Alex",
    lastName: "Smith",
    role: "student" as const,
    profileImageUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=face",
    grade: "10th",
  },
  {
    id: "student-002",
    email: "maya.patel@student.invronlabs.com",
    firstName: "Maya",
    lastName: "Patel",
    role: "student" as const,
    profileImageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face",
    grade: "11th",
  },
  {
    id: "student-003",
    email: "james.brown@student.invronlabs.com",
    firstName: "James",
    lastName: "Brown",
    role: "student" as const,
    profileImageUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face",
    grade: "12th",
  },
  {
    id: "student-004",
    email: "sophia.garcia@student.invronlabs.com",
    firstName: "Sophia",
    lastName: "Garcia",
    role: "student" as const,
    profileImageUrl: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150&h=150&fit=crop&crop=face",
    grade: "10th",
  },
  {
    id: "student-005",
    email: "liam.martinez@student.invronlabs.com",
    firstName: "Liam",
    lastName: "Martinez",
    role: "student" as const,
    profileImageUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face",
    grade: "11th",
  },
  {
    id: "student-006",
    email: "emma.taylor@student.invronlabs.com",
    firstName: "Emma",
    lastName: "Taylor",
    role: "student" as const,
    profileImageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face",
    grade: "12th",
  },
];

const sampleCourses = [
  {
    id: "course-001",
    name: "Introduction to Artificial Intelligence",
    description: "Learn the fundamentals of AI including machine learning, neural networks, and ethical considerations in AI development.",
    subject: "ai" as const,
    grade: "10th",
    instructorId: "teacher-001",
    status: "active" as const,
  },
  {
    id: "course-002",
    name: "Advanced Machine Learning",
    description: "Deep dive into advanced ML algorithms, deep learning, and practical applications in various industries.",
    subject: "ai" as const,
    grade: "11th",
    instructorId: "teacher-001",
    status: "active" as const,
  },
  {
    id: "course-003",
    name: "Robotics Engineering Fundamentals",
    description: "Hands-on introduction to robotics including mechanical design, sensors, actuators, and programming.",
    subject: "robotics" as const,
    grade: "10th",
    instructorId: "teacher-002",
    status: "active" as const,
  },
  {
    id: "course-004",
    name: "Autonomous Systems Design",
    description: "Advanced robotics course focusing on autonomous navigation, computer vision, and decision-making systems.",
    subject: "robotics" as const,
    grade: "12th",
    instructorId: "teacher-002",
    status: "active" as const,
  },
  {
    id: "course-005",
    name: "Computer Science Principles",
    description: "Foundational course covering programming concepts, algorithms, data structures, and computational thinking.",
    subject: "computer_science" as const,
    grade: "9th",
    instructorId: "teacher-003",
    status: "active" as const,
  },
  {
    id: "course-006",
    name: "Advanced Programming & Data Structures",
    description: "In-depth study of advanced programming techniques, complex data structures, and algorithm optimization.",
    subject: "computer_science" as const,
    grade: "11th",
    instructorId: "teacher-003",
    status: "active" as const,
  },
  {
    id: "course-007",
    name: "AI Ethics and Society",
    description: "Explore the ethical implications of AI technology and its impact on society, privacy, and decision-making.",
    subject: "ai" as const,
    grade: "12th",
    instructorId: "teacher-001",
    status: "draft" as const,
  },
];

const sampleResources = [
  // AI Resources
  {
    id: "resource-001",
    title: "Introduction to Neural Networks",
    description: "Comprehensive guide covering the basics of neural networks, perceptrons, and backpropagation algorithms.",
    type: "pdf" as const,
    subject: "ai" as const,
    fileUrl: "/uploads/neural-networks-intro.pdf",
    fileName: "neural-networks-intro.pdf",
    fileSize: 2500000,
    uploadedById: "teacher-001",
    courseId: "course-001",
  },
  {
    id: "resource-002",
    title: "Machine Learning Algorithms Explained",
    description: "Video series explaining popular ML algorithms including linear regression, decision trees, and clustering.",
    type: "video" as const,
    subject: "ai" as const,
    fileUrl: "/uploads/ml-algorithms-explained.mp4",
    fileName: "ml-algorithms-explained.mp4",
    fileSize: 125000000,
    uploadedById: "teacher-001",
    courseId: "course-001",
  },
  {
    id: "resource-003",
    title: "Deep Learning with Python",
    description: "Practical guide to implementing deep learning models using Python and popular frameworks like TensorFlow.",
    type: "document" as const,
    subject: "ai" as const,
    fileUrl: "/uploads/deep-learning-python.docx",
    fileName: "deep-learning-python.docx",
    fileSize: 1800000,
    uploadedById: "teacher-001",
    courseId: "course-002",
  },
  
  // Robotics Resources
  {
    id: "resource-004",
    title: "Robot Kinematics and Dynamics",
    description: "Mathematical foundations of robot movement, including forward and inverse kinematics calculations.",
    type: "pdf" as const,
    subject: "robotics" as const,
    fileUrl: "/uploads/robot-kinematics.pdf",
    fileName: "robot-kinematics.pdf",
    fileSize: 3200000,
    uploadedById: "teacher-002",
    courseId: "course-003",
  },
  {
    id: "resource-005",
    title: "Sensor Integration in Robotics",
    description: "Hands-on tutorial for integrating various sensors including LIDAR, cameras, and IMUs into robotic systems.",
    type: "video" as const,
    subject: "robotics" as const,
    fileUrl: "/uploads/sensor-integration.mp4",
    fileName: "sensor-integration.mp4",
    fileSize: 89000000,
    uploadedById: "teacher-002",
    courseId: "course-003",
  },
  {
    id: "resource-006",
    title: "Autonomous Navigation Algorithms",
    description: "Advanced techniques for robot path planning, obstacle avoidance, and simultaneous localization and mapping (SLAM).",
    type: "article" as const,
    subject: "robotics" as const,
    fileUrl: "/uploads/autonomous-navigation.md",
    fileName: "autonomous-navigation.md",
    fileSize: 450000,
    uploadedById: "teacher-002",
    courseId: "course-004",
  },
  
  // Computer Science Resources
  {
    id: "resource-007",
    title: "Data Structures and Algorithms",
    description: "Comprehensive textbook covering fundamental data structures, algorithms, and their complexity analysis.",
    type: "pdf" as const,
    subject: "computer_science" as const,
    fileUrl: "/uploads/data-structures-algorithms.pdf",
    fileName: "data-structures-algorithms.pdf",
    fileSize: 5200000,
    uploadedById: "teacher-003",
    courseId: "course-005",
  },
  {
    id: "resource-008",
    title: "Object-Oriented Programming Concepts",
    description: "Interactive tutorial covering OOP principles including inheritance, polymorphism, and encapsulation.",
    type: "video" as const,
    subject: "computer_science" as const,
    fileUrl: "/uploads/oop-concepts.mp4",
    fileName: "oop-concepts.mp4",
    fileSize: 67000000,
    uploadedById: "teacher-003",
    courseId: "course-005",
  },
  {
    id: "resource-009",
    title: "Advanced Sorting Algorithms",
    description: "In-depth analysis of advanced sorting techniques including quicksort, mergesort, and heap sort with performance comparisons.",
    type: "document" as const,
    subject: "computer_science" as const,
    fileUrl: "/uploads/advanced-sorting.docx",
    fileName: "advanced-sorting.docx",
    fileSize: 980000,
    uploadedById: "teacher-003",
    courseId: "course-006",
  },
  
  // Additional Resources
  {
    id: "resource-010",
    title: "Ethics in AI Development",
    description: "Research paper discussing ethical considerations, bias detection, and responsible AI development practices.",
    type: "pdf" as const,
    subject: "ai" as const,
    fileUrl: "/uploads/ai-ethics.pdf",
    fileName: "ai-ethics.pdf",
    fileSize: 1600000,
    uploadedById: "admin-001",
    courseId: "course-007",
  },
  {
    id: "resource-011",
    title: "Introduction to Computational Thinking",
    description: "Foundational concepts for problem-solving using computational methods and logical thinking patterns.",
    type: "article" as const,
    subject: "computer_science" as const,
    fileUrl: "/uploads/computational-thinking.md",
    fileName: "computational-thinking.md",
    fileSize: 320000,
    uploadedById: "teacher-003",
    courseId: "course-005",
  },
  {
    id: "resource-012",
    title: "Robot Programming with Python",
    description: "Step-by-step video guide for programming robots using Python and the Robot Operating System (ROS).",
    type: "video" as const,
    subject: "robotics" as const,
    fileUrl: "/uploads/robot-programming-python.mp4",
    fileName: "robot-programming-python.mp4",
    fileSize: 156000000,
    uploadedById: "teacher-002",
    courseId: "course-003",
  },
];

const sampleEnrollments = [
  // Course 1 enrollments
  { courseId: "course-001", studentId: "student-001" },
  { courseId: "course-001", studentId: "student-002" },
  { courseId: "course-001", studentId: "student-004" },
  
  // Course 2 enrollments
  { courseId: "course-002", studentId: "student-002" },
  { courseId: "course-002", studentId: "student-005" },
  
  // Course 3 enrollments
  { courseId: "course-003", studentId: "student-001" },
  { courseId: "course-003", studentId: "student-003" },
  { courseId: "course-003", studentId: "student-004" },
  { courseId: "course-003", studentId: "student-006" },
  
  // Course 4 enrollments
  { courseId: "course-004", studentId: "student-003" },
  { courseId: "course-004", studentId: "student-006" },
  
  // Course 5 enrollments
  { courseId: "course-005", studentId: "student-001" },
  { courseId: "course-005", studentId: "student-002" },
  { courseId: "course-005", studentId: "student-003" },
  { courseId: "course-005", studentId: "student-004" },
  { courseId: "course-005", studentId: "student-005" },
  
  // Course 6 enrollments
  { courseId: "course-006", studentId: "student-002" },
  { courseId: "course-006", studentId: "student-005" },
  { courseId: "course-006", studentId: "student-006" },
];

export async function seedDatabase() {
  try {
    console.log("🌱 Starting database seeding...");
    
    // Insert users
    console.log("👥 Inserting users...");
    for (const user of sampleUsers) {
      await db.insert(users).values(user).onConflictDoNothing();
    }
    
    // Insert courses
    console.log("📚 Inserting courses...");
    for (const course of sampleCourses) {
      await db.insert(courses).values(course).onConflictDoNothing();
    }
    
    // Insert resources
    console.log("📄 Inserting resources...");
    for (const resource of sampleResources) {
      await db.insert(resources).values(resource).onConflictDoNothing();
    }
    
    // Insert enrollments
    console.log("🎓 Inserting enrollments...");
    for (const enrollment of sampleEnrollments) {
      await db.insert(courseEnrollments).values(enrollment).onConflictDoNothing();
    }
    
    console.log("✅ Database seeding completed successfully!");
    
    // Display summary
    const userCount = await db.$count(users);
    const courseCount = await db.$count(courses);
    const resourceCount = await db.$count(resources);
    const enrollmentCount = await db.$count(courseEnrollments);
    
    console.log("\n📊 Database Summary:");
    console.log(`   Users: ${userCount}`);
    console.log(`   Courses: ${courseCount}`);
    console.log(`   Resources: ${resourceCount}`);
    console.log(`   Enrollments: ${enrollmentCount}`);
    
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

// Run seeding if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}