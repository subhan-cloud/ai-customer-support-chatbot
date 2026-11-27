import { retrieveRelevantChunks } from "@/lib/rag";

export async function POST(request) {
  try {
    const body = await request.json();

    const question = body.question;
    
    // Retrieve relevant document chunks
const relevantChunks = await retrieveRelevantChunks(question);

return Response.json({
  question,
  totalResults: relevantChunks.length,
  results: relevantChunks.map((chunk) => ({
    _id: chunk._id,
    text: chunk.text,
    score: chunk.score,
})),
});
  } catch (error) {
    console.error("RAG test error:", error);

    return Response.json(
      { error: "Failed to retrieve relevant chunks" },
      { status: 500 }
    );
  }
}