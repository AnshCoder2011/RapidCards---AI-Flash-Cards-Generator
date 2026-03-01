import mongoose from "mongoose";

const flashcardSchema = new mongoose.Schema({
  question: String,
  answer: String,
  isFavorite: {
    type: Boolean,
    default: false,
  },
});

const flashcardSetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true, // added required here
    },
    topic: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "beginner",
    },
    numberOfCards: {
      type: Number,
      default: 5,
    },
    cards: [flashcardSchema],
  },
  {
    timestamps: true,
  }
);

const FlashcardSet = mongoose.model("FlashcardSet", flashcardSetSchema);
export default FlashcardSet;
