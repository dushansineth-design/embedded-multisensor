import mongoose from "mongoose";
import fs from "fs";

const env = fs.readFileSync(".env.local", "utf-8");
const uriMatch = env.match(/MONGODB_URI=(.*)/);
const uri = uriMatch ? uriMatch[1].trim() : "";

console.log("Testing connection to:", uri.replace(/:([^:@]+)@/, ":****@")); // hide password

async function run() {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log("Successfully connected to MongoDB!");
    process.exit(0);
  } catch (err) {
    console.error("Connection failed:", err.message);
    process.exit(1);
  }
}

run();
