
import { GoogleGenAI, Chat } from "@google/genai";
import { SYSTEM_INSTRUCTION } from '../constants';

let chatSession: Chat | null = null;

// Initialize the Gemini AI client and start a chat session.
export const initializeChat = async () => {
  if (!process.env.API_KEY) {
    console.warn("API Key not found in environment variables.");
    return null;
  }
  
  // Use the recommended model 'gemini-3-pro-preview' for complex STEM-related tasks.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  chatSession = ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
    },
  });
  return chatSession;
};

// Send a message to the AI tutor and handle the response.
export const sendMessageToTutor = async (message: string): Promise<string> => {
  if (!chatSession) {
    await initializeChat();
  }

  if (!chatSession) {
    return "AI Tutor is currently unavailable. Please check your API key.";
  }

  try {
    // sendMessage accepts a message string within an object.
    const response = await chatSession.sendMessage({ message });
    // Directly access the .text property to get the response string.
    return response.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Error sending message to Gemini:", error);
    return "Sorry, I encountered an error while processing your request.";
  }
};
