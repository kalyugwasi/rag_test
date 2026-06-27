import { GraphState } from "../state";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

export async function generationNode(state: GraphState) {
  const { query, retrievedContext } = state;

  if (!query) {
    throw new Error("No query provided for response generation.");
  }

  // 1. Format the retrieved context into a single readable string block
  const contextBlock = retrievedContext && retrievedContext.length > 0
    ? retrievedContext
        .map((chunk, idx) => `[Chunk #${idx + 1} | Match Score: ${(chunk.similarity * 100).toFixed(1)}%]\n${chunk.text}`)
        .join("\n\n")
    : "No retrieved context found. Answer using general knowledge but note that context was missing.";

  // 2. Build system context and student prompt
  const systemPrompt = "You are an educational RAG assistant. Answer the user query using ONLY the provided retrieved context. Be concise, direct, and refer back to context segments to ground your answers.";
  
  const userPrompt = `Retrieved Context Chunks:
--------------------------------------------------
${contextBlock}
--------------------------------------------------

User Query: ${query}

Helpful Answer:`;

  // 3. Initialize Gemini 2.5 Flash chat model
  const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY || "";
  const model = new ChatGoogleGenerativeAI({
    apiKey: apiKey,
    model: "gemini-2.5-flash",
    temperature: 0,
  });

  // 4. Single generation pass
  const response = await model.invoke([
    new SystemMessage(systemPrompt),
    new HumanMessage(userPrompt),
  ]);

  const generationText = typeof response.content === "string" 
    ? response.content 
    : JSON.stringify(response.content);

  // 5. Update graph state
  return {
    generation: generationText,
    currentStep: "generation",
  };
}
