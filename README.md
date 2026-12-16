# AmparoApp — Cuidado e Autonomia

O **AmparoApp** é um protótipo (MVP) de aplicativo web criado para ajudar **pessoas idosas, familiares e cuidadores** a acompanharem medicamentos, rotina diária, sinais vitais e informações médicas de emergência de forma simples, acessível e acolhedora.

> **Aviso:** Todos os nomes, endereços, telefones, cartão SUS e dados clínicos presentes neste protótipo são **100% fictícios**, criados apenas para demonstração.

---

## O que você encontra no aplicativo

- **Escolha de perfil na entrada:** 3 avatares circulares (**Dona Helena**, **Carlos** e **Marta**), cada um com permissões e ficha própria.
- **Modo Idoso acessível:** letras maiores (`22 px`), botões amplos (`64 px`) e leitura do próximo remédio por voz.
- **Início em 4 quadrantes:** acesso direto a **Remédios**, **Rotina**, **Histórico** e **Ficha**.
- **Remédios da semana (Segunda a Domingo):** lista vertical com botão de opções à esquerda de cada remédio; ao confirmar que foi tomado, o item fica **verde claro**.
- **Rotina (Agenda do Dia):** horários alinhados à esquerda com tarefas, consultas e registro de pressão/glicemia à direita.
- **Histórico cíclico (Dia e Noite):** linha do tempo em arco (do acordar ao dormir), calendário semanal que abre o mês em tela cheia ao clicar e botão **`+`** sincronizado com a Rotina.
- **Ficha Clínica e QR Code:** resumo médico em formato linear com destaques em negrito e botão para **baixar um QR Code (PNG)**.
- **Botão fixo 🚨 Emergência:** acesso rápido aos telefones de emergência e ficha clínica resumida.

---

## Acesso Online para Apresentação (GitHub Pages + QR Code)

Você pode abrir o protótipo diretamente no celular ou computador, sem instalar nada:
- **Link público:** https://ingridhnobrega.github.io/AmparoAPP/
- **QR Code para slides:** [docs/qrcode-apresentacao-amparoapp.png](docs/qrcode-apresentacao-amparoapp.png) (ou versão vetorial [docs/qrcode-apresentacao-amparoapp.svg](docs/qrcode-apresentacao-amparoapp.svg))

---

## Como baixar e testar no seu computador (Passo a passo)

Você não precisa saber programar para testar o aplicativo. Basta seguir uma das opções abaixo.

### Passo 1: Baixar o projeto
**Jeito mais fácil (sem usar comandos):**
1. Acesse a página do projeto: https://github.com/IngridHNobrega/AmparoAPP
2. Clique no botão verde **`<> Code`** e depois em **Download ZIP**.
3. Quando o download terminar, clique com o botão direito no arquivo `.zip` e escolha **Extrair tudo** (por exemplo, na sua Área de Trabalho ou em `Documentos`).

*(Para quem já usa Git: `git clone https://github.com/IngridHNobrega/AmparoAPP.git`)*

---

### Passo 2: Abrir o aplicativo no navegador

> **Por que não clicar duas vezes direto no arquivo `index.html`?**  
> Navegadores modernos (Chrome, Edge, Firefox) bloqueiam parte do código JavaScript por segurança quando você abre um arquivo direto do computador (`file://`). Por isso, é preciso abrir usando um pequeno servidor local — existem **2 jeitos bem simples**:

