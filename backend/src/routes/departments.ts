import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/roles';
import { attachTenantContext } from '../middleware/multiTenancy';
import * as deptCtrl from '../controllers/departmentController';

const router = Router();

// Multi-tenancy enforcement: all department operations scoped to user's company
router.use(authenticate);
router.use(attachTenantContext);

router.post('/', authorize(['COMPANY_ADMIN','MANAGER']), deptCtrl.createDepartment);
router.get('/', authorize(['COMPANY_ADMIN','MANAGER','EMPLOYEE']), deptCtrl.listDepartments);
router.get('/:id', authorize(['COMPANY_ADMIN','MANAGER','EMPLOYEE']), deptCtrl.getDepartment);
router.put('/:id', authorize(['COMPANY_ADMIN','MANAGER']), deptCtrl.updateDepartment);
router.delete('/:id', authorize(['COMPANY_ADMIN']), deptCtrl.deleteDepartment);

export default router;
