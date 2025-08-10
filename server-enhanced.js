require('dotenv').config();
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'seu_segredo_super_secreto_aqui';

// Configuração do MongoDB
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/cavalcafe';
const client = new MongoClient(mongoUri, { 
  useNewUrlParser: true, 
  useUnifiedTopology: true 
});

let db;

// Middleware básico
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuração do CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:5173');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Credentials', 'true');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  
  next();
});

// Middleware de autenticação
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.sendStatus(401);
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Rota raiz
app.get('/', (req, res) => {
  res.json({ status: 'online', message: 'API do Cavalcafé está funcionando!' });
});

// Rota de login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }
    
    console.log('Tentativa de login para:', email);
    
    // Busca o usuário no banco de dados
    const user = await db.collection('users').findOne({ email });
    
    if (!user) {
      console.log('Usuário não encontrado:', email);
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }
    
    // Verifica a senha
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      console.log('Senha inválida para o usuário:', email);
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }
    
    // Gera o token JWT
    const token = jwt.sign(
      { 
        id: user._id, 
        email: user.email,
        isVerified: user.isVerified || false
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    console.log('Login bem-sucedido para:', email);
    
    // Retorna os dados do usuário (sem a senha) e o token
    const { password: _, ...userWithoutPassword } = user;
    res.json({ 
      user: userWithoutPassword,
      token 
    });
    
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ error: 'Erro ao processar o login' });
  }
});

// Rota protegida de exemplo
app.get('/api/protected', authenticateToken, (req, res) => {
  res.json({ 
    message: 'Rota protegida acessada com sucesso!',
    user: req.user
  });
});

// Inicialização do servidor
async function startServer() {
  try {
    // Conectar ao MongoDB
    await client.connect();
    console.log('Conectado ao MongoDB');
    
    // Selecionar o banco de dados
    db = client.db();
    
    // Criar índice único para email se não existir
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    
    // Iniciar o servidor HTTP
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
      console.log(`Acesse: http://localhost:${PORT}`);
    });
    
  } catch (error) {
    console.error('Erro ao iniciar o servidor:', error);
    process.exit(1);
  }
}

// Iniciar o servidor
startServer();

// Encerrar corretamente ao receber sinal de término
process.on('SIGINT', async () => {
  await client.close();
  console.log('Conexão com MongoDB fechada');
  process.exit(0);
});

// Tratamento de erros não capturados
process.on('uncaughtException', (error) => {
  console.error('Erro não capturado:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Rejeição não tratada em:', promise, 'motivo:', reason);
});
