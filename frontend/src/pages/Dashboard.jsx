// src/pages/Dashboard.jsx
import { useEffect, useState, useContext } from "react";
import { api } from "../api";
import Navbar from "../components/Navbar";
import { AuthContext } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useContext(AuthContext);

  const [flashcardSets, setFlashcardSets] = useState([]);
  const [favoriteCards, setFavoriteCards] = useState([]);
  const [loadingSets, setLoadingSets] = useState(true);
  const [loadingFavs, setLoadingFavs] = useState(true);
  const [selectedSet, setSelectedSet] = useState(null);

  useEffect(() => {
    if (!user) return;

    const fetchSets = async () => {
      try {
        setLoadingSets(true);
        const res = await api.get("/flashcards/mysets");
        setFlashcardSets(res.data);
      } catch (err) {
        console.error("Failed to fetch flashcard sets:", err);
      } finally {
        setLoadingSets(false);
      }
    };

    const fetchFavs = async () => {
      try {
        setLoadingFavs(true);
        const res = await api.get("/flashcards/favorites"); // also fix spelling
        setFavoriteCards(res.data.favorites); // ✅ only store the array
      } catch (err) {
        console.error("Failed to fetch favorite cards:", err);
      } finally {
        setLoadingFavs(false);
      }
    };

    fetchSets();
    fetchFavs();
  }, [user]);

  if (!user) return <div>Loading user...</div>;

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 pt-16">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4">Welcome to RapidCards</h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Your one-stop app to create, review, and favorite flashcards easily.
          </p>
        </div>

        <section className="mb-16">
          <h2 className="text-3xl font-semibold mb-6">Your Flashcard Sets</h2>
          {loadingSets ? (
            <p>Loading your sets...</p>
          ) : flashcardSets.length === 0 ? (
            <p>You have no flashcard sets yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {flashcardSets.map((set) => (
                <div
                  key={set._id}
                  onClick={() => setSelectedSet(set)}
                  className="cursor-pointer rounded-lg border border-gray-300 dark:border-gray-700 p-6 hover:shadow-lg transition-shadow bg-gray-50 dark:bg-gray-800"
                >
                  <h3 className="text-xl font-bold mb-2">{set.topic}</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Difficulty: {set.difficulty}
                  </p>
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-500">
                    {set.cards.length} cards
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mb-16">
          <h2 className="text-3xl font-semibold mb-6">Favorite Cards</h2>
          {loadingFavs ? (
            <p>Loading favorites...</p>
          ) : favoriteCards.length === 0 ? (
            <p>You have no favorite cards yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {favoriteCards.map((card) => (
                <div
                  key={card._id}
                  className="rounded-lg border border-gray-300 dark:border-gray-700 p-6 bg-gray-50 dark:bg-gray-800"
                >
                  <h3 className="text-lg font-semibold mb-1">
                    {card.question}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {card.answer}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {selectedSet && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white dark:bg-gray-900 rounded-lg max-w-3xl w-full p-6 relative overflow-y-auto max-h-[80vh]">
              <button
                onClick={() => setSelectedSet(null)}
                className="absolute top-3 right-3 text-gray-700 dark:text-gray-300 hover:text-red-600"
                aria-label="Close review modal"
              >
                ✕
              </button>
              <h2 className="text-2xl font-bold mb-4">
                {selectedSet.topic} - Review Cards
              </h2>
              <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                {selectedSet.cards.length === 0 ? (
                  <p>No cards in this set.</p>
                ) : (
                  selectedSet.cards.map((card, idx) => (
                    <div
                      key={card._id || idx}
                      className="border border-gray-300 dark:border-gray-700 rounded p-4 bg-gray-100 dark:bg-gray-800"
                    >
                      <p className="font-semibold">Q: {card.question}</p>
                      <p className="mt-2">A: {card.answer}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
