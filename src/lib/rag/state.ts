import { Annotation } from "@langchain/langgraph";

export interface RetrievedChunk {
  text: string;
  similarity: number;
}

export const GraphAnnotation = Annotation.Root({
  userId: Annotation<string>,
  documentId: Annotation<string>,
  fileName: Annotation<string>,
  rawText: Annotation<string>,
  chunks: Annotation<string[]>({
    reducer: (left, right) => right || left,
    default: () => [],
  }),
  embeddings: Annotation<number[][]>({
    reducer: (left, right) => right || left,
    default: () => [],
  }),
  query: Annotation<string>,
  queryVector: Annotation<number[]>({
    reducer: (left, right) => right || left,
    default: () => [],
  }),
  retrievedContext: Annotation<RetrievedChunk[]>({
    reducer: (left, right) => right || left,
    default: () => [],
  }),
  generation: Annotation<string>,
  inspectionMode: Annotation<boolean>({
    reducer: (left, right) => right !== undefined ? right : left,
    default: () => false,
  }),
  currentStep: Annotation<string>,
  chunkSize: Annotation<number>({
    reducer: (left, right) => right || left,
    default: () => 500,
  }),
  chunkOverlap: Annotation<number>({
    reducer: (left, right) => right || left,
    default: () => 50,
  }),
  similarityK: Annotation<number>({
    reducer: (left, right) => right || left,
    default: () => 3,
  }),
});

export type GraphState = typeof GraphAnnotation.State;
