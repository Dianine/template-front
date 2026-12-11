# Regras do Projeto (Workspace Rules) - Frontend

Este arquivo define diretrizes e regras específicas para o projeto `vacation-rentals-front`. O agente de IA deve seguir estas regras sem exceções ao realizar modificações no codebase.

## Diretrizes de Desenvolvimento Frontend

1. **Padrão de Código e TypeScript**:
   - Manter a consistência do código utilizando o TypeScript de forma estrita.
   - Seguir as boas práticas do Angular (versão atual do projeto).
   - Separar o template e os estilos do arquivo `.ts` do componente. Todos os novos componentes devem ser criados com arquivos separados para a lógica (`.ts`), template (`.html`) e estilização (`.css`).

2. **Estilização e Design**:
   - Priorizar o uso de CSS nativo/Tailwind conforme configurado no projeto.
   - Seguir o design system e paleta de cores existentes para manter a consistência visual.
   - Garantir que todos os novos componentes criados sejam totalmente responsivos (mobile-first ou adaptáveis para mobile, tablet e desktop).
   - Configurar os componentes de página do frontend para que ocupem todo o espaço disponível na tela (largura e altura completas).
   - Seguir as convenções e classes do template Sakai/PrimeNG demonstradas na pasta `uikit` (por exemplo, uso de contêineres `.card`, estrutura de grid responsiva, `<p-fluid>` para formulários, etc.).

3. **Internacionalização/Mensagens**:
   - Todas as mensagens expostas ao usuário final devem ser escritas em Português do Brasil (PT-BR).

4. **Modais/Diálogos**:
   - Ao utilizar modais (`<p-dialog>`), sempre configurar as propriedades `[style]="{ width: '75vw', height: '75vh' }"` e `[contentStyle]="{ 'overflow-y': 'auto' }"` para garantir uma boa área útil de trabalho, cobrindo 75% da tela.

5. **Controle de Acesso (Menus)**:
   - Todo menu lateral criado no frontend (ex: no arquivo `app.menu.ts`) deve ter sua exibição condicionada a uma Role específica do tipo `ROLE_*_MENU` (ex: `ROLE_USERS_MENU`). Utilize o `AuthService.hasRole('ROLE_NOME_MENU')` para ocultar os menus de usuários que não possuem permissão.
