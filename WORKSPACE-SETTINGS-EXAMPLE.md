# Exemplo de Uso dos Hooks de Workspace Settings Corrigidos

## Como Usar no Workspace Panel

```tsx
import {
  useGetWorkspaceSettings,
  useUpdateWorkspaceSetting,
  useWorkspaceSettingField,
} from "@/hooks/user-settings";

export function WorkspacePanel({ activeTab }: { activeTab: string }) {
  // Buscar configurações por categoria baseada na tab ativa
  const {
    data: workspaceSettings,
    isLoading,
    error,
  } = useGetWorkspaceSettings(activeTab); // activeTab = "appearance", "general", "security", etc.

  // Hook para atualizar configurações
  const { updateSetting, isPending } = useUpdateWorkspaceSetting();

  // Hook para buscar campo específico
  const { data: theme } = useWorkspaceSettingField(
    "appearance",
    "theme",
    "light"
  );

  const handleThemeChange = (newTheme: string) => {
    updateSetting("appearance", "theme", newTheme);
  };

  const handleLanguageChange = (newLanguage: string) => {
    updateSetting("appearance", "language", newLanguage);
  };

  return (
    <div>
      {/* Configurações baseadas na tab ativa */}
      {activeTab === "appearance" && (
        <div>
          <h3>Configurações de Aparência</h3>

          {/* Seletor de tema */}
          <select
            value={workspaceSettings?.data?.theme || "light"}
            onChange={(e) => handleThemeChange(e.target.value)}
            disabled={isPending}
          >
            <option value="light">Claro</option>
            <option value="dark">Escuro</option>
            <option value="system">Sistema</option>
          </select>

          {/* Seletor de idioma */}
          <select
            value={workspaceSettings?.data?.language || "pt-BR"}
            onChange={(e) => handleLanguageChange(e.target.value)}
            disabled={isPending}
          >
            <option value="pt-BR">Português</option>
            <option value="en">English</option>
          </select>
        </div>
      )}

      {activeTab === "general" && (
        <div>
          <h3>Configurações Gerais</h3>
          {/* Outras configurações gerais */}
        </div>
      )}

      {activeTab === "security" && (
        <div>
          <h3>Configurações de Segurança</h3>
          {/* Configurações de segurança */}
        </div>
      )}
    </div>
  );
}
```

## Endpoints Corretos Utilizados

### Buscar Configurações

- **GET** `/workspace-settings/{category}`
- Categorias disponíveis: `appearance`, `general`, `security`, `notifications`, `billing`

### Atualizar Configurações

- **PUT** `/workspace-settings/{category}`
- Body: `{ "theme": "dark", "language": "pt-BR" }`

## Estrutura de Resposta da API

```json
{
  "success": true,
  "data": {
    "theme": "dark",
    "primaryColor": "#007bff",
    "language": "pt-BR",
    "compactMode": false
  }
}
```

## Hooks Disponíveis

1. **`useGetWorkspaceSettings(category)`**

   - Busca todas as configurações de uma categoria
   - Retorna: `{ data, isLoading, error }`

2. **`useWorkspaceSettingField(category, field, defaultValue)`**

   - Busca um campo específico de uma categoria
   - Retorna: `{ data: fieldValue, settings: allSettings }`

3. **`useUpdateWorkspaceSetting()`**

   - Para atualizar configurações individuais
   - Métodos: `updateSetting(category, key, value)`

4. **`useUpdateWorkspaceSettings()`**
   - Para atualizar múltiplas configurações de uma vez
   - Método: `mutate({ category, settings })`

## Principais Correções Implementadas

1. ✅ **Endpoint correto**: `/workspace-settings/{category}` em vez de `/user-settings/{category}`
2. ✅ **Tipos adequados**: `UpdateWorkspaceSettingsRequest` e `WorkspacePreferences`
3. ✅ **Cache específico**: Query keys separadas para workspace settings
4. ✅ **Invalidação correta**: Invalidação de cache específica para workspace
5. ✅ **Hooks exportados**: Todos os hooks disponíveis no index.ts
