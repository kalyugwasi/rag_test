import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { graph } from "@/lib/rag/graph";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { threadId, query, similarityK } = body;

    if (!threadId || !query) {
      return NextResponse.json({ error: "Missing threadId or query" }, { status: 400 });
    }

    const config = { configurable: { thread_id: threadId } };

    // 1. Reset state query parameters and execution outputs prior to retrieval
    await graph.updateState(config, {
      query,
      retrievedContext: [],
      generation: "",
      similarityK: Number(similarityK) || 3,
      inspectionMode: true,
    });

    // 2. Invoke the graph (it runs retrievalNode and pauses on interruptAfter)
    await graph.invoke(null, config);

    // 3. Extract the updated state
    const currentState = await graph.getState(config);

    // 4. Increment the queries counter in SQLite progress log
    await db.progress.update({
      where: { userId: (session.user as { id: string }).id },
      data: {
        queriesAskedCount: { increment: 1 },
      },
    }).catch((err) => console.error("Query stats log error:", err));

    return NextResponse.json({
      state: currentState.values,
      next: currentState.next,
    });
  } catch (error) {
    const err = error as Error;
    console.error("Query API endpoint error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to execute search query" },
      { status: 500 }
    );
  }
}
