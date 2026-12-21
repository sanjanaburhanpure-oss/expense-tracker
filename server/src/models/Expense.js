import mongoose from 'mongoose';

export const CATEGORIES = ['Food', 'Travel', 'Shopping', 'Bills', 'Study', 'Salary', 'Freelance', 'Investment', 'Gift', 'Other'];

const schema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 60 },
    amount: { type: Number, required: [true, 'Amount is required'], min: [0.01, 'Amount must be above 0'] },
    category: { type: String, enum: CATEGORIES, default: 'Other' },
    type: { type: String, enum: ['income', 'expense'], default: 'expense' },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('Expense', schema);
