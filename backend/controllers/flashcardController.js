import asyncHandler from "express-async-handler";
import generateFlashcards from "../utils/geminiAPI.js";
import FlashcardSet from "../models/FlashcardSet.js";
import User from "../models/User.js";

// @desc   Generate & save a new flashcard set via Gemini
// @route  POST /api/flashcards/generate
// @access Private
export const generateAndSaveSet = asyncHandler(async (req, res) => {
  const { topic, difficulty, numberOfCards } = req.body;
  const userId = req.user._id;

  if (!topic || typeof topic !== "string") {
    res.status(400);
    throw new Error("Please provide a valid topic");
  }

  const normalizedDifficulty = difficulty?.toLowerCase();

  if (
    !["beginner", "intermediate", "advanced"].includes(normalizedDifficulty)
  ) {
    res.status(400);
    throw new Error("Difficulty must be beginner, intermediate, or advanced");
  }

  if (
    !numberOfCards ||
    isNaN(numberOfCards) ||
    numberOfCards < 1 ||
    numberOfCards > 50
  ) {
    res.status(400);
    throw new Error("Number of cards must be between 1 and 50");
  }

  let cards;
  try {
    cards = await generateFlashcards(
      topic,
      normalizedDifficulty,
      numberOfCards,
    );
  } catch (error) {
    res.status(500);
    throw new Error(`Failed to generate flashcards: ${error.message}`);
  }

  try {
    const newSet = await FlashcardSet.create({
      user: userId,
      topic,
      difficulty: normalizedDifficulty,
      numberOfCards,
      cards,
    });

    try {
      await User.findByIdAndUpdate(userId, {
        $push: { createdFlashcards: newSet._id },
      });

      res.status(201).json({
        success: true,
        message: "Flashcard set created successfully",
        data: newSet,
      });
    } catch (error) {
      // Cleanup if user update fails
      await FlashcardSet.findByIdAndDelete(newSet._id);
      res.status(500);
      throw new Error("Failed to update user's flashcard list");
    }
  } catch (error) {
    res.status(500);
    throw new Error("Failed to save flashcard set");
  }
});

// @desc   Toggle favorite on a single card
// @route  PATCH /api/flashcards/:setId/favorite/:cardId
// @access Private
export const toggleFavorite = asyncHandler(async (req, res) => {
  const { setId, cardId } = req.params;
  const userId = req.user._id;

  if (!setId.match(/^[0-9a-fA-F]{24}$/)) {
    res.status(400);
    throw new Error("Invalid flashcard set ID format");
  }

  const set = await FlashcardSet.findOne({ _id: setId, user: userId });
  if (!set) {
    res.status(404);
    throw new Error("Flashcard set not found or unauthorized access");
  }

  const card = set.cards.id(cardId);
  if (!card) {
    res.status(404);
    throw new Error("Card not found");
  }

  card.isFavorite = !card.isFavorite;
  await set.save();

  // 👉 Update User.favorites array
  const user = await User.findById(userId);
  const fullCardObject = {
    _id: card._id,
    setId: set._id,
    topic: set.topic,
    difficulty: set.difficulty,
    question: card.question,
    answer: card.answer,
  };

  const existingIndex = user.favorites.findIndex(
    (fav) => fav._id.toString() === card._id.toString(),
  );

  if (card.isFavorite && existingIndex === -1) {
    user.favorites.push(fullCardObject);
  } else if (!card.isFavorite && existingIndex !== -1) {
    user.favorites.splice(existingIndex, 1);
  }

  await user.save();

  res.json({ card, updatedFavorites: user.favorites });
});

// @desc   Get all sets for user
// @route  GET /api/flashcards/mysets
// @access Private
export const getMySets = asyncHandler(async (req, res) => {
  const sets = await FlashcardSet.find({ user: req.user._id }).sort({
    createdAt: -1,
  });
  res.json(sets);
});

// @desc   Get a single set
// @route  GET /api/flashcards/:setId
// @access Private
export const getSetById = asyncHandler(async (req, res) => {
  const set = await FlashcardSet.findOne({
    _id: req.params.setId,
    user: req.user._id,
  });

  if (!set) {
    res.status(404);
    throw new Error("Set not found");
  }

  res.json(set);
});

// @desc   Get all favorite cards across all sets for user
// @route  GET /api/flashcards/favorites
// @access Private
export const getFavorites = asyncHandler(async (req, res) => {
  const sets = await FlashcardSet.find({ user: req.user._id });
  let favorites = [];

  sets.forEach((set) => {
    favorites.push(
      ...set.cards
        .filter((card) => card.isFavorite)
        .map((card) => ({
          setId: set._id,
          topic: set.topic,
          difficulty: set.difficulty,
          cardId: card._id,
          question: card.question,
          answer: card.answer,
        })),
    );
  });

  res.json({ count: favorites.length, favorites });
});
