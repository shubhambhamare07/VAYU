"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const adapter_better_sqlite3_1 = require("@prisma/adapter-better-sqlite3");
const path_1 = __importDefault(require("path"));
// Resolve database path relative to the runtime environment
const dbPath = path_1.default.resolve(__dirname, '../prisma/vayu.db');
const adapter = new adapter_better_sqlite3_1.PrismaBetterSqlite3({
    url: `file:${dbPath}`
});
const prisma = new client_1.PrismaClient({ adapter });
exports.default = prisma;
