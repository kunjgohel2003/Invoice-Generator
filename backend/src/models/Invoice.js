import mongoose from "mongoose";

const invoiceItemSchema = new mongoose.Schema(
  {
    description: { type: String, default: "" },
    unitPrice: { type: mongoose.Schema.Types.Mixed, default: "" },
    quantity: { type: mongoose.Schema.Types.Mixed, default: "" },
    tax: { type: mongoose.Schema.Types.Mixed, default: "" },
  },
  { _id: false }
);

const partySchema = new mongoose.Schema(
  {
    name: { type: String, default: "" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    city: { type: String, default: "" },
    pincode: { type: String, default: "" },
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      index: true,
    },
    number: {
      type: String,
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    username: {
      type: String,
      required: true,
      index: true,
      lowercase: true,
    },
    client: {
      type: String,
      default: "",
    },
    initials: {
      type: String,
      default: "NC",
    },
    detail: {
      type: String,
      default: "",
    },
    date: {
      type: String,
      default: "",
    },
    invoiceDate: {
      type: String,
      default: "",
    },
    dueDate: {
      type: String,
      default: "",
    },
    amount: {
      type: Number,
      default: 0,
    },
    roundOff: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["Paid", "Due", "paid", "due"],
      default: "Due",
    },
    from: {
      type: partySchema,
      default: () => ({}),
    },
    billedTo: {
      type: partySchema,
      default: () => ({}),
    },
    items: {
      type: [invoiceItemSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Compound index so a user cannot duplicate the same invoice id
invoiceSchema.index({ username: 1, id: 1 }, { unique: true });

export const Invoice = mongoose.model("Invoice", invoiceSchema);
export default Invoice;
