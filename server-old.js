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

// Configuração do MongoDB
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/cavalcafe';
const client = new MongoClient(mongoUri, { 
  useNewUrlParser: true, 
  useUnifiedTopology: true 
});

let db;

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

// ROTA TEMPORÁRIA - Verifica e corrige o status de verificação do usuário de teste
app.get('/verify-test-user', async (req, res) => {
  try {
    const email = 'vito962194@gmail.com';
    
    // Busca o usuário
    const user = await usersCollection.findOne({ email });
    
    if (!user) {
      return res.status(404).json({ error: 'Usuário de teste não encontrado' });
    }
    
    // Retorna o status atual
    res.json({ 
      email: user.email,
      isVerified: user.isVerified || false,
      hasPassword: !!user.password
    });
  } catch (error) {
    console.error('Erro ao verificar usuário de teste:', error);
    res.status(500).json({ error: 'Erro ao verificar usuário de teste' });
  }
});

// ROTA TEMPORÁRIA - Apenas para testes
app.get('/reset-test-user', async (req, res) => {
  try {
    const email = 'vito962194@gmail.com';
    const newPassword = 'teste123';
    
    // Gera o hash da nova senha
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    // Atualiza a senha do usuário
    const result = await usersCollection.updateOne(
      { email },
      { $set: { password: hashedPassword } }
    );
    
    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Usuário de teste não encontrado' });
    }
    
    res.json({ 
      success: true, 
      message: `Senha do usuário ${email} foi redefinida para: ${newPassword}` 
    });
  } catch (error) {
    console.error('Erro ao redefinir senha de teste:', error);
    res.status(500).json({ error: 'Erro ao redefinir senha de teste' });
  }
});

const mongoURI = process.env.MONGODB_URI;
const client = new MongoClient(mongoURI);

// Variáveis globais para reutilizar a conexão
let usersCollection;
let verificationTokensCollection;
let passwordResetTokensCollection;
let ordersCollection;

// Configuração do transporte de email (você precisará configurar as credenciais reais)
// Para testes, você pode usar serviços como Mailtrap, SendGrid, ou mesmo o Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail',  // Use seu serviço de email preferido
  auth: {
    user: process.env.EMAIL_USER || 'seu-email@gmail.com', // Adicione ao arquivo .env
    pass: process.env.EMAIL_PASS || 'sua-senha-ou-app-password' // Adicione ao arquivo .env
  }
});

// Conectar ao MongoDB
async function connectToMongo() {
  try {
    await client.connect();
    console.log('Conectado ao MongoDB Atlas');
    
    const db = client.db('cavalcafedb'); // Nome do seu banco de dados
    usersCollection = db.collection('users'); // Coleção de usuários
    verificationTokensCollection = db.collection('verification_tokens'); // Coleção para tokens
    passwordResetTokensCollection = db.collection('password_reset_tokens'); // Coleção para tokens de redefinição
    ordersCollection = db.collection('orders'); // Coleção para pedidos
    
    // Criar índice para email único e CPF único
    await usersCollection.createIndex({ email: 1 }, { unique: true });
    await usersCollection.createIndex({ cpf: 1 }, { unique: true });
    
    // Criar índice para token de verificação
    await verificationTokensCollection.createIndex({ token: 1 }, { unique: true });
    await verificationTokensCollection.createIndex({ createdAt: 1 }, { expireAfterSeconds: 86400 }); // Expira após 24 horas
    
    // Criar índice para token de redefinição de senha
    await passwordResetTokensCollection.createIndex({ token: 1 }, { unique: true });
    await passwordResetTokensCollection.createIndex({ createdAt: 1 }, { expireAfterSeconds: 3600 }); // Expira após 1 hora
    
    // Criar índices para a coleção de pedidos
    await ordersCollection.createIndex({ userId: 1 });
    await ordersCollection.createIndex({ orderNumber: 1 }, { unique: true });
    await ordersCollection.createIndex({ status: 1 });
    
    return true;
  } catch (error) {
    console.error('Erro ao conectar ao MongoDB:', error);
    return false;
  }
}

