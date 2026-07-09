import { config } from "dotenv";
import { initializeQdrantDB, vectorizeChunks } from "./utils/database.js";
import { queryUserInput } from "./retriever.js";

config();

initializeQdrantDB();

vectorizeChunks();

queryUserInput("how to implement file uploading API?");
