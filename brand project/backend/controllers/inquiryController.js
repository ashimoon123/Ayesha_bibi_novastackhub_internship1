const { Inquiry } = require("../models");

exports.createInquiry = async (req, res, next) => {
  try {
    const { name, email, phone, serviceId, budget, description } = req.body;
    if (!name || !email || !description) {
      return res.status(400).json({ message: "Name, email, and description are required" });
    }
    const inquiry = await Inquiry.create({
      name,
      email: email.toLowerCase().trim(),
      phone,
      serviceId,
      budget,
      description
    });
    res.status(201).json({ message: "Inquiry submitted successfully", inquiry });
  } catch (error) {
    next(error);
  }
};

exports.getInquiries = async (req, res, next) => {
  try {
    const inquiries = await Inquiry.findAll({ order: [["createdAt", "DESC"]] });
    res.json({ inquiries });
  } catch (error) {
    next(error);
  }
};

exports.updateInquiryStatus = async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findByPk(req.params.id);
    if (!inquiry) return res.status(404).json({ message: "Inquiry not found" });

    inquiry.status = req.body.status || inquiry.status;
    await inquiry.save();
    res.json({ inquiry });
  } catch (error) {
    next(error);
  }
};
