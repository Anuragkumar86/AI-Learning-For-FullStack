import { Request, Response } from "express";
import { searchRag } from "../services/searchRag";

export async function chatController(
    req: Request,
    res: Response
) {
    try {
        const { question, documentId, conversationHistory } = req.body;

        // -----------------------------
        // Validation
        // -----------------------------

        if (!question || typeof question !== "string") {
            return res.status(400).json({
                error: "Question is required.",
            });
        }


        const result = await searchRag(
            question,
            documentId,
            conversationHistory
        );

        res.setHeader("Content-Type", "text/plain; charset=utf-8");
        res.setHeader("Transfer-Encoding", "chunked");

        for await (const chunk of result.stream!) {

            const text = chunk.text;

            if (text) {
                res.write(text);
            }

        }

        res.end();

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            error: "Failed to process question.",
        });

    }
}