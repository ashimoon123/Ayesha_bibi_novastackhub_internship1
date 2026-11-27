const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

// 1. User Model
const User = sequelize.define(
  "User",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.ENUM("admin", "client"), defaultValue: "client" },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
    emailVerified: { type: DataTypes.BOOLEAN, defaultValue: false }
  },
  { timestamps: true }
);

// 2. Service Model
const Service = sequelize.define(
  "Service",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    slug: { type: DataTypes.STRING, allowNull: false, unique: true },
    description: { type: DataTypes.TEXT, allowNull: false },
    price: { type: DataTypes.FLOAT, defaultValue: 0 },
    image: { type: DataTypes.STRING, allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true }
  },
  { timestamps: true }
);

// 3. Portfolio Model
const Portfolio = sequelize.define(
  "Portfolio",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    category: {
      type: DataTypes.ENUM("branding", "web", "uiux", "social"),
      allowNull: false
    },
    images: { type: DataTypes.JSON, defaultValue: [] },
    description: { type: DataTypes.TEXT, allowNull: false },
    deliverables: { type: DataTypes.JSON, defaultValue: [] },
    featured: { type: DataTypes.BOOLEAN, defaultValue: false }
  },
  { timestamps: true }
);

// 4. Inquiry Model
const Inquiry = sequelize.define(
  "Inquiry",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: true },
    serviceId: { type: DataTypes.INTEGER, allowNull: true },
    budget: { type: DataTypes.STRING, allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: false },
    attachmentUrls: { type: DataTypes.JSON, defaultValue: [] },
    status: {
      type: DataTypes.ENUM("new", "contacted", "quoted", "converted", "rejected"),
      defaultValue: "new"
    }
  },
  { timestamps: true }
);

// 5. Project Model
const Project = sequelize.define(
  "Project",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    clientId: { type: DataTypes.INTEGER, allowNull: false },
    serviceId: { type: DataTypes.INTEGER, allowNull: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    budget: { type: DataTypes.FLOAT, allowNull: true },
    deadline: { type: DataTypes.DATE, allowNull: true },
    status: {
      type: DataTypes.ENUM("pending", "in_progress", "review", "completed", "cancelled"),
      defaultValue: "pending"
    }
  },
  { timestamps: true }
);

// 6. Milestone Model
const Milestone = sequelize.define(
  "Milestone",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    projectId: { type: DataTypes.INTEGER, allowNull: false },
    title: { type: DataTypes.STRING, allowNull: false },
    dueDate: { type: DataTypes.DATE, allowNull: true },
    status: {
      type: DataTypes.ENUM("pending", "in_progress", "review", "completed"),
      defaultValue: "pending"
    }
  },
  { timestamps: true }
);

// 7. ProjectFile Model
const ProjectFile = sequelize.define(
  "ProjectFile",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    projectId: { type: DataTypes.INTEGER, allowNull: false },
    uploadedBy: { type: DataTypes.INTEGER, allowNull: false },
    fileName: { type: DataTypes.STRING, allowNull: false },
    fileUrl: { type: DataTypes.STRING, allowNull: false },
    fileType: { type: DataTypes.STRING, allowNull: true }
  },
  { timestamps: true }
);

// 8. Revision Model
const Revision = sequelize.define(
  "Revision",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    projectId: { type: DataTypes.INTEGER, allowNull: false },
    clientId: { type: DataTypes.INTEGER, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    status: {
      type: DataTypes.ENUM("pending", "in_progress", "approved", "completed"),
      defaultValue: "pending"
    }
  },
  { timestamps: true }
);

// 9. Conversation Model
const Conversation = sequelize.define(
  "Conversation",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    projectId: { type: DataTypes.INTEGER, allowNull: false }
  },
  { timestamps: true }
);

// 10. Message Model
const Message = sequelize.define(
  "Message",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    conversationId: { type: DataTypes.INTEGER, allowNull: false },
    senderId: { type: DataTypes.INTEGER, allowNull: false },
    content: { type: DataTypes.TEXT, allowNull: false }
  },
  { timestamps: true }
);

// 11. Invoice Model
const Invoice = sequelize.define(
  "Invoice",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    invoiceNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
    clientId: { type: DataTypes.INTEGER, allowNull: false },
    projectId: { type: DataTypes.INTEGER, allowNull: false },
    amount: { type: DataTypes.FLOAT, allowNull: false },
    dueDate: { type: DataTypes.DATE, allowNull: true },
    status: {
      type: DataTypes.ENUM("pending", "paid", "overdue", "cancelled"),
      defaultValue: "pending"
    }
  },
  { timestamps: true }
);

