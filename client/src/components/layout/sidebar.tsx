import { useState } from "react";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  FolderOpen,
  Upload,
  Book,
  GraduationCap,
  Presentation,
  Shield,
  Brain,
  Bot,
  Monitor,
} from "lucide-react";

interface NavItem {
  title: string;
  href: string;
  icon: any;
  testId: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const navigationGroups: NavGroup[] = [
  {
    title: "Management",
    items: [
      {
        title: "Dashboard",
        href: "/",
        icon: BarChart3,
        testId: "nav-dashboard",
      },
      {
        title: "Resource Library",
        href: "/resources",
        icon: FolderOpen,
        testId: "nav-resources",
      },
      {
        title: "Upload Content",
        href: "/upload",
        icon: Upload,
        testId: "nav-upload",
      },
      {
        title: "Course Management",
        href: "/courses",
        icon: Book,
        testId: "nav-courses",
      },
    ],
  },
  {
    title: "User Management",
    items: [
      {
        title: "Students",
        href: "/users?role=student",
        icon: GraduationCap,
        testId: "nav-students",
      },
      {
        title: "Teachers",
        href: "/users?role=teacher",
        icon: Presentation,
        testId: "nav-teachers",
      },
      {
        title: "Admin Users",
        href: "/users?role=admin",
        icon: Shield,
        testId: "nav-admins",
      },
    ],
  },
  {
    title: "Subjects",
    items: [
      {
        title: "Artificial Intelligence",
        href: "/resources?subject=ai",
        icon: Brain,
        testId: "nav-ai",
      },
      {
        title: "Robotics",
        href: "/resources?subject=robotics",
        icon: Bot,
        testId: "nav-robotics",
      },
      {
        title: "Computer Science",
        href: "/resources?subject=computer_science",
        icon: Monitor,
        testId: "nav-computer-science",
      },
    ],
  },
];

export default function Sidebar() {
  const [location, setLocation] = useLocation();

  const isActive = (href: string) => {
    if (href === "/") {
      return location === "/";
    }
    return location.startsWith(href);
  };

  return (
    <aside className="w-64 bg-white shadow-sm border-r border-neutral-200 hidden lg:block">
      <div className="p-6">
        {navigationGroups.map((group) => (
          <div key={group.title} className="mb-8">
            <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-3">
              {group.title}
            </h3>
            <nav className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                
                return (
                  <button
                    key={item.href}
                    onClick={() => setLocation(item.href)}
                    className={cn(
                      "w-full text-left rounded-lg px-3 py-2 flex items-center space-x-3 text-sm font-medium transition-colors",
                      active
                        ? "bg-primary text-white"
                        : "text-neutral-700 hover:bg-neutral-100"
                    )}
                    data-testid={item.testId}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.title}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        ))}
      </div>
    </aside>
  );
}
