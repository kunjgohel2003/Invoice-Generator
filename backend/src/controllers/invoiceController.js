import Invoice from "../models/Invoice.js";

export async function getInvoices(req, res, next) {
  try {
    const username = (req.user?.username || req.query.user || req.query.username || "demo").toLowerCase();
    const invoices = await Invoice.find({ username }).sort({ createdAt: -1 });
    return res.status(200).json(invoices);
  } catch (err) {
    next(err);
  }
}

export async function createInvoice(req, res, next) {
  try {
    const username = (req.user?.username || req.body.username || req.query.user || "demo").toLowerCase();
    const invoiceData = { ...req.body, username };

    if (!invoiceData.id) {
      invoiceData.id = invoiceData.number || `INV-${Date.now()}`;
    }

    const saved = await Invoice.findOneAndUpdate(
      { id: invoiceData.id, username },
      invoiceData,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return res.status(201).json(saved);
  } catch (err) {
    next(err);
  }
}

export async function updateInvoice(req, res, next) {
  try {
    const username = (req.user?.username || req.body.username || req.query.user || "demo").toLowerCase();
    const id = req.params.id || req.body.id;
    const updateData = { ...req.body };

    // Remove immutable / internal MongoDB fields from update payload if present
    delete updateData._id;
    delete updateData.__v;

    const updated = await Invoice.findOneAndUpdate(
      { id, username },
      { 
        $set: updateData,
        $inc: { __v: 1 } 
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: `Invoice ${id} not found` });
    }

    return res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteInvoice(req, res, next) {
  try {
    const username = (req.user?.username || req.query.user || "demo").toLowerCase();
    const id = req.params.id;

    const result = await Invoice.deleteOne({ id, username });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: `Invoice ${id} not found` });
    }

    return res.status(200).json({ success: true, message: `Invoice ${id} deleted` });
  } catch (err) {
    next(err);
  }
}
