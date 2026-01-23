import { useMutation } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";

// Types for Checkout Session API
export interface CheckoutSessionRequest {
  planId: string;
  method: "CARD_RECURRING" | "PIX_ONE_TIME";
}

export interface CheckoutSessionResponse {
  redirectUrl: string;
  sessionId?: string;
}

export interface CheckoutSessionError {
  message: string;
  statusCode?: number;
  errors?: Array<{
    code: string;
    expected: string[];
    received: string;
    path: string[];
  }>;
}

const createCheckoutSession = async (
  data: CheckoutSessionRequest
): Promise<CheckoutSessionResponse> => {
  const response = await httpClient.post("/payments/checkout-session", data);
  return response.data;
};

export const useCreateCheckoutSession = () => {
  return useMutation<
    CheckoutSessionResponse,
    CheckoutSessionError,
    CheckoutSessionRequest
  >({
    mutationFn: createCheckoutSession,
    onSuccess: (data) => {
      // Redirect to the payment URL
      window.open(data.redirectUrl, "_blank");
    },
    onError: (error) => {
      console.error("Failed to create checkout session:", error);
    },
  });
};
