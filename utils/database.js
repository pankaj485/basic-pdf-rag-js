import crypto from "node:crypto";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { QdrantClient } from "@qdrant/js-client-rest";
import { indexPdfFile } from "./indexing.js";
import { config } from "dotenv";

config();

const qdrantClient = new QdrantClient({ host: "localhost", port: 6333 });
const qdrantCollection = "genai_cc_test_collection_1";

const embeddings = new OpenAIEmbeddings({
  model: "text-embedding-3-small",
});
const vectorStore = await QdrantVectorStore.fromExistingCollection(embeddings, {
  url: "http://localhost:6333",
  collectionName: qdrantCollection,
});

const initializeQdrantDB = async () => {
  const { exists } = await qdrantClient.collectionExists(qdrantCollection);

  if (!exists) {
    console.log(`db ${qdrantCollection} doesn't exist. creating it`);
    await qdrantClient.createCollection(qdrantCollection, {
      vectors: { size: 1536, distance: "Cosine" },
    });

    console.log(`db ${qdrantCollection} created`);
  } else {
    console.log(`db ${qdrantCollection} exists. ready to move ahead`);
  }
};

const toPointId = (source, index) => {
  const hash = crypto
    .createHash("sha256")
    .update(`${source}::${index}`)
    .digest("hex");
  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    hash.slice(12, 16),
    hash.slice(16, 20),
    hash.slice(20, 32),
  ].join("-");
};

const isAlreadyVectorized = async (source) => {
  const { count } = await qdrantClient.count(qdrantCollection, {
    filter: { must: [{ key: "metadata.source", match: { value: source } }] },
    exact: true,
  });

  return count > 0;
};

const vectorizeChunks = async () => {
  const pdfChunks = await indexPdfFile();
  if (pdfChunks.length === 0) return;

  const source = pdfChunks[0].metadata.source;

  if (await isAlreadyVectorized(source)) {
    console.log(`"${source}" is already vectorized. skipping`);
    return;
  }

  console.log("processing vector chunks");

  const ids = pdfChunks.map((_, index) => toPointId(source, index));
  await vectorStore.addDocuments(pdfChunks, { ids });

  console.log("finished processing vector chunks");
};

export {
  qdrantCollection,
  initializeQdrantDB,
  qdrantClient,
  vectorizeChunks,
  vectorStore,
};
