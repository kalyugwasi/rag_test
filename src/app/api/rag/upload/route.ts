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

    const formData = await req.formData();
    const file = formData.get("file") as File;
    const chunkSize = Number(formData.get("chunkSize") || 500);
    const chunkOverlap = Number(formData.get("chunkOverlap") || 50);

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const text = await file.text();
    const documentId = crypto.randomUUID();
    const threadId = documentId; // Using doc ID as thread ID for session tracking

    // 1. Configure initial workflow state parameters
    const initialState = {
      userId: (session.user as { id: string }).id,
      documentId,
      fileName: file.name,
      rawText: text,
      chunkSize,
      chunkOverlap,
      inspectionMode: true,
      currentStep: "init",
    };

    // 2. Start the graph (it runs ingestionNode and pauses on interrupt)
    const config = { configurable: { thread_id: threadId } };
    await graph.invoke(initialState, config);

    // 3. Extract the paused state values
    const currentState = await graph.getState(config);

    // 4. Update Relational database metrics for User Profile
    await db.progress.update({
      where: { userId: (session.user as { id: string }).id },
      data: {
        docsUploadedCount: { increment: 1 },
      },
    }).catch((err) => console.error("Upload stats log error:", err));

    return NextResponse.json({
      threadId,
      documentId,
      state: currentState.values,
      next: currentState.next,
    });
  } catch (error) {
    const err = error as Error;
    console.error("Upload API endpoint error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to process and vectorize document" },
      { status: 500 }
    );
  }
}