// Função para enviar email de verificação
async function sendVerificationEmail(email, token) {
  // URL do frontend onde o usuário pode verificar o email (ajuste conforme necessário)
  const verificationUrl = `http://localhost:5173/verify-email?token=${token}`;
  
  const mailOptions = {
    from: '"CAVALCAFÉ" <noreply@cavalcafe.com>',
    to: email,
    subject: 'Verificação de Email - CAVALCAFÉ',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
        <img src="https://via.placeholder.com/150x50?text=CAVALCAFE" alt="CAVALCAFÉ Logo" style="display: block; margin: 0 auto 20px;">
        <h2 style="color: #6b4226; text-align: center;">Confirme seu Email</h2>
        <p>Olá, obrigado por se cadastrar na CAVALCAFÉ!</p>
        <p>Para ativar sua conta, por favor clique no botão abaixo:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationUrl}" style="background-color: #6b4226; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">Verificar Email</a>
        </div>
        <p>Ou copie e cole este link no seu navegador:</p>
        <p style="word-break: break-all; background-color: #f5f5f5; padding: 10px; border-radius: 3px; font-size: 14px;">${verificationUrl}</p>
        <p style="color: #777; font-size: 12px; margin-top: 30px; text-align: center;">Este link expira em 24 horas. Se você não solicitou essa verificação, por favor ignore este email.</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Email de verificação enviado para: ${email}`);
    return true;
  } catch (error) {
    console.error('Erro ao enviar email:', error);
    return false;
  }
}

// Função para enviar email de redefinição de senha
async function sendPasswordResetEmail(email, token) {
  // URL do frontend onde o usuário pode redefinir a senha
  const resetUrl = `http://localhost:5173/reset-password/confirm?token=${token}`;
  
  const mailOptions = {
    from: '"CAVALCAFÉ" <noreply@cavalcafe.com>',
    to: email,
    subject: 'Redefinição de Senha - CAVALCAFÉ',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
        <img src="https://via.placeholder.com/150x50?text=CAVALCAFE" alt="CAVALCAFÉ Logo" style="display: block; margin: 0 auto 20px;">
        <h2 style="color: #6b4226; text-align: center;">Redefinição de Senha</h2>
        <p>Olá,</p>
        <p>Recebemos uma solicitação para redefinir a senha da sua conta CAVALCAFÉ.</p>
        <p>Para criar uma nova senha, clique no botão abaixo:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background-color: #6b4226; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">Redefinir Senha</a>
        </div>
        <p>Ou copie e cole este link no seu navegador:</p>
        <p style="word-break: break-all; background-color: #f5f5f5; padding: 10px; border-radius: 3px; font-size: 14px;">${resetUrl}</p>
        <p style="color: #777; font-size: 12px; margin-top: 30px; text-align: center;">Este link expira em 1 hora. Se você não solicitou essa redefinição de senha, por favor ignore este email.</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Email de redefinição de senha enviado para: ${email}`);
    return true;
  } catch (error) {
    console.error('Erro ao enviar email de redefinição:', error);
    return false;
  }
}

// Rota de cadastro
app.post('/api/auth/register', async (req, res) => {
  try {
    const { 
      fullName, 
      email, 
      password, 
      cpf, 
      birthDate, 
      gender, 
      address,
      termsAcceptedAt 
    } = req.body;

    // Validações básicas
    if (!fullName || !email || !password || !cpf) {
      return res.status(400).json({ error: 'Campos obrigatórios não preenchidos' });
    }

    // Hash da senha
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Gerar token de verificação
    const verificationToken = crypto.randomBytes(32).toString('hex');
    
    // Cria o documento do usuário
    const user = {
      fullName,
      email,
      password: hashedPassword,
      cpf,
      birthDate,
      gender,
      address,
      termsAcceptedAt,
      isVerified: false, // Indica que o email ainda não foi verificado
      createdAt: new Date()
    };
    
    // Insere o usuário no banco
    const result = await usersCollection.insertOne(user);
    
    // Salva o token de verificação
    await verificationTokensCollection.insertOne({
      userId: result.insertedId,
      email,
      token: verificationToken,
      createdAt: new Date()
    });
    
    // Envia o email de verificação
    await sendVerificationEmail(email, verificationToken);
    
    res.status(201).json({ 
      message: 'Usuário cadastrado com sucesso. Verifique seu email para ativar a conta.',
      userId: result.insertedId 
    });
  } catch (error) {
    console.error('Erro no cadastro:', error);

    // Verificar se é erro de duplicação
    if (error.code === 11000) {
      if (error.keyPattern && error.keyPattern.email) {
        return res.status(400).json({ error: 'Email já está em uso' });
      }
      if (error.keyPattern && error.keyPattern.cpf) {
        return res.status(400).json({ error: 'CPF já cadastrado' });
      }
      return res.status(400).json({ error: 'Dados duplicados' });
    }
    
    res.status(500).json({ error: 'Erro ao cadastrar usuário' });
  }
});

// Rota para verificar o email
app.get('/api/auth/verify-email', async (req, res) => {
  try {
    const { token } = req.query;
    
    if (!token) {
      return res.status(400).json({ error: 'Token não fornecido' });
    }
    
    // Busca o token de verificação
    const tokenDoc = await verificationTokensCollection.findOne({ token });
    if (!tokenDoc) {
      return res.status(400).json({ error: 'Token inválido ou expirado' });
    }
    
    // Atualiza o status de verificação do usuário
    const updateResult = await usersCollection.updateOne(
      { _id: tokenDoc.userId },
      { $set: { isVerified: true } }
    );
    
    if (updateResult.modifiedCount === 0) {
      return res.status(400).json({ error: 'Usuário não encontrado' });
    }
    
    // Remove o token usado
    await verificationTokensCollection.deleteOne({ _id: tokenDoc._id });
    
    // Redireciona para a página de confirmação no frontend
    res.redirect(`http://localhost:5173/email-verified`);
  } catch (error) {
    console.error('Erro na verificação de email:', error);
    res.status(500).json({ error: 'Erro ao verificar email' });
  }
});

