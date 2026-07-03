import { z } from 'zod'

export const ImageResponseSchema = z.object({
    confidence: z.string().optional().describe("If it is human being image"),
    attire: z.string().optional().describe("If it is human being image"),
    about: z.array(z.string()).describe("What the image is about"),
    visibleTexts: z.array(z.string()).describe("Extract the main text"),
    summary: z.string()
})