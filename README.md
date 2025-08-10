# Cavalcafé E-commerce

Sistema de e-commerce para a Cavalcafé, uma cafeteria especializada em cafés de alta qualidade.

## 🚀 Começando

### Pré-requisitos

- Node.js 18+ (recomendado LTS)
- MongoDB Atlas ou MongoDB local
- npm 9+ ou yarn 1.22+

### 🔧 Instalação

1. **Clonar o repositório**
   ```bash
   git clone [URL_DO_REPOSITÓRIO]
   cd cavalcafe-ecommerce
   ```

2. **Configurar variáveis de ambiente**
   - Faça uma cópia do arquivo `.env.example` para `.env`
   - Preencha as variáveis de ambiente necessárias

3. **Instalar dependências**
   ```bash
   # Instalar dependências do backend
   npm install

   # Instalar dependências do frontend
   cd project
   npm install
   cd ..
   ```

4. **Iniciar o servidor de desenvolvimento**
   ```bash
   # Terminal 1 - Backend
   npm run dev

   # Terminal 2 - Frontend (a partir da pasta project)
   cd project
   npm run dev
   ```

## 🌐 Ambientes

- **Desenvolvimento**: `NODE_ENV=development`
  - Frontend: http://localhost:5173
  - Backend: http://localhost:5000

- **Produção**: `NODE_ENV=production`
  - Configure as variáveis de ambiente apropriadas
  - Use `npm run build` para criar a versão otimizada do frontend

## 🛠️ Tecnologias

### Backend
- Node.js
- Express
- MongoDB com Mongoose
- JWT para autenticação
- Nodemailer para envio de e-mails

### Frontend
- React 18
- TypeScript
- Vite
- React Router 6
- Tailwind CSS
- React Hook Form

## 🔒 Segurança

- Rate limiting implementado (100 requisições/15min por IP)
- Headers de segurança com Helmet
- CORS configurado apenas para origens permitidas
- Variáveis sensíveis em arquivo .env (não versionado)

## 📄 Licença

Este projeto está licenciado sob a licença ISC - veja o arquivo [LICENSE](LICENSE) para detalhes.

## ✉️ Contato

Equipe de Desenvolvimento - cavalcante.coffee@gmail.com

---

Desenvolvido com ❤️ pela Equipe Cavalcafé
