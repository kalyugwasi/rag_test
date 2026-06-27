import { GraphState } from "../state";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { embedBatch } from "@/lib/ai/embeddings";
import { upsertVectors } from "@/lib/db/pinecone";

export async function ingestionNode(state: GraphState) {
  const { rawText, documentId, fileName, chunkSize, chunkOverlap, userId } = state;

  if (!rawText) {
    throw new Error("No raw text provided for ingestion.");
  }
  if (!documentId) {
    throw new Error("No document ID provided for ingestion.");
  }

  // 1. Segment text into chunks
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: chunkSize ?? 500,
    chunkOverlap: chunkOverlap ?? 50,
  });

  const chunks = await splitter.splitText(rawText);

  if (chunks.length === 0) {
    throw new Error("Text splitting produced no chunks.");
  }

  // 2. Vectorize chunks using Gemini embedding model
  const embeddingsList = await embedBatch(chunks);

  // 3. Upsert formatted records to Pinecone
  const pineconeRecords = chunks.map((chunk, idx) => ({
    id: `${documentId}_chunk_${idx}`,
    values: embeddingsList[idx],
    metadata: {
      text: chunk,
      documentId,
      fileName: fileName ?? "unknown",
      userId: userId ?? "anonymous",
      chunkIndex: idx,
    },
  }));

  await upsertVectors(pineconeRecords);

  // 4. Update the graph state
  return {
    chunks,
    embeddings: embeddingsList,
    currentStep: "ingestion",
  };
}
