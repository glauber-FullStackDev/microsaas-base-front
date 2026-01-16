# Sistema de Renovação Automática de Tokens

Este projeto implementa um sistema robusto de renovação automática de tokens de acesso usando `refreshToken` com interceptors HTTP.

## 📋 Funcionalidades Implementadas

- ✅ Interceptor automático que adiciona `accessToken` em todas as requisições HTTP
- ✅ Renovação automática do token quando retorna 401/403
- ✅ Sistema de fila para requisições concorrentes durante o refresh
- ✅ Logout automático em caso de falha na renovação
- ✅ Estado de loading durante o processo de renovação
- ✅ Tratamento de erros robusto

## 🏗️ Arquitetura

### 1. Cliente HTTP (`lib/http-client.ts`)

**Funcionalidades:**

- Interceptor de request: adiciona automaticamente o `accessToken` no header `Authorization`
- Interceptor de response: detecta erros 401/403 e inicia processo de renovação
- Sistema de fila: evita múltiplas tentativas de renovação simultâneas
- Logout automático: remove tokens e redireciona para login em caso de falha

**Fluxo do Interceptor:**

```
Request → Adiciona Token → API
    ↓
Response ← 401/403? → Inicia Renovação
    ↓
Fila de Requisições ← Adiciona request pendente
    ↓
Renovação Bem-sucedida → Processa Fila → Retry Requests
    ↓
Renovação Falhou → Logout → Redirect Login
```

### 2. Contexto de Autenticação (`context/auth-context.tsx`)

**Novos recursos adicionados:**

- Estado `isRefreshing`: indica quando está renovando token
- Método `refreshToken()`: renova o token usando o refreshToken
- Integração com o cliente HTTP

### 3. Exemplo de Uso (`lib/api-example.ts`)

Demonstra como usar o cliente HTTP em serviços da API com React Query.

## 🔧 Configuração

### 1. Variáveis de Ambiente

Crie um arquivo `.env.local`:

```bash
# URL base da sua API
NEXT_PUBLIC_API_BASE_URL=http://localhost:3002/api

# Ou para produção
# NEXT_PUBLIC_API_BASE_URL=https://sua-api.com/api
```

### 2. Configuração da API Backend

Sua API precisa ter um endpoint de refresh:

```bash
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "seu_refresh_token_aqui"
}
```

**Resposta esperada:**

```json
{
  "accessToken": "novo_access_token",
  "refreshToken": "novo_refresh_token" // opcional
}
```

## 📖 Como Usar

### 1. Fazendo Requisições HTTP

```typescript
import httpClient from "@/lib/http-client";

// GET request
const response = await httpClient.get("/api/user/profile");

// POST request
const response = await httpClient.post("/api/projects", {
  name: "Novo Projeto",
  description: "Descrição do projeto",
});

// PUT, PATCH, DELETE
const response = await httpClient.put("/api/user/profile", userData);
const response = await httpClient.patch("/api/projects/123", updates);
const response = await httpClient.delete("/api/projects/123");
```

### 2. Com React Query

```typescript
import { useQuery, useMutation } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";

function MyComponent() {
  // Query
  const { data, isLoading, error } = useQuery({
    queryKey: ["user-profile"],
    queryFn: async () => {
      const response = await httpClient.get("/api/user/profile");
      return response.data;
    },
  });

  // Mutation
  const updateProfile = useMutation({
    mutationFn: async (userData) => {
      const response = await httpClient.put("/api/user/profile", userData);
      return response.data;
    },
    onSuccess: () => {
      // Sucesso
    },
  });

  return (
    <div>
      {isLoading && <p>Carregando...</p>}
      {error && <p>Erro: {error.message}</p>}
      {data && <p>Olá, {data.name}!</p>}
    </div>
  );
}
```

### 3. Verificando Estado de Renovação

```typescript
import { useAuth } from "@/context/auth-context";

function MyComponent() {
  const { isRefreshing, isAuthenticated } = useAuth();

  if (isRefreshing) {
    return <div>Renovando token...</div>;
  }

  return <div>{isAuthenticated ? "Logado" : "Não logado"}</div>;
}
```

## 🔒 Segurança

### Armazenamento de Tokens

- `accessToken`: localStorage (curta duração, ex: 15 minutos)
- `refreshToken`: localStorage (longa duração, ex: 7 dias)

### Recomendações de Segurança

1. **Tokens de curta duração**: accessToken deve ter TTL curto (15-30 min)
2. **Refresh token rotation**: API deve retornar novo refreshToken a cada renovação
3. **Logout em erro**: Sistema faz logout automático se renovação falha
4. **HTTPS**: Use sempre HTTPS em produção
5. **HttpOnly Cookies** (opcional): Para maior segurança, considere usar cookies HttpOnly

## 🚨 Tratamento de Erros

O sistema trata automaticamente:

1. **Token Expirado (401/403)**: Renova automaticamente
2. **RefreshToken Inválido**: Faz logout e redireciona para login
3. **Falha na Rede**: Retorna erro para o componente
4. **Requisições Concorrentes**: Usa fila para evitar múltiplas renovações

## 🧪 Testando

Para testar o sistema:

1. Faça login normalmente
2. Aguarde o token expirar ou force expiração no backend
3. Faça uma requisição - deve renovar automaticamente
4. Remova o refreshToken do localStorage - próxima requisição deve fazer logout

## 🔄 Fluxo Completo

```
1. Usuário faz login → Recebe accessToken + refreshToken
2. Sistema armazena tokens no localStorage
3. Requisições HTTP → Interceptor adiciona accessToken
4. Token expira → API retorna 401/403
5. Interceptor detecta → Inicia renovação com refreshToken
6. Renovação sucesso → Atualiza tokens + retry da requisição original
7. Renovação falha → Logout + redirect para login
```

## 🛠️ Personalização

### Alterar URL da API

Edite `lib/http-client.ts`:

```typescript
const httpClient = new HttpClient({
  baseURL: "https://sua-nova-api.com",
  timeout: 10000,
});
```

### Personalizar Logout

Edite o método `logout()` em `lib/http-client.ts` para customizar o comportamento.

### Adicionar Headers Customizados

```typescript
// No interceptor de request
this.axiosInstance.interceptors.request.use((config) => {
  config.headers["X-Custom-Header"] = "valor";
  return config;
});
```

## 📝 Logs e Debug

O sistema registra logs importantes:

- Tentativas de renovação de token
- Erros de renovação
- Processamento da fila de requisições

Para debug, verifique o console do navegador.