// Rota de login
app.post('/api/auth/login', async (req, res) => {
  try {
    console.log('=== NOVA TENTATIVA DE LOGIN ===');
    console.log('Headers recebidos:', JSON.stringify(req.headers, null, 2));
    console.log('Corpo da requisição recebido:', JSON.stringify({
      ...req.body,
      password: req.body.password ? '***' : undefined
    }, null, 2));
    
    const { email, password } = req.body;
    
    if (!email || !password) {
      console.log('Erro: Email ou senha não fornecidos');
      return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }
    
    console.log(`Buscando usuário com email: ${email}`);
    // Busca o usuário pelo email
    const user = await usersCollection.findOne({ email });
    
    // Verifica se o usuário existe
    if (!user) {
      console.log('Erro: Nenhum usuário encontrado com este email');
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }
    
    console.log('Usuário encontrado no banco de dados:', {
      id: user._id,
      email: user.email,
      isVerified: user.isVerified,
      hasPassword: !!user.password
    });
    
    // Verifica se o email foi confirmado
    if (!user.isVerified) {
      console.log('Erro: Email não verificado');
      return res.status(403).json({ 
        error: 'Email não verificado', 
        needsVerification: true 
      });
    }
    
    // Compara a senha
    console.log('Iniciando comparação de senhas...');
    console.log('Senha fornecida (hash):', password ? '***' : 'undefined');
    console.log('Hash armazenado no banco:', user.password ? '***' : 'undefined');
    
    try {
      const isPasswordValid = await bcrypt.compare(password, user.password);
      console.log('Resultado da comparação de senhas:', isPasswordValid);
      
      if (!isPasswordValid) {
        console.log('Erro: Senha inválida');
        return res.status(401).json({ error: 'Credenciais inválidas' });
      }
    } catch (compareError) {
      console.error('Erro ao comparar senhas:', compareError);
      return res.status(500).json({ error: 'Erro ao processar a autenticação' });
    }
    
    // Cria objeto de resposta sem a senha
    const userResponse = {
      id: user._id,
      email: user.email,
      fullName: user.fullName,
      isVerified: user.isVerified
    };
    
    // Gera o token JWT
    const token = generateToken(user);
    
    // Retorna os dados do usuário e o token JWT
    res.status(200).json({ 
      user: userResponse,
      token: token
    });
  } catch (error) {
    console.error('Erro ao fazer login:', error);
    res.status(500).json({ error: 'Erro ao processar login' });
  }
});

