import mongoose, { Schema, model, models, Document } from "mongoose";

export interface ISubmission extends Document {
  assignment: mongoose.Types.ObjectId;
  siswa: mongoose.Types.ObjectId;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  jawaban?: string;
  nilai?: number;
  catatan?: string;
  submittedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SubmissionSchema = new Schema<ISubmission>(
  {
    assignment: {
      type: Schema.Types.ObjectId,
      ref: "Assignment",
      required: true,
    },
    siswa: { type: Schema.Types.ObjectId, ref: "User", required: true },
    fileUrl: { type: String, default: "" },
    fileName: { type: String, default: "" },
    fileSize: { type: Number, default: 0 },
    jawaban: { type: String, default: "" },
    nilai: { type: Number, default: null },
    catatan: { type: String, default: "" },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Satu siswa hanya boleh punya satu pengumpulan per tugas
SubmissionSchema.index({ assignment: 1, siswa: 1 });

const Submission =
  models.Submission || model<ISubmission>("Submission", SubmissionSchema);

export default Submission;
