
import { MongoClient, Db } from "mongodb";

const uri = process.env.MONGODB_URI!;

const globalForMongo = globalThis as typeof globalThis & {
    mongoClientPromise?: Promise<MongoClient>;
};

const client = new MongoClient(uri);

const clientPromise =
    globalForMongo.mongoClientPromise ?? client.connect();

globalForMongo.mongoClientPromise = clientPromise;

export const db: Db = client.db(process.env.DB_NAME || "medibook");

export { client };

const connectDB = async () => {
    try {
        await clientPromise;
        await db.command({ ping: 1 });

        console.log("MongoDB Atlas Connected Successfully");
    } catch (error) {
        console.error("MongoDB Connection Failed:", error);
        throw error;
    }
};

export default connectDB;
