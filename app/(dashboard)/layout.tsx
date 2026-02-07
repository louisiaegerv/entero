"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { BottomNavigation } from "@/components/bottom-nav";
import { Background } from "@/components/background";
import {
  SidebarProvider,
} from "@/components/ui/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider defaultOpen={true}>
      <Background showGrid={true} className="w-full">
        <div className="flex min-h-screen w-full overflow-hidden">
          <AppSidebar />
          {/* Main Content */}
          <main className="flex-1 p-6 pt-10 w-full min-w-0 overflow-hidden pb-24 md:pb-6">
            <div className="animate-fade-in w-full">{children}</div>
          </main>
        </div>
        {/* Mobile Bottom Navigation */}
        <BottomNavigation />
      </Background>
    </SidebarProvider>
  );
}
