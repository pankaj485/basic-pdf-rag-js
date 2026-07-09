import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { fetchPdf } from "./utils/file-download.js";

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

export { indexPdfFile };
