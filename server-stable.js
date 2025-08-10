require('dotenv').config();
const express = require('express');
const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Validação de variáveis de ambiente obrigatórias
const requiredEnvVars = ['MONGODB_URI', 'JWT_SECRET', 'EMAIL_USER', 'EMAIL_PASS'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error(`Erro: As seguintes variáveis de ambiente são obrigatórias: ${missingVars.join(', ')}`);
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const JWT_SECRET = process.env.JWT_SECRET;

// Configuração do CORS
const allowedOrigins = NODE_ENV === 'production' 
  ? ['https://seu-dominio.com'] 
  : ['http://localhost:5173', 'http://localhost:5174', 'http://127.0.0.1:5174', 'http://localhost:3000'];

console.log('Origens permitidas pelo CORS:', allowedOrigins);

const corsOptions = {
  origin: function (origin, callback) {
    // Permite solicitações sem origem (como aplicativos móveis ou curl)
    if (!origin) {
      console.log('Requisição sem origem (Origin header)');
      return callback(null, true);
    }
    
    console.log('Origem da requisição:', origin);
    
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    
    // Verifica se a origem começa com http://localhost ou http://127.0.0.1 (qualquer porta)
    if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
      console.log('Permitindo origem local:', origin);
      return callback(null, true);
    }
    
    console.warn('Origem não permitida pelo CORS:', origin);
    const msg = 'A política CORS para este site não permite acesso a partir da origem especificada.';
    return callback(new Error(msg), false);
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  credentials: true,
  preflightContinue: false,
  optionsSuccessStatus: 204,
  maxAge: 86400 // 24 horas
};

// Middleware para log de requisições
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Configuração do rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // limite de 100 requisições por janela
  message: { error: 'Muitas requisições deste IP, tente novamente mais tarde.' }
});

// Configuração do MongoDB
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/cavalcafe';
const client = new MongoClient(mongoUri, { 
  useNewUrlParser: true, 
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  connectTimeoutMS: 10000,
  maxPoolSize: 10,
  retryWrites: true,
  w: 'majority'
});

let db;

// Middleware básico
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middlewares de segurança
app.use(helmet());
app.use(limiter);

// Aplicar CORS com as opções configuradas
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// Middleware para headers de segurança
app.use((req, res, next) => {
  // Configurações de segurança
  res.header('X-Content-Type-Options', 'nosniff');
  res.header('X-Frame-Options', 'DENY');
  res.header('X-XSS-Protection', '1; mode=block');
  
  next();
});

// Middleware para verificar conexão com o banco de dados
const checkDbConnection = (req, res, next) => {
  if (!db) {
    return res.status(500).json({ error: 'Erro de conexão com o banco de dados' });
  }
  next();
};

// Rota de verificação de saúde
app.get('/health', (req, res) => {
  const dbStatus = db ? 'Conectado' : 'Desconectado';
  res.json({
    status: 'online',
    database: dbStatus,
    timestamp: new Date().toISOString()
  });
});

// Rota raiz
app.get('/', (req, res) => {
  res.json({ 
    status: 'online', 
    message: 'API do Cavalcafé está funcionando!',
    timestamp: new Date().toISOString()
  });
});

