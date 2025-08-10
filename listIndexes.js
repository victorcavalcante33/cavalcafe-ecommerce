const { MongoClient } = require('mongodb');
require('dotenv').config();

async function listIndexes() {
  const client = new MongoClient(process.env.MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db();
    const indexes = await db.collection('users').indexes();
    console.log('Índices da coleção users:');
    console.log(JSON.stringify(indexes, null, 2));
  } catch (error) {
    console.error('Erro ao listar índices:', error);
  } finally {
    await client.close();
  }
}

listIndexes();
