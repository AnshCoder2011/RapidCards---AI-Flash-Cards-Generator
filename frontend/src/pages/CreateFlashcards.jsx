// src/pages/CreateFlashcards.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export default function CreateFlashcards() {
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("beginner");
  const [numberOfCards, setNumberOfCards] = useState(5);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post("/flashcards/generate", {
        topic,
        difficulty,
        numberOfCards,
      });

      const createdSet = response.data;
      console.log("Created Set:", createdSet.data); // accessing .data if backend returns { success, data }

      // ✅ Navigate to review page with setId
      navigate(`/flashcards/review/${createdSet.data._id}`);
    } catch (error) {
      console.error("Failed to create flashcard set:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 bg-zinc-900 p-6 rounded-2xl shadow-lg text-white">
      <h2 className="text-2xl font-bold mb-4">Create Flashcards</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1">Topic</label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            required
            className="w-full px-4 py-2 rounded bg-zinc-800 text-white border border-zinc-700"
          />
        </div>

        <div>
          <label className="block mb-1">Difficulty</label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="w-full px-4 py-2 rounded bg-zinc-800 text-white border border-zinc-700"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>

        <div>
          <label className="block mb-1">Number of Cards</label>
          <input
            type="number"
            min={1}
            max={30}
            value={numberOfCards}
            onChange={(e) => setNumberOfCards(e.target.value)}
            required
            className="w-full px-4 py-2 rounded bg-zinc-800 text-white border border-zinc-700"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-purple-600 hover:bg-purple-700 transition-colors duration-200 px-4 py-2 rounded font-semibold"
          disabled={loading}
        >
          {loading ? "Generating..." : "Generate Flashcards"}
        </button>
      </form>
    </div>
  );
}
