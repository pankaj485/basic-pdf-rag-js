import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { fetchPdf } from "./utils/file-download.js";

const indexPdfFile = async () => {
  const pdfUrl =
    "https://www.anuragkapur.com/assets/blog/programming/node/PDF-Guide-Node-Andrew-Mead-v3.pdf";
  const pdfPath = await fetchPdf(pdfUrl);

  const loader = new PDFLoader(pdfPath);
  const docs = await loader.load();

  console.log(`Finished indexing ${pdfUrl}`);

  return docs;
};

export { indexPdfFile };
