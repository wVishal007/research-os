import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  saveDocument,
  updateDocumentStatus,
  saveDocumentChunks,
} from "@/lib/db/mongodb";
import { extractTextFromPdf } from "@/lib/pdf";
import { chunkText, generateEmbeddingsBatch } from "@/lib/rag/embeddings";

const MAX_FILE_SIZE = 20 * 1024 * 1024;

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = (await getServerSession(authOptions)) as {
      user?: { id?: string };
    } | null;
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file provided" },
        { status: 400 }
      );
    }

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json(
        { success: false, error: "Only PDF files are supported" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: "File size exceeds 20MB limit" },
        { status: 400 }
      );
    }

    const docId = Math.random().toString(36).substring(2, 15);

    await saveDocument({
      id: docId,
      userId,
      name: file.name,
      size: file.size,
      pageCount: 0,
      status: "processing",
    });

    try {
      const buffer = Buffer.from(await file.arrayBuffer());
      const { text, pages } = await extractTextFromPdf(buffer);

      if (!text.trim()) {
        await updateDocumentStatus(docId, "error");
        return NextResponse.json(
          { success: false, error: "Could not extract text from this PDF" },
          { status: 400 }
        );
      }

      const textChunks = chunkText(text, 1000, 200);

      let embeddings: number[][] = [];
      try {
        embeddings = await generateEmbeddingsBatch(
          textChunks.map((c) => c.text)
        );
      } catch (embedError) {
        console.error("Embedding generation failed (non-fatal):", embedError);
      }

      const chunks = textChunks.map((chunk, i) => ({
        documentId: docId,
        userId,
        index: i,
        text: chunk.text,
        pageNumber: 1,
        embedding: embeddings[i] || [],
      }));

      await saveDocumentChunks(chunks);

      await updateDocumentStatus(docId, "ready");

      return NextResponse.json({
        success: true,
        document: {
          id: docId,
          name: file.name,
          pages,
          chunks: chunks.length,
        },
      });
    } catch (processError) {
      console.error("PDF processing error:", processError);
      await updateDocumentStatus(docId, "error");
      return NextResponse.json(
        { success: false, error: `Failed to process PDF: ${processError instanceof Error ? processError.message : "Unknown error"}` },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Document upload error:", error);
    return NextResponse.json(
      { success: false, error: "Upload failed" },
      { status: 500 }
    );
  }
}
