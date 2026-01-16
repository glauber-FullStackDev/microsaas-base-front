"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  User,
  Users,
  Shield,
  Bell,
  Building2,
  Menu,
  X,
  Search,
  Crown,
  Zap,
  Check,
  Trash2,
  Settings,
} from "lucide-react";
import { SettingsPanel } from "@/components/settings-panel";
import { WorkspacePanel } from "@/components/workspace-panel";
import { useI18n } from "@/lib/i18n-context";
import Link from "next/link";
import { usePathname, redirect } from "next/navigation";
import { useAuth } from "@/context/auth-context";

type PanelType = "user-settings" | "workspace" | null;

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "info" | "success" | "warning";
}

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  const pathname = usePathname();
  const { isAuthenticated, isLoading, user, logout } = useAuth();

  // All useState hooks must be called before any conditional returns
  const [activePanel, setActivePanel] = useState<PanelType>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      title: "New team member",
      message: "Sarah Johnson joined your workspace",
      time: "5 min ago",
      read: false,
      type: "info",
    },
    {
      id: "2",
      title: "API limit warning",
      message: "You have used 80% of your API quota",
      time: "2 hours ago",
      read: false,
      type: "warning",
    },
    {
      id: "3",
      title: "Payment successful",
      message: "Your subscription has been renewed",
      time: "1 day ago",
      read: true,
      type: "success",
    },
    {
      id: "4",
      title: "Security update",
      message: "Two-factor authentication is now enabled",
      time: "2 days ago",
      read: true,
      type: "info",
    },
  ]);

  const notificationsRef = useRef<HTMLDivElement>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      redirect("/");
    }
  }, [isAuthenticated, isLoading]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target as Node)
      ) {
        setNotificationsVisible(false);
        setTimeout(() => setNotificationsOpen(false), 200);
      }
    };

    if (notificationsOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      setTimeout(() => setNotificationsVisible(true), 10);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [notificationsOpen]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary mb-4 animate-pulse">
            <div className="w-6 h-6 border-2 border-primary-foreground rounded-md" />
          </div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render if not authenticated (will redirect)
  if (!isAuthenticated) {
    return null;
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  const getNotificationColor = (type: Notification["type"]) => {
    switch (type) {
      case "success":
        return "text-green-600";
      case "warning":
        return "text-amber-600";
      default:
        return "text-primary";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="flex items-center justify-between px-4 md:px-6 h-14">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 hover:bg-muted rounded-lg"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <div className="w-4 h-4 border-2 border-primary-foreground rounded" />
              </div>
              <span className="font-semibold text-lg hidden sm:inline">
                Workspace
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder={t("main.search")}
                className="pl-10 pr-4 py-2 bg-muted/50 border border-border rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            {/* Workspace Settings button for desktop */}
            <Button
              variant="ghost"
              size="icon"
              className="hidden md:flex"
              onClick={() => setActivePanel("workspace")}
              title={t("main.workspace")}
            >
              <Settings className="w-5 h-5" />
            </Button>

            {/* Notifications Dropdown */}
            <div className="relative" ref={notificationsRef}>
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full" />
                )}
              </Button>

              {notificationsOpen && (
                <>
                  <div
                    className={`fixed sm:absolute right-2 sm:right-0 top-16 sm:top-full sm:mt-2 w-[calc(100vw-1rem)] sm:w-96 max-w-md bg-card border border-border rounded-xl shadow-lg z-50 ${
                      notificationsVisible
                        ? "animate-scale-in"
                        : "animate-scale-out"
                    }`}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-border">
                      <div>
                        <h3 className="font-semibold">
                          {t("main.notifications")}
                        </h3>
                        {unreadCount > 0 && (
                          <p className="text-xs text-muted-foreground">
                            {unreadCount} {t("main.unread")}
                          </p>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={markAllAsRead}
                          className="text-xs"
                        >
                          <Check className="w-3 h-3 mr-1" />
                          {t("main.mark_all_read")}
                        </Button>
                      )}
                    </div>

                    {/* Notifications List */}
                    <div className="max-h-[400px] overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                          <p className="text-sm text-muted-foreground">
                            {t("main.no_notifications")}
                          </p>
                        </div>
                      ) : (
                        notifications.map((notification) => (
                          <div
                            key={notification.id}
                            className={`p-4 border-b border-border last:border-b-0 hover:bg-muted/30 transition-colors group ${
                              !notification.read ? "bg-primary/5" : ""
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div
                                className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                                  !notification.read
                                    ? "bg-accent"
                                    : "bg-transparent"
                                }`}
                              />

                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2 mb-1">
                                  <h4
                                    className={`text-sm font-medium ${getNotificationColor(
                                      notification.type
                                    )}`}
                                  >
                                    {notification.title}
                                  </h4>
                                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                                    {notification.time}
                                  </span>
                                </div>
                                <p className="text-sm text-muted-foreground mb-2">
                                  {notification.message}
                                </p>

                                <div className="flex items-center gap-2">
                                  {!notification.read && (
                                    <button
                                      onClick={() =>
                                        markAsRead(notification.id)
                                      }
                                      className="text-xs text-primary hover:underline"
                                    >
                                      {t("main.mark_as_read")}
                                    </button>
                                  )}
                                  <button
                                    onClick={() =>
                                      deleteNotification(notification.id)
                                    }
                                    className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    {t("main.delete")}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Footer */}
                    {notifications.length > 0 && (
                      <div className="p-3 border-t border-border">
                        <button className="w-full text-center text-sm text-primary hover:underline font-medium">
                          {t("main.view_all")}
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => setActivePanel("user-settings")}
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-muted"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-medium text-sm">
                JD
              </div>
              <span className="text-sm font-medium hidden sm:inline">
                John Doe
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Bar */}
      <nav className="border-b border-border bg-background">
        <div className="container max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex items-center gap-1 overflow-x-auto py-3">
            <Link
              href="/"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                pathname === "/"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              Dashboard
            </Link>
            <Link
              href="/projects"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                pathname.startsWith("/projects")
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              Projetos
            </Link>
            <Link
              href="/analytics"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                pathname.startsWith("/analytics")
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              Análises
            </Link>
            <Link
              href="/team"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                pathname.startsWith("/team")
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              Equipe
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-card border-b border-border p-4 space-y-2">
          <button
            onClick={() => {
              setActivePanel(null);
              setMobileMenuOpen(false);
            }}
            className="w-full text-left px-4 py-2 rounded-lg hover:bg-muted text-sm"
          >
            Home
          </button>
          <button
            onClick={() => {
              setActivePanel("user-settings");
              setMobileMenuOpen(false);
            }}
            className="w-full text-left px-4 py-2 rounded-lg hover:bg-muted text-sm"
          >
            User Settings
          </button>
          <button
            onClick={() => {
              setActivePanel("workspace");
              setMobileMenuOpen(false);
            }}
            className="w-full text-left px-4 py-2 rounded-lg hover:bg-muted text-sm"
          >
            Workspace Settings
          </button>
        </div>
      )}

      {/* Main Content */}
      <main className="container max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
        {children}
      </main>

      {/* Settings Panel - Always available when header exists */}
      {activePanel === "user-settings" && (
        <SettingsPanel onClose={() => setActivePanel(null)}></SettingsPanel>
      )}

      {/* Workspace Panel - Always available when header exists */}
      {activePanel === "workspace" && (
        <WorkspacePanel onClose={() => setActivePanel(null)} />
      )}
    </div>
  );
}
