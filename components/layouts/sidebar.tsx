"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Users,
  UserCog,
  BookOpen,
  ClipboardCheck,
  IndianRupee,
  FileText,
  Calendar,
  BookMarked,
  Megaphone,
  BarChart3,
  Settings,
  GraduationCap,
  Receipt,
  ChevronDown,
  PlusCircle,
  Edit3,
  Award,
  UserCheck,
  Mail,
} from "lucide-react";

interface SubNavItem {
  title: string;
  href: string;
  icon: any;
}

interface NavItem {
  title: string;
  href: string;
  icon: any;
  roles: string[];
  subItems?: SubNavItem[];
}

const navigation: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["super_admin", "admin", "teacher", "student", "parent", "accountant"],
  },
  {
    title: "Students",
    href: "/students",
    icon: Users,
    roles: ["super_admin", "admin", "teacher"],
  },
  {
    title: "Teachers",
    href: "/teachers",
    icon: UserCog,
    roles: ["super_admin", "admin"],
  },
  {
    title: "Classes",
    href: "/classes",
    icon: BookOpen,
    roles: ["super_admin", "admin"],
  },
  {
    title: "Attendance",
    href: "/attendance",
    icon: ClipboardCheck,
    roles: ["super_admin", "admin", "teacher"],
  },
  {
    title: "Fees",
    href: "/fees",
    icon: IndianRupee,
    roles: ["super_admin", "admin", "accountant"],
  },
  {
    title: "Fee Structures",
    href: "/fees/structures",
    icon: Receipt,
    roles: ["super_admin", "admin"],
  },
  {
    title: "Exams",
    href: "/exams",
    icon: FileText,
    roles: ["super_admin", "admin", "teacher"],
    subItems: [
      {
        title: "Create Exam",
        href: "/exams/create",
        icon: PlusCircle,
      },
      {
        title: "Enter Marks",
        href: "/exams/marks",
        icon: Edit3,
      },
      {
        title: "View Results",
        href: "/exams/results",
        icon: Award,
      },
    ],
  },
  {
    title: "Timetable",
    href: "/timetable",
    icon: Calendar,
    roles: ["super_admin", "admin", "teacher", "student"],
  },
  {
    title: "Homework",
    href: "/homework",
    icon: BookMarked,
    roles: ["super_admin", "admin", "teacher", "student"],
  },
  {
    title: "Announcements",
    href: "/announcements",
    icon: Megaphone,
    roles: ["super_admin", "admin"],
  },
  {
    title: "Student Approvals",
    href: "/approvals",
    icon: UserCheck,
    roles: ["super_admin", "admin"],
  },
  {
    title: "Staff Invitations",
    href: "/staff-invitations",
    icon: Mail,
    roles: ["super_admin", "admin"],
  },
  {
    title: "Reports",
    href: "/reports",
    icon: BarChart3,
    roles: ["super_admin", "admin", "accountant"],
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    roles: ["super_admin"],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const [openMenus, setOpenMenus] = useState<string[]>([]);

  const filteredNavigation = navigation.filter((item) =>
    user?.role ? item.roles.includes(user.role) : false
  );

  // Auto-open menu if current path is a sub-item
  useEffect(() => {
    filteredNavigation.forEach((item) => {
      if (item.subItems) {
        const hasActiveSubItem = item.subItems.some(
          (subItem) => pathname === subItem.href
        );
        if (hasActiveSubItem && !openMenus.includes(item.href)) {
          setOpenMenus((prev) => [...prev, item.href]);
        }
      }
    });
  }, [pathname]);

  const toggleMenu = (href: string) => {
    setOpenMenus((prev) =>
      prev.includes(href) ? prev.filter((item) => item !== href) : [...prev, href]
    );
  };

  return (
    <div className="flex h-full w-64 flex-col border-r border-gray-200 bg-white">
      {/* Logo */}
      <div className="flex h-16 items-center justify-center border-b border-gray-200 px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-base font-bold text-gray-900">School</span>
            <span className="text-base font-bold text-gray-900">Management</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {filteredNavigation.map((item) => {
          const Icon = item.icon;
          const hasSubItems = item.subItems && item.subItems.length > 0;
          const isOpen = openMenus.includes(item.href);
          const isParentActive = pathname.startsWith(item.href);

          // Check if any sub-item is active
          const hasActiveSubItem = hasSubItems
            ? item.subItems!.some((subItem) => pathname === subItem.href)
            : false;

          // Parent item is active only if exact match (for items without sub-items)
          const isActive = !hasSubItems && pathname === item.href;

          return (
            <div key={item.href}>
              {/* Main Menu Item */}
              {hasSubItems ? (
                <div
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-md transition-colors",
                    isParentActive
                      ? "bg-primary/10 border-l-4 border-primary"
                      : "hover:bg-gray-100"
                  )}
                >
                  <Link
                    href={item.href}
                    className={cn(
                      "flex flex-1 items-center gap-3 py-2 text-sm font-medium transition-colors",
                      isParentActive
                        ? "text-primary pl-2"
                        : "text-gray-700 hover:text-gray-900 px-3"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {item.title}
                  </Link>
                  <button
                    onClick={() => toggleMenu(item.href)}
                    className={cn(
                      "px-2 py-2 text-gray-500 hover:text-gray-700 transition-colors",
                      isParentActive && "text-primary"
                    )}
                  >
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-200",
                        isOpen ? "rotate-180" : ""
                      )}
                    />
                  </button>
                </div>
              ) : (
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary border-l-4 border-primary"
                      : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {item.title}
                </Link>
              )}

              {/* Sub Menu Items */}
              {hasSubItems && isOpen && (
                <div className="ml-4 mt-1 space-y-1 border-l-2 border-gray-200 pl-2">
                  {item.subItems!.map((subItem) => {
                    const SubIcon = subItem.icon;
                    const isSubActive = pathname === subItem.href;

                    return (
                      <Link
                        key={subItem.href}
                        href={subItem.href}
                        className={cn(
                          "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                          isSubActive
                            ? "bg-primary/10 text-primary border-l-4 border-primary"
                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                        )}
                      >
                        <SubIcon className="h-4 w-4" />
                        {subItem.title}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
}
