const { MongoClient } = require("mongodb");

let client = null;
let dbInstance = null;

async function connectToDatabase() {
  if (dbInstance) {
    return dbInstance;
  }

  const uri = process.env.MONGODB_URI;
  const dbName = process.env.DATABASE_NAME;

  if (!uri || !dbName) {
    throw new Error("Missing required database environment variables.");
  }

  client = new MongoClient(uri);
  await client.connect();
  dbInstance = client.db(dbName);
  return dbInstance;
}

function getCollection() {
  if (!dbInstance) {
    throw new Error("Database has not been initialized.");
  }
  const collectionName = process.env.COLLECTION_NAME || "students";
  return dbInstance.collection(collectionName);
}

async function isDatabaseReachable() {
  try {
    if (!client) {
      await connectToDatabase();
    }
    await client.db("admin").command({ ping: 1 });
    return true;
  } catch {
    return false;
  }
}

module.exports = {
  connectToDatabase,
  getCollection,
  isDatabaseReachable
};