// 12. Payment Model
const Payment = sequelize.define(
  "Payment",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    invoiceId: { type: DataTypes.INTEGER, allowNull: false },
    amount: { type: DataTypes.FLOAT, allowNull: false },
    method: { type: DataTypes.STRING, defaultValue: "stripe" },
    transactionId: { type: DataTypes.STRING, allowNull: false },
    status: {
      type: DataTypes.ENUM("succeeded", "pending", "failed"),
      defaultValue: "succeeded"
    }
  },
  { timestamps: true }
);

// 13. Appointment Model
const Appointment = sequelize.define(
  "Appointment",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    clientId: { type: DataTypes.INTEGER, allowNull: false },
    date: { type: DataTypes.STRING, allowNull: false },
    time: { type: DataTypes.STRING, allowNull: false },
    topic: { type: DataTypes.STRING, allowNull: true },
    status: {
      type: DataTypes.ENUM("scheduled", "completed", "cancelled"),
      defaultValue: "scheduled"
    }
  },
  { timestamps: true }
);

// 14. BlogPost Model
const BlogPost = sequelize.define(
  "BlogPost",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    slug: { type: DataTypes.STRING, allowNull: false, unique: true },
    content: { type: DataTypes.TEXT, allowNull: false },
    category: { type: DataTypes.STRING, defaultValue: "Branding" },
    status: {
      type: DataTypes.ENUM("draft", "published"),
      defaultValue: "draft"
    }
  },
  { timestamps: true }
);

// 15. Testimonial Model
const Testimonial = sequelize.define(
  "Testimonial",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    clientName: { type: DataTypes.STRING, allowNull: false },
    company: { type: DataTypes.STRING, allowNull: true },
    message: { type: DataTypes.TEXT, allowNull: false },
    rating: { type: DataTypes.INTEGER, defaultValue: 5 },
    approved: { type: DataTypes.BOOLEAN, defaultValue: false }
  },
  { timestamps: true }
);

// Relationships & Associations
User.hasMany(Project, { foreignKey: "clientId", as: "projects" });
Project.belongsTo(User, { foreignKey: "clientId", as: "client" });

Project.hasMany(Milestone, { foreignKey: "projectId", as: "milestones" });
Milestone.belongsTo(Project, { foreignKey: "projectId", as: "project" });

Project.hasMany(ProjectFile, { foreignKey: "projectId", as: "files" });
ProjectFile.belongsTo(Project, { foreignKey: "projectId", as: "project" });
ProjectFile.belongsTo(User, { foreignKey: "uploadedBy", as: "uploader" });

Project.hasMany(Revision, { foreignKey: "projectId", as: "revisions" });
Revision.belongsTo(Project, { foreignKey: "projectId", as: "project" });
Revision.belongsTo(User, { foreignKey: "clientId", as: "client" });

Project.hasMany(Conversation, { foreignKey: "projectId", as: "conversations" });
Conversation.belongsTo(Project, { foreignKey: "projectId", as: "project" });

Conversation.hasMany(Message, { foreignKey: "conversationId", as: "messages" });
Message.belongsTo(Conversation, { foreignKey: "conversationId", as: "conversation" });
Message.belongsTo(User, { foreignKey: "senderId", as: "sender" });

Project.hasMany(Invoice, { foreignKey: "projectId", as: "invoices" });
Invoice.belongsTo(Project, { foreignKey: "projectId", as: "project" });
Invoice.belongsTo(User, { foreignKey: "clientId", as: "client" });

Invoice.hasMany(Payment, { foreignKey: "invoiceId", as: "payments" });
Payment.belongsTo(Invoice, { foreignKey: "invoiceId", as: "invoice" });

User.hasMany(Appointment, { foreignKey: "clientId", as: "appointments" });
Appointment.belongsTo(User, { foreignKey: "clientId", as: "client" });

module.exports = {
  sequelize,
  User,
  Service,
  Portfolio,
  Inquiry,
  Project,
  Milestone,
  ProjectFile,
  Revision,
  Conversation,
  Message,
  Invoice,
  Payment,
  Appointment,
  BlogPost,
  Testimonial
};
