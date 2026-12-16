# `agentes.md` — Guia de Arquitetura, Regras de Negócio e Acessibilidade Sênior (AmparoApp)

> Documento orientador para desenvolvedores e agentes de IA que atuam no repositório **AmparoApp**.  
> Toda alteração de código, layout ou fluxo deve respeitar integralmente os princípios abaixo.

---

## 1. Visão do Produto e Propósito
O **AmparoApp** é um aplicativo web (MVP) focado em **cuidado colaborativo, adesão medicamentosa e autonomia da pessoa idosa**, conectando a pessoa assistida à sua rede familiar e de cuidadores.

- **Princípio central:** *Apoio sem tirar a autonomia.*
- **Público prioritário:** Pessoas idosas (60+), familiares tutores e cuidadores profissionais/informais.
- **Stack atual do MVP:** HTML5 semântico, CSS3 (Design Tokens + Layout Responsivo Mobile-First e Desktop), JavaScript Vanilla modular (ES Modules sem build obrigatório), `qrcode-generator` local para exportação de QR Code clínico, e API REST Node.js em `backend/`.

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
│       │   └── styles.css          # Estilos base, bento grid, matriz semanal, agenda, arco SVG e ficha
│       └── js/
│           ├── app.js              # Orquestração, inicialização e roteamento de telas
│           ├── vendor/
│           │   └── qrcode.mjs      # Biblioteca local para geração de QR Code ISO/IEC 18004
│           ├── data/               # Dados fictícios iniciais do MVP e fichas de perfis
│           ├── core/               # Estado (localStorage), calendário, RBAC, relógio, alergia e voz
│           ├── components/         # Componentes reutilizáveis (modal, toast, header, qrCode, userCard)
│           └── views/              # Telas: seleção de perfil, Home 4 quadrantes, Remédios, Rotina, Histórico, Ficha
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

---

## 3. Arquitetura de Telas e Padrões de UI/UX

1. **Porta de Entrada (Profile Switcher estilo Netflix/YouTube):**
   - Tela inicial *"Quem está usando o AmparoApp?"* com **3 avatares circulares** (`Dona Helena`, `Carlos`, `Marta`).
2. **Tela de Início Pós-Seleção (Dashboard Hub / Bento Grid 2×2):**
   - Após selecionar um usuário, exibe **4 quadrantes grandes** correspondendo exatamente aos 4 destinos da **Bottom Navigation Bar**: `Remédios`, `Rotina`, `Histórico` e `Ficha`.
   - Permite voltar ao Início a qualquer momento ou navegar diretamente pela barra inferior.
3. **Remédios (Matriz Semanal — Segunda a Domingo):**
   - Quadrantes para os 7 dias da semana (`Segunda` até `Domingo`).
   - Dentro de cada dia, os medicamentos são listados verticalmente com **ícone identificador** e um **botão de opções de administração à esquerda** (Lei de Fitts).
   - **Positive Semantic Surface Feedback:** ao confirmar administração (`Tomado`), o item assume fundo **verde claro** (`#E6F4EF` / borda `#1E6B52`) com selo de confirmação visual imediato.
4. **Rotina (Day View Time-Blocking estilo Google Agenda):**
   - Coluna esquerda fixa (**Time Gutter**) exibindo horários definidos (`06:00` a `22:00`) e área principal à direita (**Event Track**) com as tarefas, refeições, sinais vitais e consultas previstas naquele horário.
5. **Histórico Cíclico (Semicircular Radial Arc Timeline estilo Napper + Collapsible Calendar Strip estilo Clue):**
   - **Topo:** faixa semanal de 7 dias que se expande em **calendário mensal completo** ao clicar (estilo Clue), permitindo selecionar qualquer dia do mês.
   - **Arco em Meia-Lua (SVG):** linha cíclica com início na hora de **acordar** e término na hora de **dormir**, com **Circadian Segmented Control** central (`☀️ Dia` / `🌙 Noite`).
   - **Eventos do Ciclo Sênior:** `Acordar`, `Banho`, `Almoço`, `Lanche`, `Jantar`, `Remédios`, `Sinais Vitais`, `Enfermagem/Procedimento` e `Dormir`. Cada evento adicionado aparece com seu ícone posicionado ao longo do arco daquele dia.
