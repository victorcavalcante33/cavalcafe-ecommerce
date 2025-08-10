// Validação de variáveis de ambiente
const env = process.env.NODE_ENV || 'development';

console.log(`🔍 Verificando variáveis de ambiente para o ambiente: ${env}`);

// Configurações base necessárias para todos os ambientes
const baseRequiredVars = [
  'NODE_ENV',
  'MONGODB_URI',
  'JWT_SECRET',
  'FRONTEND_URL'
];

// Configurações específicas por ambiente
const envSpecificVars = {
  development: [
    'EMAIL_USER',
    'EMAIL_PASS'
  ],
  production: [
    'EMAIL_USER',
    'EMAIL_PASS',
    'SESSION_SECRET'
  ]
};

// Combina as variáveis necessárias
const requiredVars = [
  ...baseRequiredVars,
  ...(envSpecificVars[env] || [])
];

// Remove duplicatas
const uniqueRequiredVars = [...new Set(requiredVars)];

// Verifica variáveis ausentes
const missingVars = uniqueRequiredVars.filter(varName => {
  // Verifica se a variável está definida e não está vazia
  return !process.env[varName] || process.env[varName].trim() === '';
});

if (missingVars.length > 0) {
  console.error('❌ Erro: As seguintes variáveis de ambiente são obrigatórias, mas não foram definidas:');
  missingVars.forEach(varName => console.error(`- ${varName}`));
  
  if (env === 'production') {
    console.error('\nPara ambiente de produção, certifique-se de configurar todas as variáveis necessárias no servidor.');
  } else {
    console.error('\nPor favor, verifique seu arquivo .env e certifique-se de que todas as variáveis necessárias estão definidas.');
    console.error('Você pode usar os arquivos .env.example e .env.development como referência.');
  }
  
  process.exit(1);
}

// Verificações adicionais para produção
if (env === 'production') {
  const warnings = [];
  
  // Verifica se está usando um JWT secreto padrão
  if (process.env.JWT_SECRET === 'sua_chave_secreta_muito_segura') {
    warnings.push('Você está usando um valor padrão para JWT_SECRET. Isso é inseguro para produção!');
  }
  
  // Verifica se está usando um banco de dados local em produção
  if (process.env.MONGODB_URI && process.env.MONGODB_URI.includes('localhost')) {
    warnings.push('Você está apontando para um banco de dados local em produção. Isso não é recomendado!');
  }
  
  if (warnings.length > 0) {
    console.warn('\n⚠️  Avisos de configuração de produção:');
    warnings.forEach(warning => console.warn(`- ${warning}`));
  }
}

console.log('✅ Todas as variáveis de ambiente necessárias estão definidas.');

// Exibe um resumo das configurações (sem valores sensíveis)
console.log('\n🔧 Configurações do ambiente:');
const sensitiveVars = ['PASSWORD', 'SECRET', 'KEY', 'TOKEN'];

Object.entries(process.env)
  .filter(([key]) => uniqueRequiredVars.includes(key))
  .forEach(([key, value]) => {
    const isSensitive = sensitiveVars.some(sensitiveKey => 
      key.toUpperCase().includes(sensitiveKey)
    );
    
    const displayValue = isSensitive 
      ? '*'.repeat(8) 
      : value;
      
    console.log(`${key}=${displayValue}${isSensitive ? ' (valor sensível)' : ''}`);
  });
