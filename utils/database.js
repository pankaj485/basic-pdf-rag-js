import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { QdrantClient } from "@qdrant/js-client-rest";
import { indexPdfFile } from "../indexing.js";

const qdrantClient = new QdrantClient({ host: "localhost", port: 6333 });
const qdrantCollection = "genai_cc_test_collection_1";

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

const vectorizeChunks = async () => {
  const pdfChunks = await indexPdfFile();
  const embeddings = new OpenAIEmbeddings({ model: "text-embedding-3-small" });

  const vectorStore = await QdrantVectorStore.fromExistingCollection(
    embeddings,
    { url: "http://localhost:6333", collectionName: qdrantCollection },
  );

  console.log("processing vector chunks");

  await vectorStore.addDocuments(pdfChunks);
  console.log("finished processing vector chunks");
};

export { qdrantCollection, initializeQdrantDB, qdrantClient, vectorizeChunks };
