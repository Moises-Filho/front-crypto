# CryptoMonitor Angular (Frontend)

Dashboard para monitoramento de preços de criptomoedas, desenvolvido em **Angular 20**, consumindo a API do backend.
markdown
Copiar código

## ⚙️ Tecnologias
- **Angular 20**  
- **TypeScript**  
- **Bootstrap 5** (estilização e ícones)  
- **RxJS** (consumo de API e reatividade)  
- **Jasmine + Karma** para testes unitários  
- **Docker** (opcional)  

## 🚀 Como rodar localmente

### Pré-requisitos
- Node.js 22+
- npm ou yarn
- Angular CLI (global, opcional)

### Instalando dependências
```bash
cd frontend
npm install
Rodando o servidor de desenvolvimento
bash
Copiar código
ng serve
Acesse: http://localhost:4200
teste
Rodando com Docker
bash
Copiar código
docker build -t crypto-monitor-frontend ./frontend
docker run -p 4200:4200 crypto-monitor-frontend
🔗 Conexão com o Backend
Configure a variável de ambiente API_URL para apontar para a API do backend (por padrão https://localhost:5001).

Endpoints consumidos:

/cryptos → preços das criptomoedas

/health → status dos serviços

🎨 Funcionalidades
Dashboard com preços atualizados de criptomoedas

Página de health check para monitorar a API

Atualização manual e automática

Layout responsivo (desktop e mobile)

✅ Testes
Executar testes unitários:

bash
Copiar código
npm run test
Executar lint:

bash
Copiar código
npm run lint
📦 Scripts úteis
bash
Copiar código
npm start        # Rodar servidor de desenvolvimento
npm run build    # Build de produção
npm run lint     # Verificação de estilo
npm run test     # Testes unitários