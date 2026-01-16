"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  X,
  User,
  Palette,
  Globe,
  Shield,
  Smartphone,
  LogOut,
  Save,
  Loader2,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
  ChevronDown,
  Moon,
  Sun,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { AvatarUploadModal } from "@/components/avatar-upload-modal";
import { useI18n } from "@/lib/i18n-context";
import { useTheme } from "@/lib/theme-context";

interface SettingsPanelProps {
  onClose: () => void;
}

type SettingsTab = "profile" | "appearance" | "security";

export function SettingsPanel({ onClose }: SettingsPanelProps) {
  const { t, language, changeLanguage } = useI18n();
  const { theme, setTheme } = useTheme();
  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [isSaving, setIsSaving] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isClosing, setIsClosing] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    const loadData = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    return () => clearTimeout(loadData);
  }, [activeTab]);

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSaving(false);
  };

  const handleAvatarUpload = (url: string) => {
    setAvatarUrl(url);
    setShowAvatarModal(false);
  };

  const handlePasswordChange = async () => {
    setPasswordError("");
    setPasswordSuccess(false);

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("All fields are required");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError("New password must be different from current password");
      return;
    }

    setIsChangingPassword(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    setIsChangingPassword(false);
    setPasswordSuccess(true);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

    setTimeout(() => {
      setShowPasswordChange(false);
      setPasswordSuccess(false);
    }, 2000);
  };

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-background/80 backdrop-blur-sm z-50 ${
          isClosing ? "animate-fade-out" : "animate-fade-in"
        }`}
        onClick={handleClose}
      />

      {/* Panel */}
      <div
        className={`fixed right-0 top-0 h-full w-full md:w-[600px] bg-card border-l border-border z-50 overflow-y-auto ${
          isClosing ? "animate-slide-out-right" : "animate-slide-in-right"
        }`}
      >
        <div className="sticky top-0 bg-card/95 backdrop-blur-sm border-b border-border p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold">
              {t("settings.user_settings")}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {t("settings.user_settings_desc")}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={handleClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Tabs */}
        <div className="border-b border-border px-6">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab("profile")}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "profile"
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <User className="w-4 h-4 inline mr-2" />
              {t("settings.profile")}
            </button>
            <button
              onClick={() => setActiveTab("appearance")}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "appearance"
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Palette className="w-4 h-4 inline mr-2" />
              {t("settings.appearance")}
            </button>
            <button
              onClick={() => setActiveTab("security")}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "security"
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Shield className="w-4 h-4 inline mr-2" />
              {t("settings.security")}
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {isLoading ? (
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="h-6 w-32 bg-muted animate-pulse rounded" />
                <div className="h-4 w-48 bg-muted/70 animate-pulse rounded" />
              </div>
              <div className="space-y-3">
                <div className="h-20 bg-muted/50 animate-pulse rounded-lg" />
                <div className="h-20 bg-muted/50 animate-pulse rounded-lg" />
                <div className="h-20 bg-muted/50 animate-pulse rounded-lg" />
              </div>
            </div>
          ) : (
            <>
              {activeTab === "profile" && (
                <>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold mb-1">
                        {t("settings.profile_info")}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {t("settings.profile_info_desc")}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl || "/placeholder.svg"}
                          alt="Avatar"
                          className="w-20 h-20 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-semibold text-2xl">
                          JD
                        </div>
                      )}
                      <div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setShowAvatarModal(true)}
                        >
                          {t("settings.change_photo")}
                        </Button>
                        <p className="text-xs text-muted-foreground mt-1">
                          {t("settings.photo_requirements")}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="name">{t("settings.full_name")}</Label>
                      <Input id="name" defaultValue="John Doe" />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">{t("settings.email")}</Label>
                      <Input
                        id="email"
                        type="email"
                        defaultValue="john@example.com"
                      />
                      <p className="text-xs text-muted-foreground">
                        {t("settings.email_desc")}
                      </p>
                    </div>
                  </div>
                </>
              )}

              {activeTab === "appearance" && (
                <>
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-1">
                        {t("settings.appearance")}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {t("settings.appearance_desc")}
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          {theme === "dark" ? (
                            <Moon className="w-5 h-5 text-primary" />
                          ) : (
                            <Sun className="w-5 h-5 text-primary" />
                          )}
                          <div>
                            <div className="font-medium">
                              {t("settings.theme")}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {theme === "dark"
                                ? language === "en"
                                  ? "Currently set to Dark mode"
                                  : "Atualmente definido para modo Escuro"
                                : language === "en"
                                ? "Currently set to Light mode"
                                : "Atualmente definido para modo Claro"}
                            </div>
                          </div>
                        </div>
                        <Switch
                          checked={theme === "dark"}
                          onCheckedChange={(checked) =>
                            setTheme(checked ? "dark" : "light")
                          }
                        />
                      </div>

                      <div className="p-4 bg-muted/50 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Globe className="w-5 h-5 text-accent" />
                            <div>
                              <div className="font-medium">
                                {t("settings.language")}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {language === "en"
                                  ? "English (US)"
                                  : "Português (BR)"}
                              </div>
                            </div>
                          </div>
                          <div className="relative">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                setLanguageDropdownOpen(!languageDropdownOpen)
                              }
                              className="min-w-[120px] justify-between"
                            >
                              {language === "en" ? "English" : "Português"}
                              <ChevronDown className="w-4 h-4 ml-2" />
                            </Button>

                            {languageDropdownOpen && (
                              <>
                                <div
                                  className="fixed inset-0 z-10"
                                  onClick={() => setLanguageDropdownOpen(false)}
                                />
                                <div className="absolute right-0 top-full mt-2 w-48 bg-card border border-border rounded-lg shadow-lg z-20 overflow-hidden">
                                  <button
                                    onClick={() => {
                                      changeLanguage("en");
                                      setLanguageDropdownOpen(false);
                                    }}
                                    className={`w-full px-4 py-2.5 text-left hover:bg-muted transition-colors flex items-center justify-between ${
                                      language === "en" ? "bg-muted" : ""
                                    }`}
                                  >
                                    <span className="text-sm">
                                      English (US)
                                    </span>
                                    {language === "en" && (
                                      <Check className="w-4 h-4 text-primary" />
                                    )}
                                  </button>
                                  <button
                                    onClick={() => {
                                      changeLanguage("pt");
                                      setLanguageDropdownOpen(false);
                                    }}
                                    className={`w-full px-4 py-2.5 text-left hover:bg-muted transition-colors flex items-center justify-between ${
                                      language === "pt" ? "bg-muted" : ""
                                    }`}
                                  >
                                    <span className="text-sm">
                                      Português (BR)
                                    </span>
                                    {language === "pt" && (
                                      <Check className="w-4 h-4 text-primary" />
                                    )}
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === "security" && (
                <>
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-1">
                        {t("settings.security")}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {t("settings.security_desc")}
                      </p>
                    </div>

                    <div className="p-4 bg-muted/50 rounded-lg space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">
                            {t("settings.password")}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {t("settings.password_desc")}
                          </div>
                        </div>
                        {!showPasswordChange && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setShowPasswordChange(true)}
                          >
                            {t("settings.change")}
                          </Button>
                        )}
                      </div>

                      {showPasswordChange && (
                        <div className="pt-4 border-t border-border space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="current-password">
                              {t("settings.current_password")}
                            </Label>
                            <div className="relative">
                              <Input
                                id="current-password"
                                type={showCurrentPassword ? "text" : "password"}
                                value={currentPassword}
                                onChange={(e) =>
                                  setCurrentPassword(e.target.value)
                                }
                                placeholder={t(
                                  "settings.enter_current_password"
                                )}
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setShowCurrentPassword(!showCurrentPassword)
                                }
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                              >
                                {showCurrentPassword ? (
                                  <EyeOff className="w-4 h-4" />
                                ) : (
                                  <Eye className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="new-password">
                              {t("settings.new_password")}
                            </Label>
                            <div className="relative">
                              <Input
                                id="new-password"
                                type={showNewPassword ? "text" : "password"}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder={t("settings.enter_new_password")}
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setShowNewPassword(!showNewPassword)
                                }
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                              >
                                {showNewPassword ? (
                                  <EyeOff className="w-4 h-4" />
                                ) : (
                                  <Eye className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {t("settings.password_requirements")}
                            </p>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="confirm-password">
                              {t("settings.confirm_new_password")}
                            </Label>
                            <div className="relative">
                              <Input
                                id="confirm-password"
                                type={showConfirmPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) =>
                                  setConfirmPassword(e.target.value)
                                }
                                placeholder={t("settings.confirm_new_password")}
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setShowConfirmPassword(!showConfirmPassword)
                                }
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                              >
                                {showConfirmPassword ? (
                                  <EyeOff className="w-4 h-4" />
                                ) : (
                                  <Eye className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>

                          {passwordError && (
                            <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-lg">
                              <AlertCircle className="w-4 h-4 flex-shrink-0" />
                              <span>{passwordError}</span>
                            </div>
                          )}

                          {passwordSuccess && (
                            <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-3 rounded-lg">
                              <Check className="w-4 h-4 flex-shrink-0" />
                              <span>
                                {t("settings.password_changed_successfully")}
                              </span>
                            </div>
                          )}

                          <div className="flex gap-2 pt-2">
                            <Button
                              variant="outline"
                              onClick={() => {
                                setShowPasswordChange(false);
                                setCurrentPassword("");
                                setNewPassword("");
                                setConfirmPassword("");
                                setPasswordError("");
                                setPasswordSuccess(false);
                              }}
                              className="flex-1 bg-transparent"
                              disabled={isChangingPassword}
                            >
                              {t("settings.cancel")}
                            </Button>
                            <Button
                              onClick={handlePasswordChange}
                              disabled={isChangingPassword}
                              className="flex-1"
                            >
                              {isChangingPassword ? (
                                <>
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                  {t("settings.changing")}
                                </>
                              ) : (
                                t("settings.change_password")
                              )}
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {!isLoading && (
          <div className="sticky bottom-0 bg-card/95 backdrop-blur-sm border-t border-border p-6 flex gap-3">
            <Button
              variant="outline"
              onClick={handleClose}
              className="flex-1 bg-transparent"
            >
              {t("settings.cancel")}
            </Button>
            <Button onClick={handleSave} disabled={isSaving} className="flex-1">
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t("settings.saving")}
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {t("settings.save_changes")}
                </>
              )}
            </Button>
          </div>
        )}
      </div>

      {/* Avatar Upload Modal */}
      {showAvatarModal && (
        <AvatarUploadModal
          onClose={() => setShowAvatarModal(false)}
          onUpload={handleAvatarUpload}
        />
      )}
    </>
  );
}
