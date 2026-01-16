"use client";

import type React from "react";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Mail, Lock, User, ArrowRight, ArrowLeft } from "lucide-react";
import { useI18n } from "@/lib/i18n-context";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { useGoogleAuth } from "@/app/(auth)/login/hooks/use-google-auth";
import { useGithubAuth } from "@/app/(auth)/login/hooks/use-github-auth";
import { useFacebookAuth } from "@/app/(auth)/login/hooks/use-facebook-auth";
import { useLinkedinAuth } from "@/app/(auth)/login/hooks/use-linkedin-auth";
import { useEmailLogin } from "@/app/(auth)/login/hooks/use-email-login";
import { useEmailSignup } from "@/app/(auth)/login/hooks/use-email-signup";
import { useForgotPassword } from "@/app/(auth)/login/hooks/use-forgot-password";
import { useResetPassword } from "@/app/(auth)/login/hooks/use-reset-password";
import {
  useFormValidation,
  emailValidationRule,
  passwordValidationRule,
  nameValidationRule,
} from "@/app/(auth)/login/hooks/use-form-validation";

type AuthStep =
  | "login"
  | "signup"
  | "forgot-password"
  | "verify-code"
  | "reset-password"
  | "authenticated";

export function AuthFlow() {
  const { t } = useI18n();
  const router = useRouter();
  const { login } = useAuth();
  const googleAuthMutation = useGoogleAuth();
  const githubAuthMutation = useGithubAuth();
  const facebookAuthMutation = useFacebookAuth();
  const linkedinAuthMutation = useLinkedinAuth();
  const emailLoginMutation = useEmailLogin();
  const emailSignupMutation = useEmailSignup();
  const forgotPasswordMutation = useForgotPassword();
  const resetPasswordMutation = useResetPassword();

  // Validation for login form
  const loginValidation = useFormValidation({
    email: emailValidationRule,
    password: { required: true, minLength: 1 },
  });

  // Validation for signup form
  const signupValidation = useFormValidation({
    name: nameValidationRule,
    email: emailValidationRule,
    password: passwordValidationRule,
  });

  const [step, setStep] = useState<AuthStep>("login");
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [verificationCode, setVerificationCode] = useState([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSocialAuth = async (provider: string) => {
    if (provider === "google") {
      // Use the Google auth mutation
      googleAuthMutation.mutate();
    } else if (provider === "github") {
      // Use the GitHub auth mutation
      githubAuthMutation.mutate();
    } else if (provider === "facebook") {
      // Use the Facebook auth mutation
      facebookAuthMutation.mutate();
    } else if (provider === "linkedin") {
      // Use the LinkedIn auth mutation
      linkedinAuthMutation.mutate();
    } else {
      // Keep the old behavior for other providers
      setIsLoading(true);
      try {
        // Simulate social auth API call
        await new Promise((resolve) => setTimeout(resolve, 1500));

        // Use the login function from auth context
        const providerName =
          provider.charAt(0).toUpperCase() + provider.slice(1);
        login(`user@${provider}.com`, `${providerName} User`);

        // Small delay to ensure state update
        await new Promise((resolve) => setTimeout(resolve, 100));

        // Redirect to authenticated area
        router.push("/");
      } catch (error) {
        console.error("Social auth error:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    if (!loginValidation.validateForm({ email, password })) {
      return;
    }

    // Use the email login mutation
    emailLoginMutation.mutate({ email, password });
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    if (!signupValidation.validateForm({ name, email, password })) {
      return;
    }

    // Use the email signup mutation
    emailSignupMutation.mutate({ name, email, password });
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      return;
    }

    // Use the forgot password mutation
    forgotPasswordMutation.mutate(
      { email },
      {
        onSuccess: () => {
          setStep("verify-code");
        },
      }
    );
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = verificationCode.join("");
    if (code.length !== 6) return;

    // Use the code as the token for reset password
    setResetToken(code);
    setStep("reset-password");
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      alert(t("auth.passwords_no_match"));
      return;
    }

    if (!resetToken) {
      alert("Token de reset não encontrado");
      return;
    }

    // Use the reset password mutation
    resetPasswordMutation.mutate(
      {
        token: resetToken,
        newPassword,
        email,
      },
      {
        onSuccess: () => {
          setStep("login");
          setNewPassword("");
          setConfirmPassword("");
          setVerificationCode(["", "", "", "", "", ""]);
          setResetToken("");
        },
      }
    );
  };

  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) return;

    const newCode = [...verificationCode];
    newCode[index] = value;
    setVerificationCode(newCode);

    if (value && index < 5) {
      const nextInput = document.getElementById(`code-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleCodeKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !verificationCode[index] && index > 0) {
      const prevInput = document.getElementById(`code-${index - 1}`);
      prevInput?.focus();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary mb-4">
            <div className="w-6 h-6 border-2 border-primary-foreground rounded-md" />
          </div>
          <h1 className="text-2xl font-semibold text-foreground mb-2">
            {step === "login" && t("auth.welcome_back")}
            {step === "signup" && t("auth.create_account")}
            {step === "forgot-password" && t("auth.reset_password")}
            {step === "verify-code" && t("auth.check_email")}
            {step === "reset-password" && t("auth.create_new_password")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {step === "login" && t("auth.sign_in_subtitle")}
            {step === "signup" && t("auth.sign_up_subtitle")}
            {step === "forgot-password" && t("auth.reset_subtitle")}
            {step === "verify-code" && t("auth.verify_subtitle")}
            {step === "reset-password" && t("auth.new_password_subtitle")}
          </p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          {(step === "login" || step === "signup") && (
            <>
              <div className="flex justify-center gap-3 mb-6">
                <button
                  type="button"
                  onClick={() => handleSocialAuth("google")}
                  disabled={isLoading}
                  className="w-12 h-12 rounded-full bg-white hover:bg-gray-50 border border-gray-200 flex items-center justify-center transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  title="Continue with Google"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => handleSocialAuth("github")}
                  disabled={isLoading}
                  className="w-12 h-12 rounded-full bg-[#24292e] hover:bg-[#1b1f23] flex items-center justify-center transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  title="Continue with GitHub"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="white">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => handleSocialAuth("facebook")}
                  disabled={isLoading}
                  className="w-12 h-12 rounded-full bg-[#1877F2] hover:bg-[#166FE5] flex items-center justify-center transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  title="Continue with Facebook"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="white">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => handleSocialAuth("linkedin")}
                  disabled={isLoading}
                  className="w-12 h-12 rounded-full bg-[#0A66C2] hover:bg-[#095196] flex items-center justify-center transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  title="Continue with LinkedIn"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="white">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                </button>
              </div>

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    {t("auth.or_continue_with")}
                  </span>
                </div>
              </div>
            </>
          )}

          {step === "login" && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  {t("auth.email")}
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      loginValidation.clearError("email");
                    }}
                    className={`pl-10 ${
                      loginValidation.errors.email ? "border-red-500" : ""
                    }`}
                  />
                </div>
                {loginValidation.errors.email && (
                  <p className="text-xs text-red-500 mt-1">
                    {loginValidation.errors.email}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">
                  {t("auth.password")}
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      loginValidation.clearError("password");
                    }}
                    className={`pl-10 ${
                      loginValidation.errors.password ? "border-red-500" : ""
                    }`}
                  />
                </div>
                {loginValidation.errors.password && (
                  <p className="text-xs text-red-500 mt-1">
                    {loginValidation.errors.password}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setStep("forgot-password")}
                className="text-sm text-primary hover:underline"
              >
                {t("auth.forgot_password")}
              </button>

              <Button
                type="submit"
                className="w-full"
                disabled={emailLoginMutation.isPending}
              >
                {emailLoginMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t("auth.signing_in")}
                  </>
                ) : (
                  <>
                    {t("auth.sign_in")}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </form>
          )}

          {step === "signup" && (
            <form onSubmit={handleSignup} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">
                  {t("auth.full_name")}
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      signupValidation.clearError("name");
                    }}
                    className={`pl-10 ${
                      signupValidation.errors.name ? "border-red-500" : ""
                    }`}
                    required
                  />
                </div>
                {signupValidation.errors.name && (
                  <p className="text-xs text-red-500 mt-1">
                    {signupValidation.errors.name}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email-signup" className="text-sm font-medium">
                  {t("auth.email")}
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="email-signup"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      signupValidation.clearError("email");
                    }}
                    className={`pl-10 ${
                      signupValidation.errors.email ? "border-red-500" : ""
                    }`}
                    required
                  />
                </div>
                {signupValidation.errors.email && (
                  <p className="text-xs text-red-500 mt-1">
                    {signupValidation.errors.email}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="password-signup"
                  className="text-sm font-medium"
                >
                  {t("auth.password")}
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="password-signup"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      signupValidation.clearError("password");
                    }}
                    className={`pl-10 ${
                      signupValidation.errors.password ? "border-red-500" : ""
                    }`}
                    required
                  />
                </div>
                {signupValidation.errors.password ? (
                  <p className="text-xs text-red-500 mt-1">
                    {signupValidation.errors.password}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    {t("auth.password_requirements")}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={emailSignupMutation.isPending}
              >
                {emailSignupMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t("auth.creating_account")}
                  </>
                ) : (
                  <>
                    {t("auth.create_account_button")}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </form>
          )}

          {step === "forgot-password" && (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email-reset" className="text-sm font-medium">
                  {t("auth.email")}
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="email-reset"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {t("auth.reset_subtitle")}
                </p>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={forgotPasswordMutation.isPending}
              >
                {forgotPasswordMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t("auth.sending_code")}
                  </>
                ) : (
                  t("auth.send_code")
                )}
              </Button>

              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => setStep("login")}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t("auth.back_to_signin")}
              </Button>
            </form>
          )}

          {step === "verify-code" && (
            <form onSubmit={handleVerifyCode} className="space-y-6">
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  {t("auth.verification_code")}
                </Label>
                <div className="flex gap-2 justify-center">
                  {verificationCode.map((digit, index) => (
                    <Input
                      key={index}
                      id={`code-${index}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleCodeChange(index, e.target.value)}
                      onKeyDown={(e) => handleCodeKeyDown(index, e)}
                      className="w-12 h-12 text-center text-lg font-semibold"
                      required
                    />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  {t("auth.code_sent_to")}{" "}
                  <span className="font-medium">{email}</span>
                </p>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading || verificationCode.join("").length !== 6}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t("auth.verifying")}
                  </>
                ) : (
                  t("auth.verify_code")
                )}
              </Button>

              <div className="text-center">
                <button
                  type="button"
                  className="text-sm text-muted-foreground hover:text-primary"
                >
                  {t("auth.didnt_receive")}{" "}
                  <span className="font-medium">{t("auth.resend")}</span>
                </button>
              </div>

              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => {
                  setStep("forgot-password");
                  setVerificationCode(["", "", "", "", "", ""]);
                }}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t("auth.back")}
              </Button>
            </form>
          )}

          {step === "reset-password" && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="new-password" className="text-sm font-medium">
                  {t("auth.new_password")}
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="new-password"
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {t("auth.password_requirements")}
                </p>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="confirm-password"
                  className="text-sm font-medium"
                >
                  {t("auth.confirm_password")}
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="confirm-password"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={resetPasswordMutation.isPending}
              >
                {resetPasswordMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t("auth.resetting_password")}
                  </>
                ) : (
                  t("auth.reset_password_button")
                )}
              </Button>
            </form>
          )}

          <div className="mt-6 text-center text-sm text-muted-foreground">
            {step === "login" ? (
              <>
                {t("auth.no_account")}{" "}
                <button
                  onClick={() => setStep("signup")}
                  className="text-primary hover:underline font-medium"
                >
                  {t("auth.sign_up")}
                </button>
              </>
            ) : step === "signup" ? (
              <>
                {t("auth.have_account")}{" "}
                <button
                  onClick={() => setStep("login")}
                  className="text-primary hover:underline font-medium"
                >
                  {t("auth.sign_in")}
                </button>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
