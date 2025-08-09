import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Bot, Monitor, GraduationCap, Users, BookOpen } from "lucide-react";
import { LoginDialog } from "@/components/LoginDialog";

export default function Landing() {
  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <GraduationCap className="w-4 h-4 text-white" />
                </div>
                <span className="text-xl font-semibold text-neutral-800">Invron Labs</span>
              </div>
            </div>
            <LoginDialog>
              <Button
                className="bg-primary hover:bg-primary/90"
                data-testid="button-login"
              >
                Sign In
              </Button>
            </LoginDialog>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl lg:text-6xl font-bold text-neutral-800 mb-6">
            Transform Education with
            <span className="text-primary"> AI & Robotics</span>
          </h1>
          <p className="text-xl text-neutral-600 mb-8 max-w-3xl mx-auto">
            Comprehensive student management and resource sharing platform for modern AI, 
            Robotics, and Computer Science education. Built for schools, teachers, and students.
          </p>
          <LoginDialog>
            <Button
              size="lg"
              className="bg-primary hover:bg-primary/90 text-lg px-8 py-4"
              data-testid="button-get-started"
            >
              Get Started
            </Button>
          </LoginDialog>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-neutral-800 mb-4">
              Everything You Need for Modern Education
            </h2>
            <p className="text-xl text-neutral-600">
              Comprehensive tools for managing students, resources, and curriculum
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="border-neutral-200">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Brain className="w-6 h-6 text-primary" />
                </div>
                <CardTitle data-testid="text-ai-title">Artificial Intelligence</CardTitle>
                <CardDescription>
                  Comprehensive AI curriculum with machine learning, neural networks, 
                  and practical applications for all grade levels.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-neutral-200">
              <CardHeader>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <Bot className="w-6 h-6 text-accent" />
                </div>
                <CardTitle data-testid="text-robotics-title">Robotics Engineering</CardTitle>
                <CardDescription>
                  Hands-on robotics education covering hardware, programming, 
                  and real-world applications in engineering and automation.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-neutral-200">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Monitor className="w-6 h-6 text-secondary" />
                </div>
                <CardTitle data-testid="text-cs-title">Computer Science</CardTitle>
                <CardDescription>
                  Complete computer science curriculum from programming fundamentals 
                  to advanced software development and system design.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section className="py-20 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-neutral-800 mb-4">
              Powerful Platform Features
            </h2>
            <p className="text-xl text-neutral-600">
              Built for educators, administrators, and students
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="space-y-8">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mt-1">
                    <Users className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-800 mb-2" data-testid="text-user-management">
                      User Management
                    </h3>
                    <p className="text-neutral-600">
                      Comprehensive user roles for administrators, teachers, and students 
                      with appropriate access controls and permissions.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-secondary rounded-lg flex items-center justify-center mt-1">
                    <BookOpen className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-800 mb-2" data-testid="text-resource-library">
                      Resource Library
                    </h3>
                    <p className="text-neutral-600">
                      Upload, organize, and share educational content including videos, 
                      PDFs, articles, and interactive materials.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center mt-1">
                    <GraduationCap className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-800 mb-2" data-testid="text-course-management">
                      Course Management
                    </h3>
                    <p className="text-neutral-600">
                      Create and manage courses, track student progress, 
                      and organize curriculum by subject and grade level.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
                  <GraduationCap className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-neutral-800 mb-4">
                  Ready to Transform Your Classroom?
                </h3>
                <p className="text-neutral-600 mb-6">
                  Join thousands of educators already using Invron Labs 
                  to deliver cutting-edge STEM education.
                </p>
                <LoginDialog>
                  <Button
                    size="lg"
                    className="bg-primary hover:bg-primary/90 w-full"
                    data-testid="button-start-teaching"
                  >
                    Start Teaching Today
                  </Button>
                </LoginDialog>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-semibold">Invron Labs</span>
            </div>
            <p className="text-neutral-400" data-testid="text-footer-description">
              Empowering the next generation through AI, Robotics, and Computer Science education
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
