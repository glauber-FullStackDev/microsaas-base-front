import { useState, useEffect, useCallback, useRef } from "react";
import { useUpdateCurrentWorkspace } from "./user-settings/use-update-current-workspace";
import { useToast } from "./use-toast";

interface UseDebounceWorkspaceUpdateProps {
  initialName?: string;
  initialSlug?: string;
  debounceMs?: number;
}

interface ValidationError {
  field: "name" | "slug";
  message: string;
}

export const useDebounceWorkspaceUpdate = ({
  initialName = "",
  initialSlug = "",
  debounceMs = 1000, // 1 second debounce
}: UseDebounceWorkspaceUpdateProps) => {
  const [name, setName] = useState(initialName);
  const [slug, setSlug] = useState(initialSlug);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>(
    []
  );
  const [pendingUpdates, setPendingUpdates] = useState<{
    name?: boolean;
    slug?: boolean;
  }>({});

  const { mutate: updateWorkspace, isPending } = useUpdateCurrentWorkspace();
  const { toast } = useToast();

  const nameTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const slugTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const lastSentDataRef = useRef<{ name: string; slug: string }>({
    name: initialName,
    slug: initialSlug,
  });

  // Validation functions
  const validateName = useCallback((value: string): string | null => {
    if (!value.trim()) {
      return "Workspace name is required";
    }
    if (value.length < 2) {
      return "Workspace name must be at least 2 characters";
    }
    if (value.length > 50) {
      return "Workspace name must be less than 50 characters";
    }
    return null;
  }, []);

  const validateSlug = useCallback((value: string): string | null => {
    if (!value.trim()) {
      return "Workspace URL is required";
    }
    if (value.length < 2) {
      return "Workspace URL must be at least 2 characters";
    }
    if (value.length > 30) {
      return "Workspace URL must be less than 30 characters";
    }
    if (!/^[a-z0-9-]+$/.test(value)) {
      return "Workspace URL can only contain lowercase letters, numbers, and hyphens";
    }
    if (value.startsWith("-") || value.endsWith("-")) {
      return "Workspace URL cannot start or end with a hyphen";
    }
    return null;
  }, []);

  // Validate a specific field
  const validateField = useCallback(
    (field: "name" | "slug", value: string): boolean => {
      const errors = validationErrors.filter((error) => error.field !== field);

      const fieldValidator = field === "name" ? validateName : validateSlug;
      const fieldError = fieldValidator(value);

      if (fieldError) {
        errors.push({ field, message: fieldError });
      }

      setValidationErrors(errors);
      return !fieldError;
    },
    [validationErrors, validateName, validateSlug]
  );

  // Send update for a specific field
  const sendFieldUpdate = useCallback(
    (field: "name" | "slug", value: string) => {
      const isValid = validateField(field, value);

      if (isValid && value !== lastSentDataRef.current[field]) {
        updateWorkspace(
          { [field]: value },
          {
            onSuccess: () => {
              lastSentDataRef.current[field] = value;
              setPendingUpdates((prev) => ({ ...prev, [field]: false }));
              toast({
                title: "Workspace updated",
                description: `Your workspace ${field} has been saved.`,
              });
            },
            onError: (error: any) => {
              setPendingUpdates((prev) => ({ ...prev, [field]: false }));
              toast({
                variant: "destructive",
                title: "Failed to update workspace",
                description: error.message || "Please try again later.",
              });
            },
          }
        );
      } else {
        setPendingUpdates((prev) => ({ ...prev, [field]: false }));
      }
    },
    [validateField, updateWorkspace, toast]
  );

  // Update name handler
  const updateName = useCallback(
    (newName: string) => {
      setName(newName);
      setPendingUpdates((prev) => ({ ...prev, name: true }));

      // Clear existing timeout
      if (nameTimeoutRef.current) {
        clearTimeout(nameTimeoutRef.current);
      }

      // Set new timeout for name update
      nameTimeoutRef.current = setTimeout(() => {
        sendFieldUpdate("name", newName);
      }, debounceMs);
    },
    [sendFieldUpdate, debounceMs]
  );

  // Update slug handler
  const updateSlug = useCallback(
    (newSlug: string) => {
      setSlug(newSlug);
      setPendingUpdates((prev) => ({ ...prev, slug: true }));

      // Clear existing timeout
      if (slugTimeoutRef.current) {
        clearTimeout(slugTimeoutRef.current);
      }

      // Set new timeout for slug update
      slugTimeoutRef.current = setTimeout(() => {
        sendFieldUpdate("slug", newSlug);
      }, debounceMs);
    },
    [sendFieldUpdate, debounceMs]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (nameTimeoutRef.current) {
        clearTimeout(nameTimeoutRef.current);
      }
      if (slugTimeoutRef.current) {
        clearTimeout(slugTimeoutRef.current);
      }
    };
  }, []);

  // Update initial values when they change
  useEffect(() => {
    if (initialName !== lastSentDataRef.current.name) {
      setName(initialName);
      lastSentDataRef.current.name = initialName;
    }
  }, [initialName]);

  useEffect(() => {
    if (initialSlug !== lastSentDataRef.current.slug) {
      setSlug(initialSlug);
      lastSentDataRef.current.slug = initialSlug;
    }
  }, [initialSlug]);

  const getFieldError = useCallback(
    (field: "name" | "slug") => {
      return validationErrors.find((error) => error.field === field)?.message;
    },
    [validationErrors]
  );

  const isDirty = pendingUpdates.name || pendingUpdates.slug;

  return {
    name,
    slug,
    updateName,
    updateSlug,
    validationErrors,
    getFieldError,
    isDirty,
    isUpdating: isPending,
    isValid: validationErrors.length === 0,
  };
};
