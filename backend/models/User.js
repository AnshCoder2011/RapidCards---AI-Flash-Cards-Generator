import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
    },
    password: {
      type: String,
      required: function () {
        return this.authType === "email";
      },
    },
    authType: {
      type: String,
      enum: ["email", "google"],
      default: "email",
      required: true,
    },

    // ✅ Add these two fields:
    createdFlashcards: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "FlashcardSet",
      },
    ],
    favourites: [
      {
        _id: mongoose.Schema.Types.ObjectId,
        setId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "FlashcardSet",
        },
        topic: String,
        difficulty: String,
        question: String,
        answer: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password") || this.authType === "google") {
    return next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;
