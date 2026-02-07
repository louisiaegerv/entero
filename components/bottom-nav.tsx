"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Clock,
  MessageCircle,
  ScrollText,
  MoreHorizontal,
  ChefHat,
  Settings,
  User,
  X,
  ArrowRight,
  Sparkles,
  Plus,
  StickyNote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  bgColor: string;
  iconColor: string;
  onClick: () => void;
}

/**
 * Mobile-First Bottom Navigation for Entero
 *
 * Tabs: Home (Dashboard), Transit, FAB (Chat), Logs, More
 */
export function BottomNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const isMobile = useIsMobile();
  const [isFabOpen, setIsFabOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<string | null>(null);

  // Check if a route is active
  const isActive = (path: string) => {
    if (path === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(path);
  };

  // Handle quick log action
  const handleQuickLogClick = () => {
    setSelectedAction("log");
    setTimeout(() => {
      setIsFabOpen(false);
      setSelectedAction(null);
      router.push("/logs");
    }, 150);
  };

  // Handle ask AI action
  const handleAskAIClick = () => {
    setSelectedAction("chat");
    setTimeout(() => {
      setIsFabOpen(false);
      setSelectedAction(null);
      router.push("/chat");
    }, 150);
  };

  // Handle new transit test action
  const handleTransitTestClick = () => {
    setSelectedAction("transit");
    setTimeout(() => {
      setIsFabOpen(false);
      setSelectedAction(null);
      router.push("/transit-test");
    }, 150);
  };

  // Quick actions configuration for FAB menu
  const quickActions: QuickAction[] = [
    {
      id: "chat",
      title: "Ask AI",
      description: "Get personalized gut health insights",
      icon: Sparkles,
      bgColor: "bg-entero-accent/10",
      iconColor: "text-entero-accent",
      onClick: handleAskAIClick,
    },
    {
      id: "log",
      title: "Quick Log",
      description: "Log a symptom or meal quickly",
      icon: StickyNote,
      bgColor: "bg-entero-lavender/10",
      iconColor: "text-entero-lavender",
      onClick: handleQuickLogClick,
    },
    {
      id: "transit",
      title: "Transit Test",
      description: "Start a new transit time test",
      icon: Clock,
      bgColor: "bg-entero-violet/10",
      iconColor: "text-entero-violet",
      onClick: handleTransitTestClick,
    },
  ];

  // Only show on mobile
  if (!isMobile) return null;

  return (
    <>
      {/* Bottom Tab Bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-t border-black/5 md:hidden"
        style={{
          paddingBottom: "max(0px, env(safe-area-inset-bottom))",
        }}
      >
        <div className="flex items-center justify-around h-16 px-2">
          {/* Home / Dashboard */}
          <Link href="/dashboard">
            <button
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-xl transition-all duration-200",
                isActive("/dashboard")
                  ? "text-entero-accent"
                  : "text-entero-muted hover:text-entero-text",
              )}
            >
              <div
                className={cn(
                  "relative",
                  isActive("/dashboard") &&
                    "after:absolute after:-bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:bg-entero-accent after:rounded-full",
                )}
              >
                <LayoutDashboard
                  className={cn(
                    "w-5 h-5 transition-transform duration-200",
                    isActive("/dashboard") && "scale-110",
                  )}
                />
              </div>
              <span
                className={cn(
                  "text-[10px] font-medium transition-all duration-200",
                  isActive("/dashboard") && "text-entero-accent",
                )}
              >
                Home
              </span>
            </button>
          </Link>

          {/* Transit Test */}
          <Link href="/transit-test">
            <button
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-xl transition-all duration-200",
                isActive("/transit-test")
                  ? "text-entero-accent"
                  : "text-entero-muted hover:text-entero-text",
              )}
            >
              <div
                className={cn(
                  "relative",
                  isActive("/transit-test") &&
                    "after:absolute after:-bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:bg-entero-accent after:rounded-full",
                )}
              >
                <Clock
                  className={cn(
                    "w-5 h-5 transition-transform duration-200",
                    isActive("/transit-test") && "scale-110",
                  )}
                />
              </div>
              <span
                className={cn(
                  "text-[10px] font-medium transition-all duration-200",
                  isActive("/transit-test") && "text-entero-accent",
                )}
              >
                Transit
              </span>
            </button>
          </Link>

          {/* FAB (Floating Action Button) - Chat */}
          <div className="relative -top-5">
            <Button
              variant="default"
              size="icon"
              className="w-14 h-14 rounded-full bg-gradient-to-r from-entero-lavender to-entero-accent hover:from-entero-accent hover:to-entero-violet text-white shadow-lg shadow-entero-accent/25 border-4 border-white"
              aria-label="Quick actions"
              onClick={() => setIsFabOpen(true)}
            >
              <MessageCircle className="w-6 h-6" />
            </Button>
          </div>

          {/* Logs */}
          <Link href="/logs">
            <button
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-xl transition-all duration-200",
                isActive("/logs")
                  ? "text-entero-accent"
                  : "text-entero-muted hover:text-entero-text",
              )}
            >
              <div
                className={cn(
                  "relative",
                  isActive("/logs") &&
                    "after:absolute after:-bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:bg-entero-accent after:rounded-full",
                )}
              >
                <ScrollText
                  className={cn(
                    "w-5 h-5 transition-transform duration-200",
                    isActive("/logs") && "scale-110",
                  )}
                />
              </div>
              <span
                className={cn(
                  "text-[10px] font-medium transition-all duration-200",
                  isActive("/logs") && "text-entero-accent",
                )}
              >
                Logs
              </span>
            </button>
          </Link>

          {/* More */}
          <button
            className={cn(
              "flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-xl transition-all duration-200",
              isActive("/recipes") || isActive("/settings") || isActive("/chat")
                ? "text-entero-accent"
                : "text-entero-muted hover:text-entero-text",
            )}
            onClick={() => setIsMoreOpen(true)}
          >
            <div
              className={cn(
                "relative",
                (isActive("/recipes") || isActive("/settings") || isActive("/chat")) &&
                  "after:absolute after:-bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:bg-entero-accent after:rounded-full",
              )}
            >
              <MoreHorizontal
                className={cn(
                  "w-5 h-5 transition-transform duration-200",
                  (isActive("/recipes") || isActive("/settings") || isActive("/chat")) &&
                    "scale-110",
                )}
              />
            </div>
            <span
              className={cn(
                "text-[10px] font-medium transition-all duration-200",
                (isActive("/recipes") || isActive("/settings") || isActive("/chat")) &&
                  "text-entero-accent",
              )}
            >
              More
            </span>
          </button>
        </div>
      </nav>

      {/* FAB Bottom Sheet (Quick Actions) */}
      {isFabOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 animate-in fade-in duration-200 md:hidden"
            onClick={() => setIsFabOpen(false)}
          />

          {/* Bottom Sheet */}
          <div className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl border-t border-black/5 animate-in slide-in-from-bottom duration-300 md:hidden">
            {/* Handle bar */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-12 h-1.5 rounded-full bg-entero-muted/30" />
            </div>

            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-entero-lavender to-entero-accent flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-entero-text">Quick Actions</h3>
                    <p className="text-sm text-entero-muted">
                      What would you like to do?
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-full"
                  onClick={() => setIsFabOpen(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  const isSelected = selectedAction === action.id;

                  return (
                    <button
                      key={action.id}
                      onClick={action.onClick}
                      className={cn(
                        "w-full group p-4 rounded-xl border transition-all duration-300 text-left",
                        isSelected
                          ? "border-entero-accent/50 bg-entero-accent/5"
                          : "border-black/5 bg-entero-bg active:scale-[0.98]",
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={cn(
                            "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300",
                            action.bgColor,
                            isSelected && "scale-110",
                          )}
                        >
                          <Icon className={cn("w-6 h-6", action.iconColor)} />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-entero-text">
                            {action.title}
                          </h4>
                          <p className="text-sm text-entero-muted">
                            {action.description}
                          </p>
                        </div>
                        <ArrowRight
                          className={cn(
                            "w-5 h-5 text-entero-muted transition-all duration-300",
                            isSelected && "text-entero-accent translate-x-1",
                          )}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Safe area padding */}
            <div className="h-[env(safe-area-inset-bottom)]" />
          </div>
        </>
      )}

      {/* More Bottom Sheet */}
      {isMoreOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 animate-in fade-in duration-200 md:hidden"
            onClick={() => setIsMoreOpen(false)}
          />

          {/* Bottom Sheet */}
          <div className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl border-t border-black/5 animate-in slide-in-from-bottom duration-300 md:hidden">
            {/* Handle bar */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-12 h-1.5 rounded-full bg-entero-muted/30" />
            </div>

            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-entero-violet to-entero-accent flex items-center justify-center">
                    <MoreHorizontal className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-entero-text">More Options</h3>
                    <p className="text-sm text-entero-muted">
                      Additional features
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-full"
                  onClick={() => setIsMoreOpen(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* Menu Items */}
              <div className="space-y-3">
                <Link href="/chat" onClick={() => setIsMoreOpen(false)}>
                  <button className="w-full group p-4 rounded-xl border border-black/5 bg-entero-bg transition-all duration-300 text-left active:scale-[0.98]">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-entero-accent/10 flex items-center justify-center flex-shrink-0">
                        <MessageCircle className="w-6 h-6 text-entero-accent" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-entero-text">AI Chat</h4>
                        <p className="text-sm text-entero-muted">
                          Get personalized insights
                        </p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-entero-muted group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                </Link>

                <Link href="/recipes" onClick={() => setIsMoreOpen(false)}>
                  <button className="w-full group p-4 rounded-xl border border-black/5 bg-entero-bg transition-all duration-300 text-left active:scale-[0.98]">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-entero-lavender/10 flex items-center justify-center flex-shrink-0">
                        <ChefHat className="w-6 h-6 text-entero-lavender" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-entero-text">Recipes</h4>
                        <p className="text-sm text-entero-muted">
                          Gut-friendly meal ideas
                        </p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-entero-muted group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                </Link>

                <Link href="/settings" onClick={() => setIsMoreOpen(false)}>
                  <button className="w-full group p-4 rounded-xl border border-black/5 bg-entero-bg transition-all duration-300 text-left active:scale-[0.98]">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-entero-muted/10 flex items-center justify-center flex-shrink-0">
                        <Settings className="w-6 h-6 text-entero-muted" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-entero-text">Settings</h4>
                        <p className="text-sm text-entero-muted">
                          Manage your preferences
                        </p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-entero-muted group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                </Link>
              </div>
            </div>

            {/* Safe area padding */}
            <div className="h-[env(safe-area-inset-bottom)]" />
          </div>
        </>
      )}
    </>
  );
}
