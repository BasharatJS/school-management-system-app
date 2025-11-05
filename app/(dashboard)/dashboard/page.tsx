"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

export default function DashboardPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (user?.role) {
      // Redirect to role-specific dashboard
      switch (user.role) {
        case "super_admin":
          router.push("/dashboard/super-admin");
          break;
        case "admin":
          router.push("/dashboard/admin");
          break;
        case "teacher":
          router.push("/dashboard/teacher");
          break;
        case "student":
          router.push("/dashboard/student");
          break;
        case "parent":
          router.push("/dashboard/parent");
          break;
        case "accountant":
          router.push("/dashboard/accountant");
          break;
      }
    }
  }, [user, router]);

  return (
    <div className="flex items-center justify-center h-full">
      <p className="text-gray-500">Redirecting to your dashboard...</p>
    </div>
  );
}
