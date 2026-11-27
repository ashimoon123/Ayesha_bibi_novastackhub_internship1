const { Service, Portfolio, BlogPost, Testimonial } = require("../models");

function makeCrudHandlers(Model, key, defaultWhere = {}) {
  return {
    list: async (req, res, next) => {
      try {
        const items = await Model.findAll({
          where: defaultWhere,
          order: [["createdAt", "DESC"]]
        });
        res.json({ [key]: items });
      } catch (error) {
        next(error);
      }
    },
    create: async (req, res, next) => {
      try {
        const item = await Model.create(req.body);
        res.status(201).json({ [key.slice(0, -1)]: item });
      } catch (error) {
        next(error);
      }
    },
    remove: async (req, res, next) => {
      try {
        const item = await Model.findByPk(req.params.id);
        if (!item) return res.status(404).json({ message: "Item not found" });
        await item.destroy();
        res.json({ message: "Deleted successfully" });
      } catch (error) {
        next(error);
      }
    }
  };
}

exports.services = makeCrudHandlers(Service, "services", { isActive: true });
exports.portfolio = makeCrudHandlers(Portfolio, "portfolios");
exports.blog = makeCrudHandlers(BlogPost, "posts", { status: "published" });
exports.testimonials = makeCrudHandlers(Testimonial, "testimonials", { approved: true });
