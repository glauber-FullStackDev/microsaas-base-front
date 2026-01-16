"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  User,
  Users,
  Shield,
  Building2,
  Crown,
  Zap,
  ChevronRight,
} from "lucide-react";
import { useI18n } from "@/lib/i18n-context";

export default function DashboardPage() {
  const { t } = useI18n();

  return (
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
        <div className="group bg-card border border-border rounded-2xl p-6 hover:border-primary/50 transition-all">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
            <User className="w-6 h-6 text-primary" />
          </div>
          <h3 className="font-semibold mb-1">{t("main.user_profile")}</h3>
          <p className="text-sm text-muted-foreground">
            {t("main.user_profile_desc")}
          </p>
          <ChevronRight className="w-5 h-5 text-muted-foreground mt-3 group-hover:translate-x-1 transition-transform" />
        </div>

        <div className="group bg-card border border-border rounded-2xl p-6 hover:border-primary/50 transition-all">
          <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-colors">
            <Building2 className="w-6 h-6 text-accent" />
          </div>
          <h3 className="font-semibold mb-1">{t("main.workspace")}</h3>
          <p className="text-sm text-muted-foreground">
            {t("main.workspace_desc")}
          </p>
          <ChevronRight className="w-5 h-5 text-muted-foreground mt-3 group-hover:translate-x-1 transition-transform" />
        </div>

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
  );
}
