import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/roles';
import { attachTenantContext } from '../middleware/multiTenancy';
import * as deductionCtrl from '../controllers/deductionController';

const router = Router();

router.use(authenticate);
router.use(attachTenantContext);

router.post('/', authorize(['COMPANY_ADMIN']), deductionCtrl.createDeduction);
router.get('/', authorize(['COMPANY_ADMIN','MANAGER']), deductionCtrl.getDeductions);
router.get('/:id', authorize(['COMPANY_ADMIN','MANAGER']), deductionCtrl.getDeductionById);
router.put('/:id', authorize(['COMPANY_ADMIN']), deductionCtrl.updateDeduction);
router.delete('/:id', authorize(['COMPANY_ADMIN']), deductionCtrl.deleteDeduction);
router.get('/apply/gross', authorize(['COMPANY_ADMIN','MANAGER','EMPLOYEE']), deductionCtrl.getDeductionsForGross);

export default router;
