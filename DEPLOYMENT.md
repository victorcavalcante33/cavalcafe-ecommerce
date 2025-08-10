# Guia de Deploy - Cavalcafé E-commerce

Este documento fornece um guia completo para implantação do projeto Cavalcafé E-commerce em ambiente de produção.

## Pré-requisitos

- Node.js 18.x ou superior
- MongoDB 6.0 ou superior (ou MongoDB Atlas)
- Servidor com Nginx/Apache (para produção)
- Domínio com SSL configurado (recomendado)
- Conta de e-mail para envio de notificações

## Configuração do Ambiente

### Variáveis de Ambiente Necessárias

Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

```env
# Configurações do Servidor
NODE_ENV=production
PORT=3000

# Banco de Dados
MONGODB_URI=sua_uri_de_conexao_mongodb

# Autenticação
JWT_SECRET=sua_chave_secreta_muito_segura
JWT_EXPIRES_IN=30d

# E-mail
EMAIL_HOST=smtp.seu_provedor.com
EMAIL_PORT=587
EMAIL_USER=seu_email@dominio.com
EMAIL_PASS=sua_senha_segura

# Frontend
FRONTEND_URL=https://seu-dominio.com
```

### Configuração do Banco de Dados

1. **MongoDB Local**:
   - Instale o MongoDB 6.0+ seguindo a documentação oficial
   - Crie um usuário com permissões adequadas

2. **MongoDB Atlas (Recomendado para Produção)**:
   - Crie um cluster no MongoDB Atlas
   - Adicione o IP do seu servidor à lista de permissões de IP
   - Crie um usuário com permissões de leitura/escrita
   - Obtenha a string de conexão

## Instalação

1. **Clone o repositório**:
   ```bash
   git clone https://github.com/seu-usuario/cavalcafe-ecommerce.git
   cd cavalcafe-ecommerce
   ```

2. **Instale as dependências**:
   ```bash
   # Instalar dependências do backend
   npm install
   
   # Instalar dependências do frontend
   cd project
   npm install
   cd ..
   ```

3. **Configure as variáveis de ambiente** conforme descrito acima.

## Build para Produção

1. **Backend**:
   ```bash
   npm run build
   ```

2. **Frontend**:
   ```bash
   cd project
   npm run build
   cd ..
   ```

## Configuração do Servidor Web (Nginx)

Exemplo de configuração para Nginx:

```nginx
server {
    listen 80;
    server_name seu-dominio.com www.seu-dominio.com;
    
    # Redirecionar HTTP para HTTPS
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name seu-dominio.com www.seu-dominio.com;
    
    # Configurações SSL
    ssl_certificate /caminho/para/seu/certificado.crt;
    ssl_certificate_key /caminho/para/sua/chave.key;
    
    # Configurações de segurança
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers 'ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256';
    ssl_prefer_server_ciphers on;
    
    # Configuração do frontend
    location / {
        root /caminho/para/cavalcafe-ecommerce/project/dist;
        try_files $uri $uri/ /index.html;
    }
    
    # Configuração da API (backend)
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

## Iniciando a Aplicação

### Modo Desenvolvimento

```bash
# Backend
npm run dev

# Frontend (em outro terminal)
cd project
npm run dev
```

### Modo Produção (usando PM2)

1. Instale o PM2 globalmente:
   ```bash
   npm install -g pm2
   ```

2. Inicie o servidor:
   ```bash
   # Iniciar servidor
   pm2 start npm --name "cavalcafe-backend" -- start
   
   # Habilitar inicialização automática
   pm2 startup
   pm2 save
   ```

3. Monitore os logs:
   ```bash
   pm2 logs
   ```

## Backup e Restauração

### Backup do Banco de Dados

```bash
# Backup
mongodump --uri="sua_uri_de_conexao" --out=/caminho/para/backup-$(date +%Y%m%d)

# Compactar
tar -czvf backup-$(date +%Y%m%d).tar.gz /caminho/para/backup-$(date +%Y%m%d)
```

### Restauração do Banco de Dados

```bash
# Descompactar (se necessário)
tar -xzvf backup-20230806.tar.gz

# Restaurar
mongorestore --uri="sua_uri_de_conexao" /caminho/para/backup
```

## Monitoramento

### Logs
- **Backend**: `pm2 logs cavalcafe-backend`
- **Nginx**: `/var/log/nginx/error.log` e `/var/log/nginx/access.log`

### Monitoramento de Recursos
```bash
# Uso de CPU/Memória
top

# Uso de Disco
df -h

# Uso de Memória
free -m
```

## Atualizações

Para atualizar a aplicação:

```bash
# Parar a aplicação
pm2 stop cavalcafe-backend

# Atualizar o código
git pull origin main

# Instalar novas dependências (se houver)
npm install
cd project
npm install
cd ..

# Reconstruir a aplicação
npm run build
cd project
npm run build
cd ..

# Reiniciar a aplicação
pm2 restart cavalcafe-backend
```

## Solução de Problemas

### O servidor não inicia
- Verifique os logs: `pm2 logs cavalcafe-backend`
- Verifique se o MongoDB está rodando
- Verifique se as variáveis de ambiente estão corretas

### Erros de Conexão com o Banco de Dados
- Verifique a string de conexão do MongoDB
- Verifique se o IP do servidor está na lista de permissões (MongoDB Atlas)
- Verifique se as credenciais estão corretas

### Problemas no Frontend
- Limpe o cache do navegador
- Verifique o console do navegador (F12) para erros
- Verifique se a API está acessível

## Segurança

- Mantenha o Node.js e todas as dependências atualizadas
- Nunca exponha credenciais no código-fonte
- Use HTTPS em produção
- Configure um WAF (Web Application Firewall)
- Monitore logs regularmente em busca de atividades suspeitas

## Suporte

Em caso de problemas, entre em contato com a equipe de desenvolvimento ou abra uma issue no repositório do projeto.
