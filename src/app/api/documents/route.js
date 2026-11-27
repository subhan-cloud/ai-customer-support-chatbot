import { getData } from "pdf-parse/worker";
import { PDFParse } from "pdf-parse";
import connectDB from "@/lib/mongodb";
import Document from "@/models/Document";
import DocumentChunk from "@/models/DocumentChunk";
import { chunkText } from "@/lib/chunkText";
import { generateEmbedding } from "@/lib/embeddings";
import { verifyAdmin } from "@/lib/adminAuth";

PDFParse.setWorker(getData());

export const runtime = "nodejs";

export async function POST(request) {
  let documentId = null;
  try {
    const admin = await verifyAdmin();

if (!admin) {
    return Response.json(
        { error: "Unauthorized" },
        { status: 401 }
    );
}
    await connectDB();
    const formData = await request.formData();

    const file = formData.get("file");

    // Check file
    if (!file || typeof file === "string") {
      return Response.json(
        { error: "No file uploaded" },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = ["application/pdf", "text/plain"];

    if (!allowedTypes.includes(file.type)) {
      return Response.json(
        { error: "Only PDF and TXT files are allowed" },
        { status: 400 }
      );
    }

    // Validate file size
    const maxSize = 10 * 1024 * 1024;

    if (file.size > maxSize) {
      return Response.json(
        { error: "File size must be less than 10 MB" },
        { status: 400 }
      );
    }

    // Extract text
    let extractedText = "";

    if (file.type === "text/plain") {
      extractedText = await file.text();

    } else if (file.type === "application/pdf") {
      const buffer = Buffer.from(await file.arrayBuffer());

      const parser = new PDFParse({
        data: buffer,
      });

      try {
        const result = await parser.getText();
        extractedText = result.text;
      } finally {
        await parser.destroy();
      }
    }

    // Check extracted text
    if (!extractedText.trim()) {
      return Response.json(
        { error: "No readable text found in the document" },
        { status: 400 }
      );
    }

    const document = await Document.create({
      filename: file.name,
      fileType: file.type === "application/pdf" ? "pdf" : "txt",
      status: "processing",
    })

    documentId = document._id;

    // Split text into chunks
    const chunks = chunkText(extractedText);

    // Generate embeddings for each chunk
const chunksWithEmbeddings = [];

for (const chunk of chunks) {
  const embedding = await generateEmbedding(chunk);
  

  chunksWithEmbeddings.push({
    text: chunk,
    embedding: embedding,
  });
}

// Save chunks in MongoDB
await DocumentChunk.insertMany(
  chunksWithEmbeddings.map((chunk) => ({
    documentId: document._id,
    text: chunk.text,
    embedding: chunk.embedding,
  }))
);

// Update document status
await Document.findByIdAndUpdate(document._id, {
  status: "completed",
});

    return Response.json({
  message: "Document processed and saved successfully",
  documentId: document._id,
  filename: document.filename,
  totalChunks: chunks.length,
  status: "completed",
});

  } catch (error) {
    if (documentId) {
    await Document.findByIdAndUpdate(documentId, {
        status: "failed",
    });
}

    console.error("Document upload error:", error);

    return Response.json(
      { error: "Failed to process document" },
      { status: 500 }
    );
  }
}

export async function GET() {
    try {
      const admin = await verifyAdmin();

if (!admin) {
    return Response.json(
        { error: "Unauthorized" },
        { status: 401 }
    );
}
        await connectDB();

        const documents = await Document.find().sort({
            createdAt: -1,
        });

        return Response.json({
            documents,
        });

    } catch (error) {
        console.error("Get documents error:", error);

        return Response.json(
            { error: "Failed to retrieve documents" },
            { status: 500 }
        );
    }
}

export async function DELETE(request) {
    try {
      const admin = await verifyAdmin();

if (!admin) {
    return Response.json(
        { error: "Unauthorized" },
        { status: 401 }
    );
}
        await connectDB();

        const { documentId } = await request.json();

        if (!documentId) {
            return Response.json(
                { error: "Document ID is required" },
                { status: 400 }
            );
        }

        const document = await Document.findById(documentId);

        if (!document) {
            return Response.json(
                { error: "Document not found" },
                { status: 404 }
            );
        }

        await DocumentChunk.deleteMany({
            documentId: documentId,
        });

        await Document.findByIdAndDelete(documentId);

        return Response.json({
            message: "Document deleted successfully",
        });

    } catch (error) {
        console.error("Delete document error:", error);

        return Response.json(
            { error: "Failed to delete document" },
            { status: 500 }
        );
    }
}

