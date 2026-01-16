/**
 * Configuração centralizada da aplicação
 */

// URL base da API
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3002/api";

// Outras configurações podem ser adicionadas aqui no futuro
export const config = {
  api: {
    baseUrl: API_BASE_URL,
  },
} as const;
