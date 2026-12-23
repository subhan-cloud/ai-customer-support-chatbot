
import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        fullName: {
            type: String,
            required: true,
            trim: true,
        },
        passwordHash: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            enum: ["admin", "editor", "agent"],
            default: "admin",
        },
        availability: {
            type: String,
            enum: ["available", "busy", "offline"],
            default: "offline",
        },
        skills: {
    type: [String],
    default: [],
},
    },
    { timestamps: true }
);

const Admin =
    mongoose.models.Admin ||
    mongoose.model("Admin", adminSchema);

export default Admin;
