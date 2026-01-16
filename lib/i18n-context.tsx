"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

type Locale = "en" | "pt"

interface I18nContextType {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: string) => string
  language: Locale
  changeLanguage: (locale: Locale) => void
}

const I18nContext = createContext<I18nContextType | undefined>(undefined)

const translations = {
  en: {
    "auth.welcome_back": "Welcome back",
    "auth.create_account": "Create your account",
    "auth.reset_password": "Reset your password",
    "auth.check_email": "Check your email",
    "auth.create_new_password": "Create new password",
    "auth.sign_in_subtitle": "Sign in to continue to your workspace",
    "auth.sign_up_subtitle": "Get started with your new workspace",
    "auth.reset_subtitle": "We'll send you a 6-digit code",
    "auth.verify_subtitle": "Enter the 6-digit code we sent to your email",
    "auth.new_password_subtitle": "Enter your new password",
    "auth.or_continue_with": "Or continue with",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.full_name": "Full Name",
    "auth.forgot_password": "Forgot your password?",
    "auth.sign_in": "Sign in",
    "auth.signing_in": "Signing in...",
    "auth.create_account_button": "Create account",
    "auth.creating_account": "Creating account...",
    "auth.send_code": "Send verification code",
    "auth.sending_code": "Sending code...",
    "auth.back_to_signin": "Back to sign in",
    "auth.verification_code": "Verification Code",
    "auth.code_sent_to": "Code sent to",
    "auth.verify_code": "Verify code",
    "auth.verifying": "Verifying...",
    "auth.didnt_receive": "Didn't receive the code?",
    "auth.resend": "Resend",
    "auth.back": "Back",
    "auth.new_password": "New Password",
    "auth.confirm_password": "Confirm Password",
    "auth.password_requirements": "At least 8 characters with letters and numbers",
    "auth.reset_password_button": "Reset password",
    "auth.resetting_password": "Resetting password...",
    "auth.passwords_no_match": "Passwords don't match",
    "auth.no_account": "Don't have an account?",
    "auth.sign_up": "Sign up",
    "auth.have_account": "Already have an account?",
    "main.welcome_back": "Welcome back",
    "main.workspace_ready": "Your workspace is ready for action",
    "main.user_profile": "User Profile",
    "main.user_profile_desc": "Manage your personal information and preferences",
    "main.workspace": "Workspace",
    "main.workspace_desc": "Configure your team, plan, and integrations",
    "main.upgrade_plan": "Upgrade Plan",
    "main.upgrade_desc": "Unlock premium features and increased limits",
    "main.upgrade": "Upgrade",
    "main.api_calls": "API Calls",
    "main.team_members": "Team Members",
    "main.storage": "Storage",
    "main.of_limit": "of",
    "main.limit": "limit",
    "main.seats_available": "seats available",
    "main.used": "used",
    "main.search": "Search...",
    "main.notifications": "Notifications",
    "main.unread": "unread",
    "main.mark_all_read": "Mark all read",
    "main.no_notifications": "No notifications yet",
    "main.mark_as_read": "Mark as read",
    "main.delete": "Delete",
    "main.view_all": "View all notifications",
    "settings.user_settings": "User Settings",
    "settings.user_settings_desc": "Manage your personal preferences and security",
    "settings.profile": "Profile",
    "settings.appearance": "Appearance",
    "settings.security": "Security",
    "settings.profile_info": "Profile Information",
    "settings.profile_info_desc": "Update your personal details and how others see you",
    "settings.change_photo": "Change Photo",
    "settings.photo_requirements": "JPG, PNG or GIF, max 2MB",
    "settings.full_name": "Full Name",
    "settings.email": "Email",
    "settings.email_desc": "Used for notifications and account recovery",
    "settings.bio": "Bio",
    "settings.bio_placeholder": "Tell us about yourself...",
    "settings.appearance_desc": "Customize how the interface looks and feels",
    "settings.theme": "Theme",
    "settings.theme_desc": "Currently set to Light mode",
    "settings.language": "Language",
    "settings.reduced_motion": "Reduced motion",
    "settings.reduced_motion_desc": "Minimize animations and transitions",
    "settings.compact_mode": "Compact mode",
    "settings.compact_mode_desc": "Display more content in less space",
    "settings.security_desc": "Manage your password and active sessions",
    "settings.password": "Password",
    "settings.password_desc": "Last changed 3 months ago",
    "settings.current_password": "Current Password",
    "settings.enter_current_password": "Enter your current password",
    "settings.new_password": "New Password",
    "settings.enter_new_password": "Enter your new password",
    "settings.confirm_new_password": "Confirm New Password",
    "settings.password_requirements": "Must be at least 8 characters",
    "settings.password_changed_successfully": "Password changed successfully",
    "settings.cancel": "Cancel",
    "settings.change_password": "Change Password",
    "settings.changing": "Changing...",
    "settings.change": "Change",
    "settings.active_sessions": "Active Sessions",
    "settings.current_device": "Current Device",
    "settings.active_now": "Active now",
    "settings.chrome_macos": "Chrome on macOS • San Francisco, CA",
    "settings.safari_ios": "Safari on iOS • Last active 2 hours ago",
    "settings.revoke": "Revoke",
    "settings.sign_out_all": "Sign out of all devices",
    "settings.save_changes": "Save Changes",
    "settings.saving": "Saving...",
    "common.cancel": "Cancel",
    "common.save": "Save",
    "common.close": "Close",
    "common.loading": "Loading...",
    "common.error": "Error",
    "common.success": "Success",
  },
  pt: {
    "auth.welcome_back": "Bem-vindo de volta",
    "auth.create_account": "Crie sua conta",
    "auth.reset_password": "Redefinir sua senha",
    "auth.check_email": "Verifique seu e-mail",
    "auth.create_new_password": "Criar nova senha",
    "auth.sign_in_subtitle": "Entre para continuar no seu workspace",
    "auth.sign_up_subtitle": "Comece com seu novo workspace",
    "auth.reset_subtitle": "Enviaremos um código de 6 dígitos",
    "auth.verify_subtitle": "Digite o código de 6 dígitos que enviamos para seu e-mail",
    "auth.new_password_subtitle": "Digite sua nova senha",
    "auth.or_continue_with": "Ou continue com",
    "auth.email": "E-mail",
    "auth.password": "Senha",
    "auth.full_name": "Nome Completo",
    "auth.forgot_password": "Esqueceu sua senha?",
    "auth.sign_in": "Entrar",
    "auth.signing_in": "Entrando...",
    "auth.create_account_button": "Criar conta",
    "auth.creating_account": "Criando conta...",
    "auth.send_code": "Enviar código de verificação",
    "auth.sending_code": "Enviando código...",
    "auth.back_to_signin": "Voltar para login",
    "auth.verification_code": "Código de Verificação",
    "auth.code_sent_to": "Código enviado para",
    "auth.verify_code": "Verificar código",
    "auth.verifying": "Verificando...",
    "auth.didnt_receive": "Não recebeu o código?",
    "auth.resend": "Reenviar",
    "auth.back": "Voltar",
    "auth.new_password": "Nova Senha",
    "auth.confirm_password": "Confirmar Senha",
    "auth.password_requirements": "Pelo menos 8 caracteres com letras e números",
    "auth.reset_password_button": "Redefinir senha",
    "auth.resetting_password": "Redefinindo senha...",
    "auth.passwords_no_match": "As senhas não correspondem",
    "auth.no_account": "Não tem uma conta?",
    "auth.sign_up": "Cadastrar",
    "auth.have_account": "Já tem uma conta?",
    "main.welcome_back": "Bem-vindo de volta",
    "main.workspace_ready": "Seu workspace está pronto para ação",
    "main.user_profile": "Perfil do Usuário",
    "main.user_profile_desc": "Gerencie suas informações pessoais e preferências",
    "main.workspace": "Workspace",
    "main.workspace_desc": "Configure sua equipe, plano e integrações",
    "main.upgrade_plan": "Atualizar Plano",
    "main.upgrade_desc": "Desbloqueie recursos premium e limites aumentados",
    "main.upgrade": "Atualizar",
    "main.api_calls": "Chamadas de API",
    "main.team_members": "Membros da Equipe",
    "main.storage": "Armazenamento",
    "main.of_limit": "de",
    "main.limit": "limite",
    "main.seats_available": "vagas disponíveis",
    "main.used": "usado",
    "main.search": "Pesquisar...",
    "main.notifications": "Notificações",
    "main.unread": "não lidas",
    "main.mark_all_read": "Marcar todas como lida",
    "main.no_notifications": "Nenhuma notificação ainda",
    "main.mark_as_read": "Marcar como lida",
    "main.delete": "Excluir",
    "main.view_all": "Ver todas notificações",
    "settings.user_settings": "Configurações do Usuário",
    "settings.user_settings_desc": "Gerencie suas preferências pessoais e segurança",
    "settings.profile": "Perfil",
    "settings.appearance": "Aparência",
    "settings.security": "Segurança",
    "settings.profile_info": "Informações do Perfil",
    "settings.profile_info_desc": "Atualize seus detalhes pessoais e como os outros te veem",
    "settings.change_photo": "Alterar Foto",
    "settings.photo_requirements": "JPG, PNG ou GIF, máx 2MB",
    "settings.full_name": "Nome Completo",
    "settings.email": "E-mail",
    "settings.email_desc": "Usado para notificações e recuperação de conta",
    "settings.bio": "Bio",
    "settings.bio_placeholder": "Conte-nos sobre você...",
    "settings.appearance_desc": "Personalize a aparência da interface",
    "settings.theme": "Tema",
    "settings.theme_desc": "Atualmente definido para modo Claro",
    "settings.language": "Idioma",
    "settings.reduced_motion": "Movimento reduzido",
    "settings.reduced_motion_desc": "Minimize animações e transições",
    "settings.compact_mode": "Modo compacto",
    "settings.compact_mode_desc": "Exiba mais conteúdo em menos espaço",
    "settings.security_desc": "Gerencie sua senha e sessões ativas",
    "settings.password": "Senha",
    "settings.password_desc": "Alterada há 3 meses",
    "settings.current_password": "Senha Atual",
    "settings.enter_current_password": "Digite sua senha atual",
    "settings.new_password": "Nova Senha",
    "settings.enter_new_password": "Digite sua nova senha",
    "settings.confirm_new_password": "Confirmar Nova Senha",
    "settings.password_requirements": "Deve ter pelo menos 8 caracteres",
    "settings.password_changed_successfully": "Senha alterada com sucesso",
    "settings.cancel": "Cancelar",
    "settings.change_password": "Alterar Senha",
    "settings.changing": "Alterando...",
    "settings.change": "Alterar",
    "settings.active_sessions": "Sessões Ativas",
    "settings.current_device": "Dispositivo Atual",
    "settings.active_now": "Ativo agora",
    "settings.chrome_macos": "Chrome no macOS • São Francisco, CA",
    "settings.safari_ios": "Safari no iOS • Ativo há 2 horas",
    "settings.revoke": "Revogar",
    "settings.sign_out_all": "Sair de todos os dispositivos",
    "settings.save_changes": "Salvar Alterações",
    "settings.saving": "Salvando...",
    "common.cancel": "Cancelar",
    "common.save": "Salvar",
    "common.close": "Fechar",
    "common.loading": "Carregando...",
    "common.error": "Erro",
    "common.success": "Sucesso",
  },
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en")

  // Load saved locale from localStorage on mount
  useEffect(() => {
    const savedLocale = localStorage.getItem("locale") as Locale
    if (savedLocale && (savedLocale === "en" || savedLocale === "pt")) {
      setLocaleState(savedLocale)
    }
  }, [])

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale)
    localStorage.setItem("locale", newLocale)
  }

  const t = (key: string): string => {
    return translations[locale][key] || key
  }

  return (
    <I18nContext.Provider
      value={{
        locale,
        setLocale,
        t,
        language: locale,
        changeLanguage: setLocale,
      }}
    >
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error("useI18n must be used within I18nProvider")
  }
  return context
}
