# `agentes.md` — Guia de Arquitetura, Regras de Negócio e Acessibilidade Sênior (AmparoApp)

> Documento orientador para desenvolvedores e agentes de IA que atuam no repositório **AmparoApp**.  
> Toda alteração de código, layout ou fluxo deve respeitar integralmente os princípios abaixo.

---

## 1. Visão do Produto e Propósito
O **AmparoApp** é um aplicativo web (MVP) focado em **cuidado colaborativo, adesão medicamentosa e autonomia da pessoa idosa**, conectando a pessoa assistida à sua rede familiar e de cuidadores.

- **Princípio central:** *Apoio sem tirar a autonomia.*
- **Público prioritário:** Pessoas idosas (60+), familiares tutores e cuidadores profissionais/informais.
- **Stack atual do MVP:** HTML5 semântico, CSS3 (Design Tokens + Mobile-First `max-width: 480px`), JavaScript Vanilla modular (ES Modules, sem build obrigatório) e persistência local em `localStorage` com dados fictícios de demonstração.

---

## 2. Arquitetura de Pastas (Monorepo Frontend + Backend)

```text
AMPAROAPP/
├── README.md
├── .gitignore
├── agentes.md                      # Regras de arquitetura, UX sênior e convenções
├── docs/
│   └── IDENTIDADE_VISUAL.md        # Especificação de marca, cores e requisitos
├── legacy/                         # Artefatos históricos preservados
├── frontend/                       # Aplicação Web Sênior (HTML5, CSS3, JS Modular)
│   ├── index.html                  # Ponto de entrada único
│   ├── assets/
│   │   ├── logo-amparo.svg         # Logotipo oficial vetorial
│   │   └── avatars/                # Avatares circulares dos 3 perfis do MVP
│   └── src/
│       ├── css/
│       │   ├── tokens.css          # Variáveis de cor, tipografia e alvos de toque
│       │   └── styles.css          # Estilos base, layout, componentes e acessibilidade
│       └── js/
│           ├── app.js              # Orquestração, inicialização e roteamento de telas
│           ├── data/               # Dados fictícios iniciais do MVP e fichas de perfis
│           ├── core/               # Estado (localStorage), RBAC, relógio e voz
│           ├── components/         # Componentes reutilizáveis (modal, toast, cards, ficha)
│           └── views/              # Telas principais (seleção de perfil, hoje, rotina, histórico, ficha)
└── backend/                        # API REST Node.js em camadas
    ├── package.json
    ├── .env.example
    └── src/
        ├── server.js               # Servidor HTTP + CORS
        ├── routes/                 # Mapeamento de rotas REST
        ├── controllers/            # Entrada/saída HTTP
        ├── services/               # Regras de negócio da API
        └── data/                   # Dados iniciais (seed) do MVP
```

### Regras de Separação de Responsabilidades
1. **`frontend/src/js/data/`**: Contém apenas estruturas estáticas de demonstração (`DEMO`), metadados dos perfis e catálogos. Sem manipulação de DOM.
2. **`frontend/src/js/core/`**: Gerencia estado reativo simples, `localStorage`, regras de permissão (RBAC), cálculo de horários/atrasos, validação de alergias e síntese de voz (`Web Speech API`).
3. **`frontend/src/js/components/`**: Funções puras que retornam HTML seguro (sempre usando `esc()` para dados dinâmicos) para elementos reutilizáveis.
4. **`frontend/src/js/views/`**: Monta cada tela completa a partir dos dados e componentes.
5. **`frontend/src/js/app.js`**: Liga eventos delegados (`data-action`), atualiza a UI e coordena transições de tela.
6. **`backend/src/`**: Separação estrita em `routes` → `controllers` → `services` → `data`. Nunca misturar lógica de negócio no servidor HTTP ou nas rotas.

---

## 3. Personas e Controle de Acesso (RBAC do MVP)

A tela inicial abre com **3 perfis circulares** (estilo Netflix/YouTube) para seleção rápida de quem está usando o aplicativo:

| ID | Nome | Papel | Modo Padrão | Permissões Principais |
|---|---|---|---|---|
| `idoso` | **Dona Helena** | Pessoa assistida (74 anos) | Modo Idoso ativo (`22px`, alvo `64px`) | Confirmar/adiar/recusar próprios remédios, ouvir lembretes por voz, concluir rotina, ver própria ficha resumida e acionar Emergência. **Não** vê formulários complexos nem exclusões destrutivas. |
| `tutor` | **Carlos** | Tutor Familiar (Administrador) | Modo Padrão (`18px`, alvo `52px`) | Acesso total: administrar rede de cuidado, cadastrar/excluir medicamentos, atribuir tarefas, retificar histórico (até 2h), gerar/revogar link clínico e imprimir relatório. |
| `cuidador` | **Marta** | Cuidadora | Modo Padrão (`18px`, alvo `52px`) | Registrar administração de medicamentos, atualizar rotina e sinais vitais, cadastrar medicamentos não críticos, retificar histórico (até 2h) e visualizar ficha/relatório. |

