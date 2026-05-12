import path from "path";
import { pathToFileURL } from "url";

export async function extractTextFromPdf(buffer: Buffer): Promise<{ text: string; pages: number }> {
  const { getDocument, GlobalWorkerOptions } = await import(
    "pdfjs-dist/legacy/build/pdf.mjs"
  );

  const workerPath = path.join(
    process.cwd(),
    "node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs"
  );
  GlobalWorkerOptions.workerSrc = pathToFileURL(workerPath).href;

  const loadingTask = getDocument({
    data: new Uint8Array(buffer),
    disableFontFace: true,
    disableRange: true,
    disableStream: true,
  });

  const doc = await loadingTask.promise;
  const pages = doc.numPages;
  const texts: string[] = [];

  for (let i = 1; i <= pages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items
      .filter((item: any) => item.str)
      .map((item: any) => item.str);
    texts.push(strings.join(" "));
    page.cleanup();
  }

  doc.destroy();
  return { text: texts.join("\n\n"), pages };
}
