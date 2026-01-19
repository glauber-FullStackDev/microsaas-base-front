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
  ChevronRight,
  Check,
  Trash2,
  Settings,
} from "lucide-react";
import { SettingsPanel } from "@/components/settings-panel";
import { WorkspacePanel } from "@/components/workspace-panel";
import { useI18n } from "@/lib/i18n-context";
import { useNotifications, type Notification } from "@/hooks/use-notifications";

type PanelType = "user-settings" | "workspace" | null;

export function MainApp() {
  const { t } = useI18n();
  const { notifications, isLoading, markAsRead, markAllAsRead } =
    useNotifications();

  const [activePanel, setActivePanel] = useState<PanelType>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsVisible, setNotificationsVisible] = useState(false);

  const notificationsRef = useRef<HTMLDivElement>(null);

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

  const unreadCount = notifications.notifications.filter((n) => !n.read).length;

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const diffInMinutes = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60)
    );

    if (diffInMinutes < 1) return "Agora";
    if (diffInMinutes < 60) return `${diffInMinutes} min atrás`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h atrás`;
    return `${Math.floor(diffInMinutes / 1440)}d atrás`;
  };

  const getNotificationColor = (type: Notification["type"]) => {
    switch (type) {
      case "SYSTEM":
        return "text-green-600";
      case "ALERT":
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
                          onClick={() => markAllAsRead()}
                          className="text-xs"
                        >
                          <Check className="w-3 h-3 mr-1" />
                          {t("main.mark_all_read")}
                        </Button>
                      )}
                    </div>

                    {/* Notifications List */}
                    <div className="max-h-[400px] overflow-y-auto">
                      {notifications.notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                          <p className="text-sm text-muted-foreground">
                            {t("main.no_notifications")}
                          </p>
                        </div>
                      ) : (
                        notifications.notifications.map((notification) => (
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
                                    {formatTime(notification.createdAt)}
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
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Footer */}
                    {notifications.notifications.length > 0 && (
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

      {/* Main Content - Always render, not conditional */}
      <main className="container max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-semibold mb-2 text-balance">
              {t("main.welcome_back")}, John
            </h1>
            <p className="text-muted-foreground text-lg">
              {t("main.workspace_ready")}
            </p>
          </div>

          {/* Quick Actions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <button
              onClick={() => setActivePanel("user-settings")}
              className="group bg-card border border-border rounded-2xl p-6 hover:border-primary/50 transition-all text-left"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <User className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-1">{t("main.user_profile")}</h3>
              <p className="text-sm text-muted-foreground">
                {t("main.user_profile_desc")}
              </p>
              <ChevronRight className="w-5 h-5 text-muted-foreground mt-3 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => setActivePanel("workspace")}
              className="group bg-card border border-border rounded-2xl p-6 hover:border-primary/50 transition-all text-left"
            >
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-colors">
                <Building2 className="w-6 h-6 text-accent" />
              </div>
              <h3 className="font-semibold mb-1">{t("main.workspace")}</h3>
              <p className="text-sm text-muted-foreground">
                {t("main.workspace_desc")}
              </p>
              <ChevronRight className="w-5 h-5 text-muted-foreground mt-3 group-hover:translate-x-1 transition-transform" />
            </button>

            <div className="bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20 rounded-2xl p-6">
              <Crown className="w-12 h-12 text-primary mb-4" />
              <h3 className="font-semibold mb-1">{t("main.upgrade_plan")}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {t("main.upgrade_desc")}
              </p>
              <Button size="sm" className="mt-auto">
                <Zap className="w-4 h-4 mr-2" />
                {t("main.upgrade")}
              </Button>
            </div>
          </div>

          {/* Status Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">
                  {t("main.api_calls")}
                </span>
                <Zap className="w-4 h-4 text-accent" />
              </div>
              <div className="text-2xl font-semibold">2,847</div>
              <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-accent w-[45%]" />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                45% {t("main.of_limit")} 10,000 {t("main.limit")}
              </p>
            </div>

            <div className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">
                  {t("main.team_members")}
                </span>
                <Users className="w-4 h-4 text-primary" />
              </div>
              <div className="text-2xl font-semibold">3 / 5</div>
              <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary w-[60%]" />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                2 {t("main.seats_available")}
              </p>
            </div>

            <div className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">
                  {t("main.storage")}
                </span>
                <Shield className="w-4 h-4 text-chart-3" />
              </div>
              <div className="text-2xl font-semibold">4.2 GB</div>
              <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-chart-3 w-[28%]" />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                28% {t("main.of_limit")} 15 GB {t("main.used")}
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Settings Panel - Now uses activePanel instead of view and isPanelOpen */}
      {activePanel === "user-settings" && (
        <SettingsPanel onClose={() => setActivePanel(null)}>
          {/* Language Selector */}
          {/* Language Selector is now in the settings panel */}
        </SettingsPanel>
      )}

      {/* Workspace Panel - Now uses activePanel instead of view and isPanelOpen */}
      {activePanel === "workspace" && (
        <WorkspacePanel onClose={() => setActivePanel(null)} />
      )}
    </div>
  );
}
