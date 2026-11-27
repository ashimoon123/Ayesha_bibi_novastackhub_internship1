const { Sequelize } = require("sequelize");
const mysql = require("mysql2/promise");

const dbHost = process.env.DB_HOST || "localhost";
const dbPort = Number(process.env.DB_PORT) || 3306;
const dbUser = process.env.DB_USER || "root";
const dbPass = process.env.DB_PASS || "";
const dbName = process.env.DB_NAME || "aurum_agency";

const sequelize = new Sequelize(dbName, dbUser, dbPass, {
  host: dbHost,
  port: dbPort,
  dialect: "mysql",
  logging: false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

async function connectDatabase() {
  // Step 1: Ensure MySQL database exists (auto-create if missing)
  const connection = await mysql.createConnection({
    host: dbHost,
    port: dbPort,
    user: dbUser,
    password: dbPass
  });
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
  await connection.end();

  // Step 2: Authenticate and sync Sequelize models
  await sequelize.authenticate();
  console.log(`[MySQL] Successfully connected to database: ${dbName}`);

  // Auto-sync schema tables
  await sequelize.sync({ alter: true });
  console.log("[MySQL] All tables synced successfully.");
}

module.exports = { sequelize, connectDatabase };
