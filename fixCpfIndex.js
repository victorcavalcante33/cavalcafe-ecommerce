const { MongoClient } = require('mongodb');
require('dotenv').config();

async function fixCpfIndex() {
  const client = new MongoClient(process.env.MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db();
    
    console.log('Removendo índice único do campo CPF...');
    await db.collection('users').dropIndex('cpf_1');
    
    console.log('Índice removido com sucesso!');
    
    // Listar índices atualizados para verificação
    const indexes = await db.collection('users').indexes();
    console.log('\nÍndices atuais da coleção users:');
    console.log(JSON.stringify(indexes, null, 2));
    
  } catch (error) {
    console.error('Erro ao remover índice:', error);
  } finally {
    await client.close();
  }
}

fixCpfIndex();
