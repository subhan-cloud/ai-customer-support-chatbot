
import mongoose from "mongoose";

const documentChunkSchema = new mongoose.Schema(
  {
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: true,
    },

    text: {
      type: String,
      required: true,
    },

    embedding: {
      type: [Number],
      default: [],
    },
  },
  { timestamps: true }
);

const DocumentChunk =
  mongoose.models.DocumentChunk ||
  mongoose.model("DocumentChunk", documentChunkSchema);

export default DocumentChunk;
