
require("dotenv").config();

const { MongoClient } = require("mongodb");

async function testConnection() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes("YOUR_NEW_PASSWORD") ||
      uri.includes("YOUR_USERNAME") ||
      uri.includes("YOUR_CLUSTER_HOST")) {
    console.error("Please check MONGODB_URI in the backend .env file.");
    process.exitCode = 1;
    return;
  }

  const client = new MongoClient(uri);

  try {
    await client.connect();

    const db = client.db("transport_db");
    await db.command({ ping: 1 });

    console.log("MongoDB connected successfully!");
    console.log("Database: transport_db");

    const collections = await db
      .listCollections({}, { nameOnly: true })
      .toArray();

    console.log(
      "Collections:",
      collections.map((item) => item.name)
    );
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

testConnection();
