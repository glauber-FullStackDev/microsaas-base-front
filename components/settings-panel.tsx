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
import {
  useGetUserProfile,
  useGetUserSettings,
  useUpdateUserSetting,
  useUpdateUserProfile,
  useChangePassword,
  type UserProfile,
} from "@/hooks/user-settings";

interface SettingsPanelProps {
  onClose: () => void;
}

type SettingsTab = "profile" | "appearance" | "security";

export function SettingsPanel({ onClose }: SettingsPanelProps) {
  const { t, language, changeLanguage } = useI18n();
  const { theme, setTheme } = useTheme();

  // Hooks for data fetching
  const {
    data: userProfile,
    isLoading: isProfileLoading,
    error: profileError,
  } = useGetUserProfile(true);

  const {
    data: appearanceSettings,
    isLoading: isAppearanceLoading,
    error: appearanceError,
  } = useGetUserSettings("appearance");

  const { updateSetting, isPending: isUpdatingSettings } =
    useUpdateUserSetting();

  const {
    mutate: updateProfile,
    isPending: isUpdatingProfile,
    error: updateProfileError,
  } = useUpdateUserProfile();

  const {
    mutate: changePassword,
    isPending: isChangingPasswordMutation,
    error: changePasswordError,
  } = useChangePassword();

  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [isSaving, setIsSaving] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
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
  // Use mutation hook state directly instead of local state
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState("");

  // Form state for profile
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
  });

  // Update form when profile data loads
  useEffect(() => {
    if (userProfile?.data) {
      setProfileForm({
        name: userProfile.data.name || "",
        email: userProfile.data.email || "",
      });
      setAvatarUrl(userProfile.data.avatarUrl || null);
    }
  }, [userProfile]);

  // Determine loading state based on active tab
  const isLoading =
    activeTab === "profile"
      ? isProfileLoading
      : activeTab === "appearance"
      ? isAppearanceLoading
      : false;

  const handleSave = async () => {
    setIsSaving(true);
    setSaveError("");
    setSaveSuccess(false);

    try {
      if (activeTab === "profile") {
        // Save profile data (only name and avatarUrl as per API documentation)
        const updatedData: any = {};

        // Check if name has changed
        if (profileForm.name !== userProfile?.data?.name) {
          updatedData.name = profileForm.name;
        }

        // Check if avatar has changed
        if (avatarUrl !== userProfile?.data?.avatarUrl) {
          updatedData.avatarUrl = avatarUrl;
        }

        // Only update if there are changes
        if (Object.keys(updatedData).length > 0) {
          updateProfile(updatedData, {
            onSuccess: () => {
              setSaveSuccess(true);
              setTimeout(() => setSaveSuccess(false), 3000);
            },
            onError: (error: any) => {
              setSaveError(
                error?.message || "Failed to update profile. Please try again."
              );
              setTimeout(() => setSaveError(""), 5000);
            },
          });
        } else {
          // No changes to save
          setSaveSuccess(true);
          setTimeout(() => setSaveSuccess(false), 2000);
        }
      } else if (activeTab === "appearance") {
        // For appearance, settings are saved in real-time
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2000);
      } else if (activeTab === "security") {
        // For security, no manual save is needed
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2000);
      }

      // Show success feedback delay
      await new Promise((resolve) => setTimeout(resolve, 800));
    } catch (error: any) {
      setSaveError(
        error?.message || "An unexpected error occurred. Please try again."
      );
      setTimeout(() => setSaveError(""), 5000);
    } finally {
      setIsSaving(false);
    }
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

    // Use the real API hook
    changePassword(
      {
        currentPassword,
        newPassword,
        confirmPassword,
      },
      {
        onSuccess: (data) => {
          setPasswordSuccess(true);
          setCurrentPassword("");
          setNewPassword("");
          setConfirmPassword("");

          setTimeout(() => {
            setShowPasswordChange(false);
            setPasswordSuccess(false);
          }, 2000);
        },
        onError: (error) => {
          setPasswordError(
            error?.message || "Failed to change password. Please try again."
          );
        },
      }
    );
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
          {/* Save Feedback Messages */}
          {saveSuccess && (
            <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
              <Check className="w-4 h-4 flex-shrink-0" />
              <span>Settings saved successfully!</span>
            </div>
          )}

          {saveError && (
            <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-lg">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{saveError}</span>
            </div>
          )}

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
                  {profileError && (
                    <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-lg mb-4">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>
                        Failed to load profile data. Please try again.
                      </span>
                    </div>
                  )}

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
                          src={avatarUrl}
                          alt="Avatar"
                          className="w-20 h-20 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-semibold text-2xl">
                          {userProfile?.data?.name
                            ? userProfile.data.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .toUpperCase()
                            : "U"}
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
                      <Input
                        id="name"
                        value={profileForm.name}
                        onChange={(e) =>
                          setProfileForm((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        placeholder="Enter your full name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">{t("settings.email")}</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profileForm.email}
                        disabled
                        className="bg-muted/50 cursor-not-allowed"
                        placeholder="Enter your email"
                      />
                      <p className="text-xs text-muted-foreground">
                        Email cannot be changed through this interface. Contact
                        support if you need to update your email.
                      </p>
                    </div>

                    {userProfile?.data && (
                      <div className="pt-4 border-t border-border">
                        <h4 className="text-sm font-medium text-muted-foreground mb-2">
                          Account Information
                        </h4>
                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-muted-foreground">
                              Provider:
                            </span>
                            <p className="font-medium">
                              {userProfile.data.provider || "N/A"}
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">
                              Member since:
                            </span>
                            <p className="font-medium">
                              {userProfile.data.createdAt
                                ? new Date(
                                    userProfile.data.createdAt
                                  ).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  })
                                : "N/A"}
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">
                              Last login:
                            </span>
                            <p className="font-medium">
                              {userProfile.data.lastLoginAt
                                ? new Date(
                                    userProfile.data.lastLoginAt
                                  ).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                  })
                                : "N/A"}
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">
                              User ID:
                            </span>
                            <p className="font-medium text-xs break-all">
                              {userProfile.data.id || "N/A"}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {activeTab === "appearance" && (
                <>
                  {appearanceError && (
                    <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-lg mb-4">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>
                        Failed to load appearance settings. Please try again.
                      </span>
                    </div>
                  )}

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
                          {(appearanceSettings?.data?.theme || theme) ===
                          "dark" ? (
                            <Moon className="w-5 h-5 text-primary" />
                          ) : (
                            <Sun className="w-5 h-5 text-primary" />
                          )}
                          <div>
                            <div className="font-medium">
                              {t("settings.theme")}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {(appearanceSettings?.data?.theme || theme) ===
                              "dark"
                                ? language === "en"
                                  ? "Currently set to Dark mode"
                                  : "Atualmente definido para modo Escuro"
                                : language === "en"
                                ? "Currently set to Light mode"
                                : "Atualmente definido para modo Claro"}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {isUpdatingSettings && (
                            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                          )}
                          <Switch
                            checked={
                              (appearanceSettings?.data?.theme || theme) ===
                              "dark"
                            }
                            onCheckedChange={async (checked) => {
                              const newTheme = checked ? "dark" : "light";
                              // Update local theme immediately for better UX
                              setTheme(newTheme);
                              // Update in API
                              updateSetting("appearance", "theme", newTheme);
                            }}
                            disabled={isUpdatingSettings}
                          />
                        </div>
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
                                {(appearanceSettings?.data?.language ||
                                  language) === "en"
                                  ? "English (US)"
                                  : "Português (BR)"}
                              </div>
                            </div>
                          </div>
                          <div className="relative">
                            {isUpdatingSettings && (
                              <Loader2 className="absolute -left-8 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-muted-foreground" />
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                setLanguageDropdownOpen(!languageDropdownOpen)
                              }
                              className="min-w-[120px] justify-between"
                              disabled={isUpdatingSettings}
                            >
                              {(appearanceSettings?.data?.language ||
                                language) === "en"
                                ? "English"
                                : "Português"}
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
                                    onClick={async () => {
                                      changeLanguage("en");
                                      updateSetting(
                                        "appearance",
                                        "language",
                                        "en"
                                      );
                                      setLanguageDropdownOpen(false);
                                    }}
                                    className={`w-full px-4 py-2.5 text-left hover:bg-muted transition-colors flex items-center justify-between ${
                                      (appearanceSettings?.data?.language ||
                                        language) === "en"
                                        ? "bg-muted"
                                        : ""
                                    }`}
                                    disabled={isUpdatingSettings}
                                  >
                                    <span className="text-sm">
                                      English (US)
                                    </span>
                                    {(appearanceSettings?.data?.language ||
                                      language) === "en" && (
                                      <Check className="w-4 h-4 text-primary" />
                                    )}
                                  </button>
                                  <button
                                    onClick={async () => {
                                      changeLanguage("pt");
                                      updateSetting(
                                        "appearance",
                                        "language",
                                        "pt"
                                      );
                                      setLanguageDropdownOpen(false);
                                    }}
                                    className={`w-full px-4 py-2.5 text-left hover:bg-muted transition-colors flex items-center justify-between ${
                                      (appearanceSettings?.data?.language ||
                                        language) === "pt"
                                        ? "bg-muted"
                                        : ""
                                    }`}
                                    disabled={isUpdatingSettings}
                                  >
                                    <span className="text-sm">
                                      Português (BR)
                                    </span>
                                    {(appearanceSettings?.data?.language ||
                                      language) === "pt" && (
                                      <Check className="w-4 h-4 text-primary" />
                                    )}
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Font Size Setting */}
                      {appearanceSettings?.data?.fontSize && (
                        <div className="p-4 bg-muted/50 rounded-lg">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-5 h-5 flex items-center justify-center">
                                <span className="text-sm font-bold text-primary">
                                  A
                                </span>
                              </div>
                              <div>
                                <div className="font-medium">Font Size</div>
                                <div className="text-sm text-muted-foreground">
                                  Current size:{" "}
                                  {appearanceSettings.data.fontSize}px
                                </div>
                              </div>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {appearanceSettings.data.fontSize}px
                            </div>
                          </div>
                        </div>
                      )}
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
                              disabled={isChangingPasswordMutation}
                            >
                              {t("settings.cancel")}
                            </Button>
                            <Button
                              onClick={handlePasswordChange}
                              disabled={isChangingPasswordMutation}
                              className="flex-1"
                            >
                              {isChangingPasswordMutation ? (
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
