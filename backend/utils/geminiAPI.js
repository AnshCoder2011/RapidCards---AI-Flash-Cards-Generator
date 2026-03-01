// utils/geminiAPI.js
import axios from "axios";

const generateFlashcards = async (topic, difficulty, numberOfCards) => {
  if (!topic || !difficulty || !numberOfCards) {
    throw new Error("Missing required parameters: topic, difficulty, or numberOfCards");
  }

  if (numberOfCards < 1 || numberOfCards > 50) {
    throw new Error("Number of cards must be between 1 and 50");
  }
  const prompt = `Generate ${numberOfCards} flashcards on the topic '${topic}' for ${difficulty} level. Return only the JSON array with question and answer. Format:
[
  {
    "question": "...",
    "answer": "..."
  },
  ...
]`;

  const requestBody = {
    contents: [
      {
        parts: [
          {
            text: prompt,
          },
        ],
      },
    ],
  };

  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`,
      requestBody,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const rawText = response?.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!rawText) {
      throw new Error("No response received from Gemini API");
    }

    const cleanedText = rawText
      .replace(/^```json\s*/, "")
      .replace(/```$/, "")
      .trim();

    try {
      const flashcards = JSON.parse(cleanedText);
      
      if (!Array.isArray(flashcards) || flashcards.length === 0) {
        throw new Error("Invalid flashcard format received");
      }

      // Validate each flashcard has required fields
      flashcards.forEach((card, index) => {
        if (!card.question || !card.answer) {
          throw new Error(`Invalid flashcard at index ${index}: missing question or answer`);
        }
      });

      return flashcards;
    } catch (parseError) {
      throw new Error(`Failed to parse Gemini API response: ${parseError.message}`);
    }
  } catch (err) {
    console.error("❌ Gemini API call failed:", err.response?.data || err);
    if (err.response?.status === 429) {
      throw new Error("API rate limit exceeded. Please try again later.");
    } else if (err.response?.status === 401) {
      throw new Error("Invalid API key. Please check your configuration.");
    } else if (!process.env.GEMINI_API_KEY) {
      throw new Error("Gemini API key not configured");
    }
    throw new Error(err.message || "Flashcard generation failed");
  }
};

export default generateFlashcards;
