import { config } from "dotenv";
import { queryUserInput } from "./retriever.js";
import { initializeQdrantDB } from "./utils/database.js";
import { vectorizeChunks } from "./utils/indexing.js";

config();

initializeQdrantDB();
vectorizeChunks();

queryUserInput("how to implement file uploading API?");
