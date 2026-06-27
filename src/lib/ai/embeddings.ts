import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { TaskType } from "@google/generative-ai";

const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY || "";

export const embeddings = new GoogleGenerativeAIEmbeddings({
  apiKey: apiKey,
  modelName: "models/gemini-embedding-001",
  taskType: TaskType.RETRIEVAL_DOCUMENT,
});

/**
 * Batches text segments and generates embeddings for them to avoid hitting 
 * developer free-tier quota limits. Default batch size is 20.
 */
export async function embedBatch(texts: string[], batchSize = 20): Promise<number[][]> {
  const result: number[][] = [];
  
  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const batchEmbeddings = await embeddings.embedDocuments(batch);
    // Google's gemini-embedding-001 supports Matryoshka Representation Learning (MRL).
    // We slice the 3072-dimensional vector to 768 dimensions to match the Pinecone index.
    const sliced = batchEmbeddings.map(emb => emb.slice(0, 768));
    result.push(...sliced);
  }
  
  return result;
}

/**
 * Embeds a single search query text string.
 */
export async function embedQueryText(text: string): Promise<number[]> {
  const queryEmbed = await embeddings.embedQuery(text);
  // Slice to 768 dimensions to match the Pinecone index
  return queryEmbed.slice(0, 768);
}
