// Types for User Settings API

export interface UserSettingsResponse {
  success: boolean;
  data: Record<string, any>;
}

export interface UserSettings {
  theme?: "light" | "dark" | "system";
  language?: string;
  fontSize?: string;
  [key: string]: any;
}

export interface UserSettingsCategory {
  category: string;
  settings: UserSettings;
}

export interface UpdateUserSettingsRequest {
  [key: string]: any;
}

export interface UserSettingsError {
  message: string;
  statusCode?: number;
  errors?: Array<{
    code: string;
    expected: string[];
    received: string;
    path: string[];
  }>;
}

// Types for User Profile API
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  provider: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string;
}

export interface UserProfileResponse {
  success: boolean;
  data: UserProfile;
}

export interface UserProfileError {
  message: string;
  statusCode?: number;
}

// Types for Current Workspace API
export interface WorkspaceInfo {
  id: string;
  name: string;
  slug: string;
  description?: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  memberCount?: number;
  plan?: string;
  isActive?: boolean;
}

export interface WorkspaceResponse {
  success: boolean;
  account: WorkspaceInfo;
}

export interface WorkspaceError {
  message: string;
  statusCode?: number;
}

// Types for Workspace Settings/Preferences
export interface WorkspacePreferences {
  emailNotifications?: boolean;
  theme?: "light" | "dark" | "system";
  language?: string;
  primaryColor?: string;
  compactMode?: boolean;
  [key: string]: any;
}

export interface WorkspaceSettingsResponse {
  success: boolean;
  data: WorkspacePreferences;
}

export interface UpdateWorkspaceSettingsRequest {
  [key: string]: any;
}

export interface WorkspaceSettingsError {
  message: string;
  statusCode?: number;
}

// Types for Billing Dashboard API
export interface BillingPlan {
  id: string;
  key: string;
  name: string;
  description: string;
  priceCents: number;
  priceFormatted: string;
  currency: string;
  interval: string;
  isActive: boolean;
}

export interface BillingQuota {
  key: string;
  displayName: string;
  category: string;
  used: number;
  limit: number;
  remaining: number;
  percentage: number;
  label: string;
  unit: string;
}

export interface BillingUsage {
  quotas: BillingQuota[];
}

export interface BillingDashboardData {
  currentPlan: BillingPlan;
  isActive: boolean;
  usage: BillingUsage;
}

export interface BillingDashboardResponse {
  success?: boolean;
  data?: BillingDashboardData;
  currentPlan: BillingPlan;
  isActive: boolean;
  usage: BillingUsage;
}

export interface BillingError {
  message: string;
  statusCode?: number;
  errors?: Array<{
    code: string;
    expected: string[];
    received: string;
    path: string[];
  }>;
}

// Types for Plan Features
export interface PlanFeature {
  key: string;
  name: string;
  description: string;
  maxValue?: number;
  unit: string;
  category: string;
}

// Types for Current Plan API
export interface CurrentPlan {
  id: string;
  key: string;
  name: string;
  description: string;
  priceCents: number;
  priceFormatted: string;
  currency: string;
  interval: string;
  isActive: boolean;
  features?: PlanFeature[];
}

export interface CurrentPlanResponse {
  plan: CurrentPlan;
  isActive: boolean;
}

export interface CurrentPlanError {
  message: string;
  statusCode?: number;
  errors?: Array<{
    code: string;
    expected: string[];
    received: string;
    path: string[];
  }>;
}

// Types for Available Plans API
export interface AvailablePlan {
  id: string;
  key: string;
  name: string;
  description: string;
  priceCents: number;
  priceFormatted: string;
  currency: string;
  interval: string;
  isActive: boolean;
  features?: PlanFeature[];
}

export interface AvailablePlansResponse {
  plans: AvailablePlan[];
}

export interface AvailablePlansError {
  message: string;
  statusCode?: number;
  errors?: Array<{
    code: string;
    expected: string[];
    received: string;
    path: string[];
  }>;
}
