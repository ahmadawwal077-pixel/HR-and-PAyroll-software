"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const roles_1 = require("../middleware/roles");
const multiTenancy_1 = require("../middleware/multiTenancy");
const deptCtrl = __importStar(require("../controllers/departmentController"));
const router = (0, express_1.Router)();
// Multi-tenancy enforcement: all department operations scoped to user's company
router.use(auth_1.authenticate);
router.use(multiTenancy_1.attachTenantContext);
router.post('/', (0, roles_1.authorize)(['COMPANY_ADMIN', 'MANAGER']), deptCtrl.createDepartment);
router.get('/', (0, roles_1.authorize)(['COMPANY_ADMIN', 'MANAGER', 'EMPLOYEE']), deptCtrl.listDepartments);
router.get('/:id', (0, roles_1.authorize)(['COMPANY_ADMIN', 'MANAGER', 'EMPLOYEE']), deptCtrl.getDepartment);
router.put('/:id', (0, roles_1.authorize)(['COMPANY_ADMIN', 'MANAGER']), deptCtrl.updateDepartment);
router.delete('/:id', (0, roles_1.authorize)(['COMPANY_ADMIN']), deptCtrl.deleteDepartment);
exports.default = router;
