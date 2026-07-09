import { indexPdfFile } from "./indexing.js";
import { initializeQdrantDB } from "./utils/database.js";

initializeQdrantDB();

const pdfChunks = await indexPdfFile();
