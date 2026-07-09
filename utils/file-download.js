import fs from "node:fs/promises";
import path from "node:path";

const DEST_DIR = path.join(process.cwd(), "../", "public", "files");

const fetchPdf = async (url) => {
  await fs.mkdir(DEST_DIR, { recursive: true });

  const fileName = path.basename(new URL(url).pathname);
  const destPath = path.join(DEST_DIR, fileName);

  const alreadyExists = await fs
    .access(destPath)
    .then(() => true)
    .catch(() => false);

  if (alreadyExists) {
    console.log(`"${fileName}" is present and will be used to chunk`);
    return destPath;
  }

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Failed to download file: ${response.status} ${response.statusText}`,
    );
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  await fs.writeFile(destPath, buffer);

  console.log(`"${fileName}" is downloaded to "${destPath}"`);

  return destPath;
};

export { fetchPdf };