// Rota para reenviar email de verificação
app.post('/api/auth/resend-verification', async (req, res) => {
  try {
    const { email } = req.body;
    
    // Verifica se o usuário existe
    const user = await usersCollection.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Email não encontrado' });
    }
    
    // Se o usuário já está verificado
    if (user.isVerified) {
      return res.status(400).json({ error: 'Este email já foi verificado' });
    }
    
    // Remove tokens antigos para este usuário
    await verificationTokensCollection.deleteMany({ userId: user._id });
    
    // Gera um novo token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    
    // Salva o novo token
    await verificationTokensCollection.insertOne({
      userId: user._id,
      email,
      token: verificationToken,
      createdAt: new Date()
    });
    
    // Envia o email de verificação
    await sendVerificationEmail(email, verificationToken);
    
    res.json({ message: 'Email de verificação reenviado com sucesso' });
  } catch (error) {
    console.error('Erro ao reenviar email:', error);
    res.status(500).json({ error: 'Erro ao reenviar email de verificação' });
  }
});

// Rota para solicitar redefinição de senha
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email é obrigatório' });
    }
    
    // Verifica se o usuário existe
    const user = await usersCollection.findOne({ email });
    if (!user) {
      // Por segurança, não informamos que o email não existe
      return res.status(200).json({ message: 'Se o email estiver cadastrado, um link de redefinição será enviado.' });
    }
    
    // Remove tokens antigos para este usuário
    await passwordResetTokensCollection.deleteMany({ userId: user._id });
    
    // Gera um novo token
    const resetToken = crypto.randomBytes(32).toString('hex');
    
    // Salva o token de redefinição
    await passwordResetTokensCollection.insertOne({
      userId: user._id,
      email,
      token: resetToken,
      createdAt: new Date()
    });
    
    // Envia o email com o link para redefinição
    await sendPasswordResetEmail(email, resetToken);
    
    res.status(200).json({ message: 'Link de redefinição de senha enviado com sucesso' });
  } catch (error) {
    console.error('Erro ao solicitar redefinição de senha:', error);
    res.status(500).json({ error: 'Erro ao processar a solicitação' });
  }
});

// Rota para verificar token de redefinição de senha
app.get('/api/auth/reset-password', async (req, res) => {
  try {
    const { token } = req.query;
    
    if (!token) {
      return res.status(400).json({ error: 'Token não fornecido' });
    }
    
    // Busca o token no banco
    const tokenDoc = await passwordResetTokensCollection.findOne({ token });
    if (!tokenDoc) {
      return res.status(400).json({ error: 'Token inválido ou expirado' });
    }
    
    // Token válido, retornamos apenas uma confirmação
    res.status(200).json({ valid: true });
  } catch (error) {
    console.error('Erro ao verificar token:', error);
    res.status(500).json({ error: 'Erro ao verificar token' });
  }
});

// Middleware para autenticação
const authenticateUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({ error: 'Token de autenticação não fornecido' });
    }
    
    // Formato esperado: "Bearer <token>"
    const token = authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'Token de autenticação inválido' });
    }
    
    // Em uma aplicação real, aqui seria feita a validação do token JWT
    // Para este exemplo, vamos apenas verificar se o token é um ID de usuário válido
    const user = await usersCollection.findOne({ _id: token });
    
    if (!user) {
      return res.status(401).json({ error: 'Usuário não autenticado' });
    }
    
    // Adiciona o usuário à requisição para uso nas rotas
    req.user = {
      id: user._id.toString(),
      email: user.email,
      fullName: user.fullName
    };
    
    next();
  } catch (error) {
    console.error('Erro na autenticação:', error);
    return res.status(500).json({ error: 'Erro ao autenticar usuário' });
  }
};

