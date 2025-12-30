const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongo;

async function initTestDB() {
  if (!mongo) {
    mongo = await MongoMemoryServer.create();
  }
  const uri = mongo.getUri();
  process.env.MONGODB_URI = uri;
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(uri);
  }
}

async function dropTestDB() {
  if (mongo) {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.dropDatabase();
      await mongoose.connection.close();
    }
    await mongo.stop();
    mongo = null;
  }
}

async function clearCollections() {
  if (mongoose.connection.readyState === 0) return;
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
}

module.exports = { initTestDB, dropTestDB, clearCollections };
