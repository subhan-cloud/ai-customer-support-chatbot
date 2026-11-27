import connectDB from "@/lib/mongodb";
import DocumentChunk from "@/models/DocumentChunk";
import { generateEmbedding } from "@/lib/embeddings";

export async function retrieveRelevantChunks(question) {
    await connectDB();

    // Generate embedding for user's question
    const queryEmbedding = await generateEmbedding(question);

    // Search for similar chunks
    const relevantChunks = await DocumentChunk.aggregate([
        {
            $vectorSearch: {
                index: "vector_index",
                path: "embedding",
                queryVector: queryEmbedding,
                numCandidates: 100,
                limit: 5,
            },
        },
        {
    $project: {
        _id: 1,
        documentId: 1,
        text: 1,
        score: {
            $meta: "vectorSearchScore",
        },
    },
},
        {
    $match: {
        score: { $gte: 0.60 },
    },
},
    ]);

    return relevantChunks;
}