> **Regra de Segurança de Fluxo:** O perfil `idoso` nunca deve ter controles de configuração administrativa ou botão de reset expostos sem confirmação explícita na primeira dobra da tela.

---

## 4. Diretrizes Obrigatórias de UI/UX para Pessoas Sênior

Baseadas em **W3C WAI-AGE**, **WCAG 2.1/2.2 (AA/AAA)**, **Lei de Fitts** e **Lei de Hick**:

1. **Tipografia e Leitura:**
   - Títulos: `Plus Jakarta Sans` (700/800).
   - Corpo: `Atkinson Hyperlegible` (400/700) — desenhada para diferenciar `I`, `l`, `1` e `0`, `O`.
   - Tamanho base: `18px` (padrão) e **`22px` no Modo Idoso**; entrelinha mínima `1.5`.
   - Alinhamento sempre à esquerda (`text-align: left`) em textos corridos e cartões.
2. **Alvos de Toque (Lei de Fitts):**
   - Mínimo `52px` no modo padrão e **`64px` no Modo Idoso**.
   - Espaçamento mínimo de `12px` entre botões interativos para evitar toques acidentais.
3. **Prevenção de Erros e Carga Cognitiva (Lei de Hick):**
   - Máximo de **3 a 4 destinos** na barra de navegação inferior.
   - Nunca depender apenas de ícones: todo ícone deve vir acompanhado de rótulo textual claro.
   - Ações críticas (ex.: exclusão, não administração, alerta de alergia, troca/restauração de dados) exigem confirmação clara ou justificativa.
   - Evitar "paredes de botões" idênticos: destacar visualmente a ação primária de cada cartão.
4. **Paleta Oficial (Tokens em `src/css/tokens.css`):**
   - Primária: `#0F4C5C` (Azul-petróleo — contraste 9,5:1)
   - Confirmação/Sucesso: `#1E6B52` sobre `#E6F4EF`
   - Atenção/Foco: `#B45309` sobre `#FEF3C7`
   - Alerta/Emergência: `#B91C1C` / `#991B1B` sobre `#FEE2E2`
   - Fundo de página: `#FAF8F5` (off-white confortável, evita ofuscamento)
   - Cartões: `#FFFFFF` com borda `#CBD5E1` (`2px`)

---

## 5. Regras de Negócio Críticas (Invariantes)

- **RN01 — Alerta de Atraso Crítico:** Medicamentos marcados como `critico: true` sem registro após 30 minutos do horário programado devem exibir alerta visual prioritário.
- **RN02 — Bloqueio de Duplo Registro:** Uma dose já marcada como `Tomado` não pode ser sobrescrita silenciosamente; exibir quem administrou e em qual horário.
- **RN03 — Verificação Cruzada de Alergias:** Ao cadastrar medicamento, comparar `nome` e `principio` (normalizados, sem acentos) com a lista de alergias da ficha do paciente (incluindo sinônimos como `Dipirona/Metamizol/Novalgina` e `AAS/Acetilsalicílico/Aspirina`). Se houver correspondência, exigir modal de ciência explícita.
- **RN04 — Auditoria Imutável e Retificação:** Nenhum registro de histórico é apagado. Correções geram marcação de retificação (`ret: true`) dentro da janela de **120 minutos (2 horas)** com justificativa obrigatória.
- **RN05 — Restrição de Medicamento Contínuo:** Apenas o perfil `tutor` (Administrador) pode cadastrar ou excluir medicamentos de uso contínuo/crítico.
- **RN06 — Titularidade na Rede:** Não é permitido remover o único Administrador da rede de cuidado sem transferir a titularidade antes.

---

## 6. Padrões de Código para Agentes

- **Idioma:** Interface, comentários de domínio e documentação em **Português (PT-BR)**.
- **Legibilidade:** Proibido minificar código-fonte manualmente em `index.html`, CSS ou JS. Mantenha indentação clara, funções pequenas e coesas.
- **Segurança XSS:** Sempre escapar strings inseridas via `innerHTML` com utilitário `esc()`.
- **Acessibilidade HTML:** Usar tags semânticas (`<header>`, `<main>`, `<nav>`, `<footer>`, `<article>`, `<dialog>`), `aria-current="page"`, `aria-live="polite"`, `role="alert"` / `role="status"` e `:focus-visible` bem visível (`4px solid #B45309`).
- **Dados Fictícios:** Todo dado pessoal ou clínico presente em `mock-data.js` deve ser explicitamente fictício e sinalizado para fins de demonstração do MVP.