// Rota para criar um novo pedido
app.post('/api/orders', authenticateUser, async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod, total } = req.body;
    
    // Validação básica
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Itens do pedido são obrigatórios' });
    }
    
    if (!shippingAddress || !paymentMethod || !total) {
      return res.status(400).json({ error: 'Endereço, método de pagamento e total são obrigatórios' });
    }
    
    // Gerar número do pedido (exemplo: PED + timestamp + 4 dígitos aleatórios)
    const orderNumber = 'PED' + Date.now() + Math.floor(1000 + Math.random() * 9000);
    
    // Criar objeto do pedido
    const order = {
      orderNumber,
      userId: req.user.id,
      items: items.map(item => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image
      })),
      shippingAddress,
      paymentMethod,
      total,
      status: 'Pendente',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    // Inserir o pedido no banco de dados
    const result = await ordersCollection.insertOne(order);
    
    // Retornar o pedido criado com o ID gerado
    res.status(201).json({
      ...order,
      _id: result.insertedId
    });
  } catch (error) {
    console.error('Erro ao criar pedido:', error);
    res.status(500).json({ error: 'Erro ao processar pedido' });
  }
});

// Rota para listar pedidos do usuário
app.get('/api/orders', authenticateUser, async (req, res) => {
  try {
    // Buscar pedidos do usuário ordenados por data de criação (mais recentes primeiro)
    const userOrders = await ordersCollection.find({ 
      userId: req.user.id 
    }).sort({ createdAt: -1 }).toArray();
    
    // Formatar a resposta
    const formattedOrders = userOrders.map(order => ({
      id: order._id,
      orderNumber: order.orderNumber,
      date: order.createdAt.toLocaleDateString('pt-BR'),
      status: order.status,
      items: order.items.length,
      total: order.total,
      paymentMethod: order.paymentMethod
    }));
    
    res.status(200).json(formattedOrders);
  } catch (error) {
    console.error('Erro ao buscar pedidos:', error);
    res.status(500).json({ error: 'Erro ao buscar pedidos' });
  }
});

// Rota para obter detalhes de um pedido específico
app.get('/api/orders/:orderId', authenticateUser, async (req, res) => {
  try {
    const { orderId } = req.params;
    
    // Validar o ID do pedido
    if (!orderId) {
      return res.status(400).json({ error: 'ID do pedido não fornecido' });
    }
    
    // Buscar o pedido pelo ID e verificar se pertence ao usuário
    const order = await ordersCollection.findOne({ 
      _id: orderId,
      userId: req.user.id 
    });
    
    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }
    
    // Formatar a resposta
    const response = {
      id: order._id,
      orderNumber: order.orderNumber,
      date: order.createdAt.toLocaleDateString('pt-BR'),
      status: order.status,
      items: order.items,
      shippingAddress: order.shippingAddress,
      paymentMethod: order.paymentMethod,
      total: order.total,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt
    };
    
    res.status(200).json(response);
  } catch (error) {
    console.error('Erro ao buscar detalhes do pedido:', error);
    res.status(500).json({ error: 'Erro ao buscar detalhes do pedido' });
  }
});

// Rota para atualizar a senha
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;
    
    if (!token || !password) {
      return res.status(400).json({ error: 'Token e nova senha são obrigatórios' });
    }
    
    // Busca o token no banco
    const tokenDoc = await passwordResetTokensCollection.findOne({ token });
    if (!tokenDoc) {
      return res.status(400).json({ error: 'Token inválido ou expirado' });
    }
    
    // Hash da nova senha
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Atualiza a senha do usuário
    const updateResult = await usersCollection.updateOne(
      { _id: tokenDoc.userId },
      { $set: { password: hashedPassword } }
    );
    
    if (updateResult.modifiedCount === 0) {
      return res.status(400).json({ error: 'Usuário não encontrado' });
    }
    
    // Remove o token usado
    await passwordResetTokensCollection.deleteOne({ _id: tokenDoc._id });
    
    res.status(200).json({ message: 'Senha atualizada com sucesso' });
  } catch (error) {
    console.error('Erro ao redefinir senha:', error);
    res.status(500).json({ error: 'Erro ao redefinir senha' });
  }
});

// Iniciar o servidor após conectar ao MongoDB
connectToMongo().then(connected => {
  if (connected) {
    app.listen(5000, () => console.log('Servidor rodando na porta 5000'));
  } else {
    console.error('Não foi possível iniciar o servidor devido a falha na conexão com MongoDB');
  }
});

// Garantir que a conexão seja fechada ao encerrar
process.on('SIGINT', async () => {
  await client.close();
  console.log('Conexão com MongoDB fechada');
  process.exit(0);
});