import { GoogleGenAI } from "@google/genai";
import connectDB from "@/lib/mongodb";
import Conversation from "@/models/Conversation";

// Initialize Gemini
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Your existing POST function
export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();

    const history = body.history;
    const sessionId = body.sessionId;
    const regenerate = body.regenerate || false;
    const edit = body.edit || false;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: history,
    });

    let conversation = await Conversation.findOne({
      sessionId: sessionId,
    });

    if (!conversation) {
      conversation = new Conversation({
        sessionId: sessionId,
        messages: [],
      });
    }

  if (regenerate) {
  conversation.messages.pop();

  conversation.messages.push({
    role: "model",
    text: response.text,
  });

} else if (edit) {
  conversation.messages = history.map((item) => ({
    role: item.role,
    text: item.parts[0].text,
  }));

  conversation.messages.push({
    role: "model",
    text: response.text,
  });

} else {
  const latestUserMessage = history[history.length - 1];

  conversation.messages.push({
    role: "user",
    text: latestUserMessage.parts[0].text,
  });

  conversation.messages.push({
    role: "model",
    text: response.text,
  });
}

    await conversation.save();

    return Response.json({
      reply: response.text,
    });
  } catch (error) {
    console.error("Gemini API error:", error);

    return Response.json(
      {
        error: "Gemini is temporarily unavailable. Please try again.",
      },
      { status: 503 },
    );
  }
}

export async function GET(request) {
  console.log("GET API FUNCTION IS RUNNING");
  await connectDB();

  const { searchParams } = new URL(request.url);

  const sessionId = searchParams.get("sessionId");

  const conversation = await Conversation.findOne({
    sessionId: sessionId,
  });

  return Response.json({
    messages: conversation ? conversation.messages : [],
  });
}

export async function DELETE(request) {
  try {
    await connectDB();

    const { sessionId } = await request.json();

    if (!sessionId) {
      return Response.json(
        { error: "Session ID is required" },
        { status: 400 }
      );
    }

    await Conversation.deleteOne({
      sessionId: sessionId,
    });

    return Response.json({
      message: "Conversation deleted successfully",
    });
  } catch (error) {
    console.error("Delete conversation error:", error);

    return Response.json(
      { error: "Failed to delete conversation" },
      { status: 500 }
    );
  }
}