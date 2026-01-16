import { useState, useCallback } from "react";

export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  customValidator?: (value: string) => string | null;
}

export interface ValidationRules {
  [key: string]: ValidationRule;
}

export interface ValidationErrors {
  [key: string]: string;
}

export interface FormState {
  [key: string]: string;
}

interface UseFormValidationReturn {
  errors: ValidationErrors;
  validateField: (field: string, value: string) => string | null;
  validateForm: (values: FormState) => boolean;
  clearError: (field: string) => void;
  clearAllErrors: () => void;
}

export const useFormValidation = (
  rules: ValidationRules
): UseFormValidationReturn => {
  const [errors, setErrors] = useState<ValidationErrors>({});

  const validateField = useCallback(
    (field: string, value: string): string | null => {
      const rule = rules[field];
      if (!rule) return null;

      // Required validation
      if (rule.required && (!value || value.trim().length === 0)) {
        return "Este campo é obrigatório";
      }

      // Skip other validations if field is empty and not required
      if (!value || value.trim().length === 0) {
        return null;
      }

      // Minimum length validation
      if (rule.minLength && value.length < rule.minLength) {
        return `Deve ter pelo menos ${rule.minLength} caracteres`;
      }

      // Maximum length validation
      if (rule.maxLength && value.length > rule.maxLength) {
        return `Deve ter no máximo ${rule.maxLength} caracteres`;
      }

      // Pattern validation
      if (rule.pattern && !rule.pattern.test(value)) {
        if (field === "email") {
          return "Por favor, insira um email válido";
        }
        return "Formato inválido";
      }

      // Custom validation
      if (rule.customValidator) {
        return rule.customValidator(value);
      }

      return null;
    },
    [rules]
  );

  const validateForm = useCallback(
    (values: FormState): boolean => {
      const newErrors: ValidationErrors = {};
      let isValid = true;

      Object.keys(rules).forEach((field) => {
        const error = validateField(field, values[field] || "");
        if (error) {
          newErrors[field] = error;
          isValid = false;
        }
      });

      setErrors(newErrors);
      return isValid;
    },
    [rules, validateField]
  );

  const clearError = useCallback((field: string) => {
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[field];
      return newErrors;
    });
  }, []);

  const clearAllErrors = useCallback(() => {
    setErrors({});
  }, []);

  return {
    errors,
    validateField,
    validateForm,
    clearError,
    clearAllErrors,
  };
};

// Validation rules commonly used
export const emailValidationRule: ValidationRule = {
  required: true,
  pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
};

export const passwordValidationRule: ValidationRule = {
  required: true,
  minLength: 8,
  customValidator: (value: string) => {
    const hasUpperCase = /[A-Z]/.test(value);
    const hasLowerCase = /[a-z]/.test(value);
    const hasNumbers = /\d/.test(value);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);

    if (!hasUpperCase) {
      return "A senha deve conter pelo menos uma letra maiúscula";
    }
    if (!hasLowerCase) {
      return "A senha deve conter pelo menos uma letra minúscula";
    }
    if (!hasNumbers) {
      return "A senha deve conter pelo menos um número";
    }
    if (!hasSpecialChar) {
      return "A senha deve conter pelo menos um caractere especial";
    }
    return null;
  },
};

export const nameValidationRule: ValidationRule = {
  required: true,
  minLength: 2,
  maxLength: 50,
  pattern: /^[a-zA-ZÀ-ÿ\s]+$/,
};
