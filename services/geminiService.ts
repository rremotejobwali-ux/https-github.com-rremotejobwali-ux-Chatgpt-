import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message, Role, Source } from "../types";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// We use the 2.5 Flash model for a balance of speed and high quality.
// We enable Google Search grounding to ensure "accuracy data" is provided.
const MODEL_NAME = "gemini-2.5-flash";

export const createNewChat = () => {
  return ai.chats.create({
    model: MODEL_NAME,
    config: {
      temperature: 0.7,
      systemInstruction: "You are a helpful, accurate, and knowledgeable AI assistant. When possible, use your search tools to provide up-to-date information. Format your responses with clear Markdown.",
      tools: [{ googleSearch: {} }], // Enable search for accuracy
    },
  });
};

/**
 * Sends a message to the model and streams the response.
 * Handles both the text content and the grounding metadata (sources).
 */
export async function* sendMessageStream(
  history: Message[],
  newMessage: string
): AsyncGenerator<{ text: string; sources?: Source[] }, void, unknown> {
  
  // Transform history to the format expected by the SDK
  // We only take the last few messages to keep context window manageable if needed, 
  // but for a simple chat, passing recent history is good.
  // Note: The `Chat` object in @google/genai manages history internally, 
  // but if we were using `generateContent` statelessly we'd pass it manually.
  // Here, we re-instantiate a chat with history for every session to keep it simple 
  // and compatible with our localStorage architecture.
  
  const chat = ai.chats.create({
    model: MODEL_NAME,
    config: {
      temperature: 0.7, 
      tools: [{ googleSearch: {} }],
    },
    history: history.map(msg => ({
      role: msg.role === Role.USER ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }))
  });

  try {
    const resultStream = await chat.sendMessageStream({ message: newMessage });

    for await (const chunk of resultStream) {
      const c = chunk as GenerateContentResponse;
      
      const text = c.text || "";
      
      // Extract grounding sources if available for "accuracy data"
      let sources: Source[] = [];
      
      if (c.candidates && c.candidates[0]?.groundingMetadata?.groundingChunks) {
        c.candidates[0].groundingMetadata.groundingChunks.forEach((chunk: any) => {
          if (chunk.web) {
            sources.push({
              title: chunk.web.title || "Source",
              uri: chunk.web.uri,
            });
          }
        });
      }

      yield { text, sources: sources.length > 0 ? sources : undefined };
    }
  } catch (error) {
    console.error("Error streaming message:", error);
    yield { text: "\n\n**Error:** Unable to get a response from the AI. Please try again." };
  }
}