import { QdrantClient } from "@qdrant/js-client-rest";

const qdrantClient = new QdrantClient({ host: "localhost", port: 6333 });

const initializeQdrantDB = async () => {
  const dbName = "genai_cc_test_collection_1";

  const { exists } = await qdrantClient.collectionExists(dbName);

  if (!exists) {
    console.log(`db ${dbName} doesn't exist. creating it`);
    await qdrantClient.createCollection(dbName, {
      vectors: { size: 4, distance: "Dot" },
    });

    console.log(`db ${dbName} created`);
  } else {
    console.log(`db ${dbName} exists. ready to move ahead`);
  }
};

export { initializeQdrantDB, qdrantClient };
