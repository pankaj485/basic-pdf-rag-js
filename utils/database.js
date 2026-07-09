import { QdrantClient } from "@qdrant/js-client-rest";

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

export { initializeQdrantDB, qdrantClient, qdrantCollection };