// Rota de login
app.post('/api/auth/login', checkDbConnection, async (req, res) => {
  try {
    console.log('=== DETALHES DA REQUISIÇÃO DE LOGIN ===');
    console.log('Headers:', JSON.stringify(req.headers, null, 2));
    console.log('Corpo da requisição:', JSON.stringify(req.body, null, 2));
    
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
    
    // Gerar token JWT
    const token = jwt.sign(
      { id: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Retornar token e informações do usuário (sem a senha)
    const { password: _, ...userWithoutPassword } = user;
    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name || '',
        isVerified: user.isVerified || false
      }
    });
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Rota de registro de usuário
app.post('/api/auth/register', checkDbConnection, async (req, res) => {
  try {
    console.log('=== NOVA TENTATIVA DE REGISTRO ===');
    console.log('Dados recebidos:', JSON.stringify(req.body, null, 2));
    
    const { name, email, password, confirmPassword } = req.body;
    
    // Validações básicas
    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
    }
    
    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'As senhas não conferem' });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres' });
    }
    
    // Verifica se o usuário já existe
    const existingUser = await db.collection('users').findOne({ email });
    
    if (existingUser) {
      console.log('Tentativa de cadastro com email já existente:', email);
      return res.status(400).json({ error: 'Este email já está em uso' });
    }
    
    // Criptografa a senha
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Cria o novo usuário
    const newUser = {
      name,
      email,
      password: hashedPassword,
      isVerified: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    console.log('Criando novo usuário:', JSON.stringify({ ...newUser, password: '***' }, null, 2));
    
    const result = await db.collection('users').insertOne(newUser);
    
    if (!result.acknowledged) {
      throw new Error('Falha ao criar usuário');
    }
    
    console.log('Usuário criado com sucesso:', result.insertedId);
    
    // Gera o token JWT para login automático
    const token = jwt.sign(
      { 
        id: result.insertedId,
        email: newUser.email,
        isVerified: newUser.isVerified
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    // Remove a senha antes de retornar
    const { password: pwd, ...userWithoutPassword } = newUser;
    
    res.status(201).json({
      message: 'Usuário registrado com sucesso',
      token,
      user: {
        ...userWithoutPassword,
        _id: result.insertedId
      }
    });
    
  } catch (error) {
    console.error('Erro no registro:', error);
    res.status(500).json({ 
      error: 'Erro ao registrar usuário',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Middleware para verificar o token JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Token de autenticação não fornecido' });
  }
  
  jwt.verify(token, JWT_SECRET, async (err, user) => {
    if (err) {
      console.error('Erro na verificação do token:', err);
      return res.status(403).json({ error: 'Token inválido ou expirado' });
    }
    
    try {
      // Busca o usuário no banco de dados para garantir que ainda existe
      const dbUser = await db.collection('users').findOne({ _id: new require('mongodb').ObjectId(user.id) });
      
      if (!dbUser) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }
      
      // Adiciona o usuário à requisição para uso nas rotas
      req.user = {
        id: dbUser._id,
        email: dbUser.email,
        name: dbUser.name,
        isVerified: dbUser.isVerified || false
      };
      
      next();
    } catch (dbError) {
      console.error('Erro ao buscar usuário no banco de dados:', dbError);
      res.status(500).json({ error: 'Erro ao verificar autenticação' });
    }
  });
};

// Rota para obter informações do usuário autenticado
app.get('/api/auth/me', authenticateToken, (req, res) => {
  try {
    // Retorna as informações do usuário do token (já verificado pelo middleware)
    res.json({
      id: req.user.id,
      email: req.user.email,
      name: req.user.name,
      isVerified: req.user.isVerified
    });
  } catch (error) {
    console.error('Erro ao obter informações do usuário:', error);
    res.status(500).json({ error: 'Erro ao obter informações do usuário' });
  }
});

// Rota protegida de exemplo
app.get('/api/protected', checkDbConnection, (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      console.error('Erro na verificação do token:', err);
      return res.status(403).json({ error: 'Token inválido ou expirado' });
    }
    
    res.json({ 
      message: 'Rota protegida acessada com sucesso!',
      user: {
        id: user.id,
        email: user.email,
        isVerified: user.isVerified
      },
      timestamp: new Date().toISOString()
    });
  });
});

// Inicialização do servidor
async function startServer() {
  try {
    // Conectar ao MongoDB
    console.log('Conectando ao MongoDB...');
    await client.connect();
    console.log('Conectado ao MongoDB com sucesso!');
    
    // Selecionar o banco de dados
    db = client.db();
    
    // Verificar conexão com o banco de dados
    await db.command({ ping: 1 });
    console.log('Ping ao banco de dados bem-sucedido!');
    
    // Criar índice único para email se não existir
    try {
      await db.collection('users').createIndex({ email: 1 }, { unique: true });
      console.log('Índice de email único verificado/criado com sucesso!');
    } catch (indexError) {
      console.error('Erro ao criar índice de email único:', indexError);
    }
    
    // Iniciar o servidor HTTP
    const server = app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
      console.log(`Acesse: http://localhost:${PORT}`);
      console.log(`Modo: ${process.env.NODE_ENV || 'development'}`);
    });
    
    // Tratamento de erros do servidor
    server.on('error', (error) => {
      console.error('Erro no servidor:', error);
      process.exit(1);
    });
    
    // Manter a conexão ativa
    const keepAlive = setInterval(async () => {
      try {
        await db.command({ ping: 1 });
      } catch (error) {
        console.error('Erro ao manter conexão com o MongoDB:', error);
        clearInterval(keepAlive);
        process.exit(1);
      }
    }, 30000); // A cada 30 segundos
    
    // Limpar intervalo ao encerrar
    process.on('SIGINT', async () => {
      clearInterval(keepAlive);
      await client.close();
      console.log('Conexão com MongoDB fechada');
      process.exit(0);
    });
    
  } catch (error) {
    console.error('Erro ao iniciar o servidor:', error);
    process.exit(1);
  }
}

// Iniciar o servidor
startServer();

// Tratamento de erros não capturados
process.on('uncaughtException', (error) => {
  console.error('Erro não capturado:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Rejeição não tratada em:', promise, 'motivo:', reason);
  process.exit(1);
});
