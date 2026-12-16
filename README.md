# AmparoApp

Aplicação voltada ao **cuidado colaborativo, adesão medicamentosa e autonomia da pessoa idosa**, conectando a pessoa assistida à sua rede familiar e de cuidadores.

## Estrutura do Projeto

```text
AMPAROAPP/
├── frontend/          # Aplicação web acessível (HTML5, CSS3, JS modular)
├── backend/           # API REST Node.js (estrutura modular em camadas)
├── docs/              # Identidade visual e especificações
├── legacy/            # Versões anteriores preservadas para referência
├── agentes.md         # Guia arquitetural, regras de negócio e acessibilidade sênior
└── README.md
```

## Como executar localmente

### Frontend (MVP estático)
Sirva a pasta `frontend/` com qualquer servidor HTTP local (ex.: Live Server ou Python):
```bash
cd frontend
python -m http.server 8080
```

### Backend (API REST Node.js)
```bash
cd backend
npm start
```
Endpoints iniciais disponíveis em `http://localhost:3001`:
- `GET /api/health`
- `GET /api/profiles`
- `GET /api/care-plan`
