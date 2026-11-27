const { Revision, Invoice, Appointment, Message, Project } = require("../models");

async function ensureProjectAccess(projectId, user) {
  if (user.role === "admin") return true;
  const project = await Project.findByPk(projectId);
  return project && project.clientId === user.id;
}

exports.getRevisions = async (req, res, next) => {
  try {
    const where = req.user.role === "admin" ? {} : { clientId: req.user.id };
    const revisions = await Revision.findAll({ where, order: [["createdAt", "DESC"]] });
    res.json({ revisions });
  } catch (error) {
    next(error);
  }
};

exports.createRevision = async (req, res, next) => {
  try {
    const { projectId, description } = req.body;
    const allowed = await ensureProjectAccess(projectId, req.user);
    if (!allowed) return res.status(403).json({ message: "Access denied" });

    const revision = await Revision.create({
      projectId,
      clientId: req.user.id,
      description
    });
    res.status(201).json({ revision });
  } catch (error) {
    next(error);
  }
};

exports.updateRevision = async (req, res, next) => {
  try {
    const revision = await Revision.findByPk(req.params.id);
    if (!revision) return res.status(404).json({ message: "Revision not found" });

    revision.status = req.body.status || revision.status;
    await revision.save();
    res.json({ revision });
  } catch (error) {
    next(error);
  }
};

exports.getInvoices = async (req, res, next) => {
  try {
    const where = req.user.role === "admin" ? {} : { clientId: req.user.id };
    const invoices = await Invoice.findAll({ where, order: [["createdAt", "DESC"]] });
    res.json({ invoices });
  } catch (error) {
    next(error);
  }
};

exports.createInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.create(req.body);
    res.status(201).json({ invoice });
  } catch (error) {
    next(error);
  }
};

exports.getMessages = async (req, res, next) => {
  try {
    const messages = await Message.findAll({
      where: { conversationId: req.params.conversationId },
      order: [["createdAt", "ASC"]]
    });
    res.json({ messages });
  } catch (error) {
    next(error);
  }
};

exports.sendMessage = async (req, res, next) => {
  try {
    const message = await Message.create({
      conversationId: req.body.conversationId,
      senderId: req.user.id,
      content: req.body.content
    });
    res.status(201).json({ message });
  } catch (error) {
    next(error);
  }
};

exports.createAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.create({
      clientId: req.user.id,
      date: req.body.date,
      time: req.body.time,
      topic: req.body.topic
    });
    res.status(201).json({ appointment });
  } catch (error) {
    next(error);
  }
};
