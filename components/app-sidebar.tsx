"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ChefHat,
  Clock,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  ScrollText,
  Settings,
  User,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const navigationItems = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    href: "/dashboard",
  },
  {
    title: "Transit Test",
    icon: Clock,
    href: "/transit-test",
  },
  {
    title: "Logs",
    icon: ScrollText,
    href: "/logs",
  },
  {
    title: "Recipes",
    icon: ChefHat,
    href: "/recipes",
  },
  {
    title: "AI Chat",
    icon: MessageCircle,
    href: "/chat",
  },
];

function NavItem({
  item,
  isActive,
}: {
  item: (typeof navigationItems)[0];
  isActive: boolean;
}) {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={isActive}
        tooltip={item.title}
        className={`transition-all duration-200 ${
          isActive
            ? "bg-entero-accent/10 text-entero-accent hover:bg-entero-accent/15"
            : "hover:bg-entero-accent/5"
        }`}
      >
        <Link href={item.href} className="flex items-center gap-3">
          <item.icon
            className={`h-5 w-5 transition-colors ${
              isActive ? "text-entero-accent" : "text-entero-muted"
            }`}
          />
          <span className="font-medium">{item.title}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/auth/login");
  };

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-white/50 !bg-white/70 !backdrop-blur-xl"
      {...props}
    >
      <SidebarHeader className="px-4 py-5">
        <Link
          href="/dashboard"
          className="flex items-center gap-3 group"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-entero-lavender to-entero-accent shadow-lg shadow-entero-accent/20 transition-transform duration-300 group-hover:scale-105">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-heading text-lg font-bold text-entero-text">
              Entero
            </span>
            <span className="text-[10px] text-entero-muted -mt-0.5">
              Gut Health Tracker
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-3 py-4">
        <SidebarMenu className="space-y-1">
          {navigationItems.map((item) => (
            <NavItem
              key={item.href}
              item={item}
              isActive={pathname === item.href || pathname.startsWith(`${item.href}/`)}
            />
          ))}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="border-t border-black/5 p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="data-[state=open]:bg-entero-accent/10"
                >
                  <Avatar className="h-8 w-8 rounded-xl border-2 border-white shadow-sm">
                    <AvatarFallback className="rounded-xl bg-gradient-to-br from-entero-lavender to-entero-accent text-white text-xs font-semibold">
                      U
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold text-entero-text">
                      User
                    </span>
                    <span className="truncate text-xs text-entero-muted">
                      Free Plan
                    </span>
                  </div>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side="top"
                className="w-[--radix-popper-anchor-width] rounded-2xl border border-black/5 bg-white/95 backdrop-blur-xl shadow-card"
              >
                <DropdownMenuItem className="rounded-xl cursor-pointer">
                  <User className="mr-2 h-4 w-4 text-entero-muted" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem className="rounded-xl cursor-pointer">
                  <Settings className="mr-2 h-4 w-4 text-entero-muted" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-black/5" />
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="rounded-xl cursor-pointer text-red-500 focus:text-red-500"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail className="bg-transparent" />
    </Sidebar>
  );
}
