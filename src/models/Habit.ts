import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import type {
  AccentColor,
  DayStatus,
  Habit,
  HabitCategory,
  TimeOfDay,
} from "../types/habit";

const HabitSchema = new Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    id: {
      type: String,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    miniVersion: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    targetDays: {
      type: Number,
      required: true,
      min: 1,
      max: 365,
      default: 30,
    },
    accent: {
      type: String,
      enum: ["emerald", "mint", "lime", "teal", "amber"],
      default: "emerald",
    },
    category: {
      type: String,
      enum: [
        "health",
        "fitness",
        "mindfulness",
        "learning",
        "productivity",
        "personal",
      ],
      default: "personal",
      index: true,
    },
    timeOfDay: {
      type: String,
      enum: ["anytime", "morning", "afternoon", "evening"],
      default: "anytime",
    },
    scheduledDays: {
      type: [Number],
      default: [0, 1, 2, 3, 4, 5, 6],
      validate: {
        validator: (arr: number[]) =>
          Array.isArray(arr) &&
          arr.length > 0 &&
          arr.every((d) => Number.isInteger(d) && d >= 0 && d <= 6),
        message: "scheduledDays must contain integers 0–6",
      },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    createdAt: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    archived: {
      type: Boolean,
      default: false,
      index: true,
    },
    shieldsRemaining: {
      type: Number,
      min: 0,
      max: 10,
      default: 2,
    },
    completions: {
      type: Map,
      of: {
        type: String,
        enum: ["full", "mini", "shield"],
      },
      default: () => new Map(),
    },
    dailyNotes: {
      type: Map,
      of: String,
      default: () => new Map(),
    },
  },
  {
    timestamps: { createdAt: "dbCreatedAt", updatedAt: "dbUpdatedAt" },
    versionKey: false,
  }
);

HabitSchema.index({ userId: 1, id: 1 }, { unique: true });

export type HabitDocument = InferSchemaType<typeof HabitSchema>;

export const HabitModel: Model<HabitDocument> =
  (mongoose.models.Habit as Model<HabitDocument>) ||
  mongoose.model<HabitDocument>("Habit", HabitSchema);

/** Convert a Mongoose doc / lean object into our clean client Habit DTO */
export function toHabitDto(doc: Record<string, unknown>): Habit {
  const completionsRaw = doc.completions;
  const completions: Record<string, DayStatus> =
    completionsRaw instanceof Map
      ? Object.fromEntries(completionsRaw.entries())
      : completionsRaw && typeof completionsRaw === "object"
        ? { ...(completionsRaw as Record<string, DayStatus>) }
        : {};

  const notesRaw = doc.dailyNotes;
  const dailyNotes: Record<string, string> | undefined =
    notesRaw instanceof Map
      ? Object.fromEntries(notesRaw.entries())
      : notesRaw && typeof notesRaw === "object"
        ? { ...(notesRaw as Record<string, string>) }
        : undefined;

  return {
    id: String(doc.id),
    name: String(doc.name),
    miniVersion: String(doc.miniVersion),
    targetDays: Number(doc.targetDays) || 30,
    accent: (doc.accent as AccentColor) || "emerald",
    category: (doc.category as HabitCategory) || "personal",
    timeOfDay: (doc.timeOfDay as TimeOfDay) || "anytime",
    scheduledDays: Array.isArray(doc.scheduledDays)
      ? (doc.scheduledDays as number[])
      : [0, 1, 2, 3, 4, 5, 6],
    notes: typeof doc.notes === "string" ? doc.notes : undefined,
    createdAt: String(doc.createdAt),
    archived: Boolean(doc.archived),
    shieldsRemaining:
      typeof doc.shieldsRemaining === "number" ? doc.shieldsRemaining : 2,
    completions,
    dailyNotes:
      dailyNotes && Object.keys(dailyNotes).length > 0 ? dailyNotes : undefined,
  };
}
