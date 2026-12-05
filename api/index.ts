
import type { VercelRequest, VercelResponse } from "@vercel/node";
import app from "../src/app.js";
import { connectDB } from "../src/config/db.js";

let dbInitialized: Promise<void> | null = null;

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  try {
    if (!dbInitialized) {
      dbInitialized = connectDB();
    }

    await dbInitialized;

    return app(req, res);
  } catch (error) {
    console.error("Vercel API error:", error);

    dbInitialized = null;

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
