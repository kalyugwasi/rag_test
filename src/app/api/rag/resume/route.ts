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
    const { threadId, stateUpdates } = body;

    if (!threadId) {
      return NextResponse.json({ error: "Missing threadId" }, { status: 400 });
    }

    const config = { configurable: { thread_id: threadId } };

    // 1. Apply overrides (like changed chunk settings, similarity value K)
    if (stateUpdates && Object.keys(stateUpdates).length > 0) {
      await graph.updateState(config, stateUpdates);
    }

    // 2. Invoke graph with null to resume execution from active checkpoint
    await graph.invoke(null, config);

    // 3. Extract the updated state
    const currentState = await graph.getState(config);

    // 4. Log step analysis in SQLite
    await db.progress.update({
      where: { userId: (session.user as { id: string }).id },
      data: {
        stepsInspectedCount: { increment: 1 },
      },
    }).catch((err) => console.error("Inspection stats log error:", err));

    return NextResponse.json({
      state: currentState.values,
      next: currentState.next,
    });
  } catch (error) {
    const err = error as Error;
    console.error("Resume API endpoint error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to resume pipeline execution" },
      { status: 500 }
    );
  }
}
