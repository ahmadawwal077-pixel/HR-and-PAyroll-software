"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const debugController_1 = require("../controllers/debugController");
const router = (0, express_1.Router)();
// No auth for quick dev inspection
router.get('/leaves', debugController_1.getRecentLeaves);
router.get('/employees', debugController_1.getEmployees);
router.post('/fix-leaves', debugController_1.fixLeavesManager);
exports.default = router;
