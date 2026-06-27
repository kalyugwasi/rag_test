import { Pinecone, RecordMetadata } from "@pinecone-database/pinecone";

const apiKey = process.env.PINECONE_API_KEY || "";
const indexName = process.env.PINECONE_INDEX_NAME || "";

let pineconeClient: Pinecone | null = null;

export function getPineconeClient(): Pinecone {
  if (!pineconeClient) {
    pineconeClient = new Pinecone({ apiKey });
  }
  return pineconeClient;
}

export function getVectorIndex() {
  const pc = getPineconeClient();
  if (!indexName) {
    throw new Error("PINECONE_INDEX_NAME environment variable is not defined.");
  }
  return pc.index(indexName);
}

export async function upsertVectors(
  vectors: Array<{ id: string; values: number[]; metadata?: RecordMetadata }>
) {
  const index = getVectorIndex();
  const batchSize = 100;
  for (let i = 0; i < vectors.length; i += batchSize) {
    const batch = vectors.slice(i, i + batchSize);
    await index.upsert({ records: batch });
  }
}

export interface PineconeMatch {
  id: string;
  score?: number;
  metadata?: {
    text?: string;
    documentId?: string;
    fileName?: string;
  } & RecordMetadata;
}

export async function similaritySearch(
  vector: number[],
  topK: number,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  filter?: Record<string, any>
): Promise<PineconeMatch[]> {
  const index = getVectorIndex();
  
  const queryRequest = {
    vector,
    topK,
    includeMetadata: true,
    filter,
  };
  
  const response = await index.query(queryRequest);
  return (response.matches || []) as PineconeMatch[];
}
