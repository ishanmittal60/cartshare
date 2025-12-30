const { clearCollections, dropTestDB } = require('./mongo');

jest.setTimeout(30000);

afterEach(async () => {
  try {
    await clearCollections();
  } catch (error) {
    // ignore cleanup errors when DB is not initialized
  }
});

afterAll(async () => {
  await dropTestDB();
});
