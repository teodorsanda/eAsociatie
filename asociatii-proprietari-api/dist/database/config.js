"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sequelize = void 0;
exports.testConnection = testConnection;
exports.syncDatabase = syncDatabase;
const sequelize_1 = require("sequelize");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, NODE_ENV } = process.env;
const isProduction = NODE_ENV === 'production';
exports.sequelize = new sequelize_1.Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
    host: DB_HOST,
    port: parseInt(DB_PORT || '5432'),
    dialect: 'postgres',
    logging: isProduction ? false : console.log,
    pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000,
    },
    dialectOptions: {
        ssl: isProduction
            ? {
                rejectUnauthorized: false,
            }
            : false,
    },
    define: {
        timestamps: true,
        underscored: true,
        freezeTableName: true,
    },
});
async function testConnection() {
    try {
        await exports.sequelize.authenticate();
        console.log('✅ Database connection established successfully.');
    }
    catch (error) {
        console.error('❌ Unable to connect to the database:', error);
        throw error;
    }
}
async function syncDatabase() {
    try {
        await exports.sequelize.sync({ alter: !isProduction });
        console.log('✅ Database synchronized successfully.');
    }
    catch (error) {
        console.error('❌ Error synchronizing database:', error);
        throw error;
    }
}
//# sourceMappingURL=config.js.map