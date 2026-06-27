import { StateGraph, MemorySaver } from "@langchain/langgraph";
import { GraphAnnotation, GraphState } from "./state";
import { ingestionNode } from "./nodes/ingestion";
import { retrievalNode } from "./nodes/retrieval";
import { generationNode } from "./nodes/generation";
import { supervisorNode } from "./nodes/supervisor";

// 1. In-memory checkpointer singleton to save session steps
export const memoryCheckpointer = new MemorySaver();

// 2. Define the conditional routing logic of the supervisor
function routeNext(state: GraphState): "ingestion" | "retrieval" | "generation" | "__end__" {
  // Route to ingestion if text is uploaded but not parsed into chunks
  if (state.rawText && (!state.chunks || state.chunks.length === 0)) {
    return "ingestion";
  }

  // Route to retrieval if search query exists but Pinecone lookup hasn't run
  if (state.query && (!state.retrievedContext || state.retrievedContext.length === 0)) {
    return "retrieval";
  }

  // Route to generation if query and similarity chunks exist but response is empty
  if (state.query && state.retrievedContext && state.retrievedContext.length > 0 && !state.generation) {
    return "generation";
  }

  // Otherwise conclude pipeline
  return "__end__";
}

// 3. Instantiate StateGraph and register node workers
const workflow = new StateGraph(GraphAnnotation)
  .addNode("supervisor", supervisorNode)
  .addNode("ingestion", ingestionNode)
  .addNode("retrieval", retrievalNode)
  .addNode("generate", generationNode);

// 4. Add execution flow transitions
workflow.addEdge("__start__", "supervisor");

workflow.addConditionalEdges("supervisor", routeNext, {
  ingestion: "ingestion",
  retrieval: "retrieval",
  generation: "generate",
  __end__: "__end__",
});

// Loop back workers to the supervisor router for state re-routing evaluations
workflow.addEdge("ingestion", "supervisor");
workflow.addEdge("retrieval", "supervisor");
workflow.addEdge("generate", "supervisor");

// 5. Compile graph with checkpoints and step interruptions
export const graph = workflow.compile({
  checkpointer: memoryCheckpointer,
  interruptAfter: ["ingestion", "retrieval", "generate"],
});
export type RAGGraphType = typeof graph;
