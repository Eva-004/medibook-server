import { MongoClient, Db } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI!);

export const db: Db = client.db(process.env.DB_NAME || "medibook");

const connectDB = async () => {
  try {
    await client.connect();

    await db.command({ ping: 1 });

    console.log("MongoDB Atlas Connected Successfully");
  } catch (error) {
    console.error("MongoDB Connection Failed:", error);
    process.exit(1);
  }
};

export { client };

export default connectDB;