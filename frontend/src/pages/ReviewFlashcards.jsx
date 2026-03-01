import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../api";
import { motion } from "framer-motion";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { toast } from "react-hot-toast";

export default function ReviewFlashcards() {
  const { setId } = useParams();
  const navigate = useNavigate();

  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSet = async () => {
      if (!setId) {
        console.error("Missing setId 🚫");
        return;
      }
      try {
        const res = await api.get(`/flashcards/${setId}`);
        if (res.data?.cards?.length) {
          setCards(res.data.cards);
        } else {
          toast.error("No flashcards found in this set");
          navigate("/dashboard");
        }
      } catch (err) {
        toast.error(
          err.response?.data?.message || "Failed to fetch flashcard set",
        );
        navigate("/dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchSet();
  }, [setId]);

  const toggleFavorite = async () => {
    try {
      const card = cards[currentIndex];
      const res = await api.patch(`/flashcards/${setId}/favorite/${card._id}`);
      const updatedCard = res.data.card;

      const updatedCards = [...cards];
      updatedCards[currentIndex] = updatedCard;
      setCards(updatedCards);
      toast.success(
        updatedCard.isFavorite
          ? "Added to favorites"
          : "Removed from favorites",
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to update favorite status",
      );
    }
  };

  const nextCard = () => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setFlipped(false);
    }
  };

  const prevCard = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setFlipped(false);
    }
  };

  if (loading)
    return <div className="text-center mt-10 text-lg">Loading cards...</div>;
  if (!cards.length)
    return (
      <div className="text-center mt-10 text-lg">No flashcards found 😢</div>
    );

  const currentCard = cards[currentIndex];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl font-bold mb-6">Review Flashcards</h1>

      {/* Card */}
      <motion.div
        className="w-full max-w-md h-64 perspective cursor-pointer"
        onClick={() => setFlipped(!flipped)}
      >
        <motion.div
          className="relative w-full h-full rounded-2xl shadow-xl bg-gray-100 dark:bg-gray-800 text-center text-xl flex items-center justify-center px-6"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.6 }}
          style={{ transformStyle: "preserve-3d" }}
        >
          <div className="absolute inset-0 backface-hidden flex items-center justify-center">
            Q: {currentCard.question}
          </div>
          <div className="absolute inset-0 backface-hidden flex items-center justify-center transform rotateY-180">
            A: {currentCard.answer}
          </div>
        </motion.div>
      </motion.div>

      {/* Controls */}
      <div className="mt-6 flex items-center gap-4">
        <button
          onClick={prevCard}
          disabled={currentIndex === 0}
          className="bg-gray-300 dark:bg-gray-700 px-4 py-2 rounded disabled:opacity-50"
        >
          Previous
        </button>
        <span className="text-lg font-semibold">
          {currentIndex + 1}/{cards.length}
        </span>
        <button
          onClick={nextCard}
          disabled={currentIndex === cards.length - 1}
          className="bg-gray-300 dark:bg-gray-700 px-4 py-2 rounded disabled:opacity-50"
        >
          Next
        </button>
        <button
          onClick={toggleFavorite}
          className="text-red-500 text-2xl"
          title="Toggle Favorite"
        >
          {currentCard.isFavorite ? <FaHeart /> : <FaRegHeart />}
        </button>
      </div>
    </div>
  );
}
