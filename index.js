import { config } from "dotenv";
import { initializeQdrantDB, vectorizeChunks } from "./utils/database.js";

config();
initializeQdrantDB();

vectorizeChunks();
