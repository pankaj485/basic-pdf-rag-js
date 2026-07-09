import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { fetchPdf } from "./file-download.js";
import { qdrantClient, qdrantCollection } from "./database.js";

const embeddings = new OpenAIEmbeddings({
  model: "text-embedding-3-small",
});

const vectorStore = await QdrantVectorStore.fromExistingCollection(embeddings, {
  url: "http://localhost:6333",
  collectionName: qdrantCollection,
});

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

const indexPdfFile = async () => {
  const pdfUrl =
    "https://www.anuragkapur.com/assets/blog/programming/node/PDF-Guide-Node-Andrew-Mead-v3.pdf";
  const pdfPath = await fetchPdf(pdfUrl);

  const loader = new PDFLoader(pdfPath);
  const docs = await loader.load();

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });
  const chunks = await splitter.splitDocuments(docs);

  console.log(`Finished indexing ${pdfUrl}. Starting embeddings`);

  return chunks;
};

export { indexPdfFile, vectorizeChunks, vectorStore };