#### Jeito A — Usando o VS Code (Mais fácil e visual)
1. Baixe e abra o programa gratuito **[Visual Studio Code (VS Code)](https://code.visualstudio.com/)**.
2. Clique em **File → Open Folder** (ou *Arquivo → Abrir Pasta*) e selecione a pasta `AMPAROAPP` que você extraiu.
3. Na barra lateral esquerda do VS Code, clique no ícone de **Extensões** (quatro quadradinhos), pesquise por **`Live Server`** (de *Ritwick Dey*) e clique em **Install** (Instalar).
4. No painel de arquivos à esquerda, abra a pasta **`frontend`**, clique com o botão direito no arquivo **`index.html`** e escolha **Open with Live Server**.
5. Pronto! O **AmparoApp** abrirá automaticamente no seu navegador.

#### Jeito B — Usando o Terminal com Python
Se você já tem **Python** instalado no computador:
1. Abra o **Prompt de Comando** ou **PowerShell** (no Windows) / **Terminal** (no Mac ou Linux).
2. Entre na pasta `frontend` do projeto baixado. Exemplo no Windows:
   ```powershell
   cd C:\caminho\para\AMPAROAPP\frontend
   ```
3. Inicie o servidor local digitando:
   ```bash
   python -m http.server 8080
   ```
   *(No Windows, se o comando `python` não for encontrado, tente `py -m http.server 8080`.)*
4. Abra o navegador (Google Chrome ou Microsoft Edge) e acesse:
   👉 **http://localhost:8080**

---

### Passo 3: Como visualizar em formato de celular no computador

O AmparoApp foi desenhado pensando principalmente no uso pelo celular. Para vê-lo em tamanho de smartphone no **Google Chrome** ou **Edge**:
1. Com a página aberta, aperte **`F12`** (ou **`Ctrl + Shift + I`** no Windows).
2. Aperte **`Ctrl + Shift + M`** (ou clique no ícone de **celular + tablet 📱** no canto superior esquerdo da janela que abriu).
3. Na barra superior, escolha um aparelho como **iPhone 14 Pro Max** ou **Pixel 7** (largura em torno de `390 px` a `430 px`).
4. Se fizer alguma atualização nos arquivos, aperte **`Ctrl + Shift + R`** para recarregar sem cache antigo.

---

## Roteiro rápido do que testar no protótipo

1. **Escolha um usuário na tela inicial:**
   - **Dona Helena (Idosa):** abre com fonte ampliada (`22 px`) e leitor de voz.
   - **Carlos (Tutor Familiar):** possui controle administrativo completo (cadastrar/excluir remédios, gerenciar rede).
   - **Marta (Cuidadora):** ideal para registrar doses, rotina diária e sinais vitais.
2. **Teste a grade semanal de Remédios:**
   - Entre em **💊 Remédios** e clique no botão à esquerda (**`⚙️`**) de um remédio para marcá-lo como **Tomado** e ver o cartão ficar **verde claro**.
   - Nos perfis **Carlos** ou **Marta**, clique em **+ Novo remédio** e tente cadastrar **`Dipirona`** ou **`AAS`** para testar o **alerta automático de alergia**.
3. **Teste a Rotina e a sincronização com o Histórico:**
   - Em **✅ Rotina**, adicione uma nova tarefa (ex.: *"Consulta no dentista"* às `09:00` na categoria `🏥 Saúde / Consulta`).
   - Depois abra **🌓 Histórico** e veja o ícone aparecer automaticamente no arco do dia no horário correspondente!
4. **Teste o Histórico Cíclico (Dia / Noite) e o Calendário:**
   - Clique no **nome do mês** acima da semana para abrir o **calendário em tela cheia** e escolher outros dias.
   - Clique em **☀️ Dia** (do despertar ao dormir) e em **🌙 Noite** (madrugada do dia anterior até o despertar).
   - Use o botão **`+`** central para adicionar novos eventos ao ciclo.
5. **Teste a Ficha Clínica, QR Code e Emergência:**
   - Em **🪪 Ficha**, confira os dados em negrito e clique em **⬇️ Baixar QR Code (PNG)** para salvar a imagem do QR Code.
   - Clique em **🚨 Emergência** na barra inferior para abrir o painel de emergência rápido.
6. **Reiniciar a demonstração:**
   - Para limpar suas marcações de teste e voltar aos dados originais, clique em **Trocar usuário** no topo e depois em **Restaurar Dados de Demonstração**.

---

## (Opcional) Como rodar o Backend (API Node.js)

O aplicativo web (`frontend`) **já funciona sozinho sem precisar ligar o backend**, pois salva suas alterações localmente no navegador (`localStorage`).

Caso queira testar também a API REST de demonstração (requer **[Node.js](https://nodejs.org/) v20 ou superior**):
```bash
cd backend
npm start
```
Com o servidor ativo, os seguintes endereços ficarão disponíveis em `http://localhost:3001`:
- `GET http://localhost:3001/api/health` — verifica se a API está no ar
- `GET http://localhost:3001/api/profiles` — lista os 3 perfis do MVP
- `GET http://localhost:3001/api/care-plan` — retorna o plano de cuidados resumido

Quando o backend está rodando junto com o frontend, o cabeçalho exibe o selo **API ativa**.

---

## Estrutura de Pastas

```text
AMPAROAPP/
├── frontend/          # Aplicação web acessível (HTML5, CSS3, JS modular + QR Code)
├── backend/           # API REST Node.js (estrutura modular em camadas)
├── docs/              # Identidade visual e requisitos da interface
├── legacy/            # Versões anteriores preservadas para referência
├── agentes.md         # Guia arquitetural, regras de negócio e acessibilidade sênior
└── README.md          # Este guia de apresentação e uso
```

Para detalhes técnicos de arquitetura, regras de negócio e acessibilidade W3C WAI-AGE / WCAG 2.2, consulte [agentes.md](agentes.md) e [docs/IDENTIDADE_VISUAL.md](docs/IDENTIDADE_VISUAL.md).
