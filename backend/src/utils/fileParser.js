import fs from "fs";
import pdf from "pdf-parse";

export const extractText = async (filePath, mimeType) => {
  if (mimeType === "application/pdf") {
    const buf = fs.readFileSync(filePath);
    const data = await pdf(buf);
    return data.text;
  }

  if (mimeType === "text/plain") {
    return fs.readFileSync(filePath, "utf-8");
  }

  if (mimeType === "text/markdown" || filePath.endsWith(".md")) {
    return fs.readFileSync(filePath, "utf-8");
  }

  throw new Error("Unsupported file type");
};
