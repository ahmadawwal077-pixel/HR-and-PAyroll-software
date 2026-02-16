import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/roles';
import { attachTenantContext } from '../middleware/multiTenancy';
import * as salaryCtrl from '../controllers/salaryController';

const router = Router();

// Multi-tenancy enforcement
router.use(authenticate);
router.use(attachTenantContext);

router.post('/', authorize(['COMPANY_ADMIN']), salaryCtrl.createSalary);
router.get('/employee/:id', authorize(['COMPANY_ADMIN','MANAGER']), salaryCtrl.listSalaryByEmployee);
router.get('/current/:id', authorize(['COMPANY_ADMIN','MANAGER','EMPLOYEE']), salaryCtrl.getCurrentSalary);
router.put('/:id', authorize(['COMPANY_ADMIN']), salaryCtrl.updateSalary);
router.delete('/:id', authorize(['COMPANY_ADMIN']), salaryCtrl.deleteSalary);
router.get('/report/payroll', authorize(['COMPANY_ADMIN']), salaryCtrl.getSalaryReport);

export default router;
