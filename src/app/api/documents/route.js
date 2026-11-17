
import { PDFParse } from "pdf-parse";

export async function POST(request) {
  try {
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

    return Response.json({
      message: "Text extracted successfully",
      filename: file.name,
      extractedText: extractedText,
    });

  } catch (error) {
    console.error("Document upload error:", error);

    return Response.json(
      { error: "Failed to process document" },
      { status: 500 }
    );
  }
}
