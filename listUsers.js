const { MongoClient } = require('mongodb');

// Configuração do MongoDB
const mongoUri = 'mongodb+srv://CavalcafeDB:74694821@cluster0.8mdozty.mongodb.net/cavalcafedb?retryWrites=true&w=majority&appName=Cluster0';

async function listUsers() {
  const client = new MongoClient(mongoUri, { 
    useNewUrlParser: true, 
    useUnifiedTopology: true 
  });

  try {
    await client.connect();
    console.log('Conectado ao MongoDB Atlas\n');
    
    const db = client.db('cavalcafedb');
    const users = await db.collection('users').find({}).toArray();
    
    console.log('=== USUÁRIOS CADASTRADOS ===\n');
    
    if (users.length === 0) {
      console.log('Nenhum usuário encontrado no banco de dados.\n');
    } else {
      console.log('ID'.padEnd(26) + ' | ' + 'NOME'.padEnd(30) + ' | ' + 'EMAIL'.padEnd(30) + ' | ' + 'CPF');
      console.log('-'.repeat(100));
      
      users.forEach((user) => {
        const id = user._id.toString();
        const name = (user.fullName || user.name || 'Sem nome').substring(0, 28);
        const email = (user.email || 'Sem email').substring(0, 28);
        const cpf = user.cpf || 'Não informado';
        
        console.log(`${id} | ${name.padEnd(30)} | ${email.padEnd(30)} | ${cpf}`);
      });
      
      console.log('\nTotal de usuários:', users.length);
    }
  } catch (error) {
    console.error('\nERRO ao conectar ao MongoDB:');
    console.error(error.message);
  } finally {
    await client.close();
    console.log('\nConexão com o MongoDB encerrada.');
  }
}

// Executa a função principal
listUsers().catch(console.error);
