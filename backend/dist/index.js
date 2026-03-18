"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const morgan_1 = __importDefault(require("morgan"));
const cors_1 = __importDefault(require("cors"));
const db_1 = require("./config/db");
const auth_1 = __importDefault(require("./routes/auth"));
const employees_1 = __importDefault(require("./routes/employees"));
const employee_1 = __importDefault(require("./routes/employee"));
const password_1 = __importDefault(require("./routes/password"));
const departments_1 = __importDefault(require("./routes/departments"));
const salaries_1 = __importDefault(require("./routes/salaries"));
const company_1 = __importDefault(require("./routes/company"));
const deductions_1 = __importDefault(require("./routes/deductions"));
const manager_1 = __importDefault(require("./routes/manager"));
const messaging_1 = __importDefault(require("./routes/messaging"));
const debug_1 = __importDefault(require("./routes/debug"));
const recruitment_1 = __importDefault(require("./routes/recruitment"));
const errorHandler_1 = require("./utils/errorHandler");
const logger_1 = __importDefault(require("./utils/logger"));
// morgan -> winston stream
const stream = { write: (message) => logger_1.default.info(message.trim()) };
dotenv_1.default.config();
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use((0, morgan_1.default)('dev', { stream }));
app.use((0, cors_1.default)({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));
(0, db_1.connectDB)();
app.use('/api/auth', auth_1.default);
app.use('/api/company', company_1.default);
app.use('/api/employees', employees_1.default);
app.use('/api/employee', employee_1.default);
app.use('/api/password', password_1.default);
app.use('/api/departments', departments_1.default);
app.use('/api/salaries', salaries_1.default);
app.use('/api/deductions', deductions_1.default);
app.use('/api/manager', manager_1.default);
app.use('/api/messages', messaging_1.default);
app.use('/api/debug', debug_1.default);
app.use('/api/recruitment', recruitment_1.default);
app.use(errorHandler_1.errorHandler);
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
