const { Project, Milestone, User } = require("../models");

exports.getProjects = async (req, res, next) => {
  try {
    const where = req.user.role === "admin" ? {} : { clientId: req.user.id };
    const projects = await Project.findAll({
      where,
      include: [{ model: User, as: "client", attributes: ["id", "name", "email"] }],
      order: [["createdAt", "DESC"]]
    });
    res.json({ projects });
  } catch (error) {
    next(error);
  }
};

exports.getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [{ model: User, as: "client", attributes: ["id", "name", "email"] }]
    });
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (req.user.role !== "admin" && project.clientId !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    const milestones = await Milestone.findAll({
      where: { projectId: project.id },
      order: [["dueDate", "ASC"]]
    });
    res.json({ project, milestones });
  } catch (error) {
    next(error);
  }
};

exports.createProject = async (req, res, next) => {
  try {
    const project = await Project.create(req.body);
    res.status(201).json({ project });
  } catch (error) {
    next(error);
  }
};

exports.updateProject = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    await project.update(req.body);
    res.json({ project });
  } catch (error) {
    next(error);
  }
};

exports.addMilestone = async (req, res, next) => {
  try {
    const milestone = await Milestone.create({
      projectId: req.params.id,
      title: req.body.title,
      dueDate: req.body.dueDate,
      status: req.body.status || "pending"
    });
    res.status(201).json({ milestone });
  } catch (error) {
    next(error);
  }
};
