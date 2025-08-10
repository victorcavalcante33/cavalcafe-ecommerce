require('dotenv').config();
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

const app = express();

// Configuração do MongoDB
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/cavalcafe';
const client = new MongoClient(mongoUri, { 
  useNewUrlParser: true, 
  useUnifiedTopology: true 
});

let db;

// Configuração do CORS
const corsOptions = {
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type', 
    'Authorization', 
    'X-Requested-With',
    'Accept',
    'Origin'
  ],
  exposedHeaders: [
    'Content-Length',
    'Authorization'
  ],
  optionsSuccessStatus: 200
};

// Aplicar middlewares
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware para log de requisições
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  
  // Log detalhado para login
  if (req.method === 'POST' && req.url === '/api/auth/login') {
    const logBody = { ...req.body };
    if (logBody.password) logBody.password = '***';
    
    console.log('\n=== DETALHES DA REQUISIÇÃO DE LOGIN ===');
    console.log('Headers:', JSON.stringify(req.headers, null, 2));
    console.log('Body:', JSON.stringify(logBody, null, 2));
    console.log('====================================\n');
  }
  
  next();
});

// Chave secreta para JWT
const JWT_SECRET = process.env.JWT_SECRET || 'seu_segredo_super_secreto_aqui';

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

// Middleware para lidar com requisições OPTIONS
app.options('*', cors(corsOptions));

// Função para conectar ao MongoDB e iniciar o servidor
async function startServer() {
  try {
    await client.connect();
    console.log('Conectado ao MongoDB');
    
    db = client.db();
    
    // Iniciar o servidor
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
      console.log('Acesse: http://localhost:' + PORT);
    });
    
  } catch (error) {
    console.error('Erro ao conectar ao MongoDB:', error);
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
