import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDocument, getDocumentChunks } from "@/lib/db/mongodb";
import { generateEmbeddings } from "@/lib/rag/embeddings";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { createFastModel } from "@/lib/model";

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return na === 0 || nb === 0 ? 0 : dot / (Math.sqrt(na) * Math.sqrt(nb));
}

const SYSTEM_TEMPLATE = `You are a helpful research assistant. Answer the user's question based ONLY on the provided document context.

If the context doesn't contain enough information to answer the question, say so honestly. Do not make up information.

When quoting the document, reference the relevant page numbers if available.

Context from the document:
{context}

Question: {question}

Answer concisely and accurately based on the context above.`;

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<Response> {
  try {
    const session = (await getServerSession(authOptions)) as {
      user?: { id?: string };
    } | null;
    if (!session?.user?.id) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      });
    }

    const doc = await getDocument(params.id, session.user.id);
    if (!doc) {
      return new Response(JSON.stringify({ error: "Document not found" }), {
        status: 404,
        headers: { "content-type": "application/json" },
      });
    }

    if (doc.status !== "ready") {
      return new Response(
        JSON.stringify({ error: "Document is still processing" }),
        {
          status: 400,
          headers: { "content-type": "application/json" },
        }
      );
    }

    const { message } = await request.json();
    if (!message || typeof message !== "string") {
      return new Response(JSON.stringify({ error: "Message is required" }), {
        status: 400,
        headers: { "content-type": "application/json" },
      });
    }

    const chunks = await getDocumentChunks(params.id, session.user.id);
    if (chunks.length === 0) {
      return new Response(
        JSON.stringify({ error: "No content found in document" }),
        {
          status: 400,
          headers: { "content-type": "application/json" },
        }
      );
    }

    const queryEmbedding = await generateEmbeddings(message);

    const scored = chunks.map((c) => ({
      text: c.text,
      page: c.pageNumber,
      score: cosineSimilarity(queryEmbedding, c.embedding),
    }));
    scored.sort((a, b) => b.score - a.score);
    const topChunks = scored.slice(0, 5);

    const context = topChunks
      .map(
        (c, i) =>
          `[Chunk ${i + 1}${c.page ? ` (Page ${c.page})` : ""}]:\n${c.text}`
      )
      .join("\n\n");

    const model = createFastModel(0.3);
    const prompt = ChatPromptTemplate.fromTemplate(SYSTEM_TEMPLATE);
    const chain = prompt.pipe(model).pipe(new StringOutputParser());

    const stream = await chain.stream({
      context,
      question: message,
    });

    const encoder = new TextEncoder();

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ text: chunk })}\n\n`)
            );
          }
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: "Stream error" })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "content-type": "text/event-stream",
        "cache-control": "no-cache",
        connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Chat error:", error);
    return new Response(JSON.stringify({ error: "Chat failed" }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
}