6. **Ficha do Idoso (Linear Key-Value Sheet + QR Code PNG):**
   - Informações clínicas organizadas em lista linear escaneável com dados críticos em **negrito** (tipo sanguíneo, alergias, condições crônicas, Cartão SUS, contato de emergência).
   - Geração real de **QR Code** em `<canvas>` contendo o resumo clínico estruturado, com botão para **baixar o QR Code em `.png`** para médicos e equipe de saúde.

---

## 4. Personas e Controle de Acesso (RBAC do MVP)

| ID | Nome | Papel | Modo Padrão | Permissões Principais |
|---|---|---|---|---|
| `idoso` | **Dona Helena** | Pessoa assistida (74 anos) | Modo Idoso ativo (`22px`, alvo `64px`) | Acesso aos 4 quadrantes (`Remédios`, `Rotina`, `Histórico`, `Ficha`), confirmação de doses/rotina, leitura por voz, visualização do ciclo e ficha/QR Code + botão Emergência. |
| `tutor` | **Carlos** | Tutor Familiar (Administrador) | Modo Padrão (`18px`, alvo `52px`) | Acesso total: administrar rede de cuidado, cadastrar/excluir medicamentos, atribuir tarefas, retificar histórico (até 2h), gerar link clínico, baixar QR Code e imprimir relatório. |
| `cuidador` | **Marta** | Cuidadora | Modo Padrão (`18px`, alvo `52px`) | Confirmar administração semanal, registrar rotina e eventos circadianos (enfermagem, sinais vitais, refeições), retificar registros recentes e acessar ficha/QR Code. |

---

## 5. Diretrizes Obrigatórias de UI/UX para Pessoas Sênior

Baseadas em **W3C WAI-AGE**, **WCAG 2.1/2.2 (AA/AAA)**, **Lei de Fitts** e **Lei de Hick**:
- Títulos: `Plus Jakarta Sans` (700/800). Corpo: `Atkinson Hyperlegible` (400/700).
- Tamanho base `18px` (`22px` no Modo Idoso), entrelinha mínima `1.5`, alvos mínimos de `52px` (`64px` no Modo Idoso).
- Todo ícone deve ter rótulo textual ou `aria-label` claro.
- Paleta oficial: Azul-petróleo `#0F4C5C`, Verde-sálvia `#1E6B52` (`#E6F4EF`), Off-white `#FAF8F5`, Âmbar `#B45309` (`#FEF3C7`), Vermelho `#B91C1C` / `#991B1B` (`#FEE2E2`).

---

## 6. Regras de Negócio Críticas (Invariantes)

- **RN01 — Alerta de Atraso Crítico:** Medicamentos marcados como `critico: true` sem registro após 30 minutos do horário programado exibem alerta visual prioritário.
- **RN02 — Bloqueio de Duplo Registro:** Uma dose já marcada como `Tomado` preserva autor e horário da confirmação.
- **RN03 — Verificação Cruzada de Alergias:** Ao cadastrar medicamento, comparar `nome` e `principio` (sem acentos) com as alergias da ficha (`Dipirona/Metamizol/Novalgina`, `AAS/Acetilsalicílico/Aspirina`) e exigir ciência explícita.
- **RN04 — Auditoria Imutável e Retificação:** Registros de histórico podem ser retificados dentro da janela de 120 minutos (2 horas) com justificativa obrigatória, mantendo o histórico original visível.
- **RN05 — Restrição de Medicamento Contínuo:** Apenas o perfil `tutor` (Administrador) pode cadastrar ou excluir medicamentos de uso contínuo/crítico.
- **RN06 — Titularidade na Rede:** Não é permitido remover o único Administrador da rede de cuidado sem transferir a titularidade antes.
