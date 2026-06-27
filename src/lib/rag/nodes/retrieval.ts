import { GraphState, RetrievedChunk } from "../state";
import { embedQueryText } from "@/lib/ai/embeddings";
import { similaritySearch } from "@/lib/db/pinecone";

export async function retrievalNode(state: GraphState) {
  const { query, similarityK, documentId } = state;

  if (!query) {
    throw new Error("No search query provided for retrieval.");
  }

  // 1. Embed user query text
  const queryVector = await embedQueryText(query);

  // 2. Query Pinecone database for similarity matching
  // Apply a filter on documentId to restrict matches to the active document
  const filter = documentId ? { documentId: { $eq: documentId } } : undefined;
  const matches = await similaritySearch(queryVector, similarityK ?? 3, filter);

  // 3. Map matches to context array
  const retrievedContext: RetrievedChunk[] = matches.map((match) => ({
    text: match.metadata?.text ?? "",
    similarity: match.score ?? 0,
  }));

  // 4. Update the state
  return {
    queryVector,
    retrievedContext,
    currentStep: "retrieval",
  };
}
