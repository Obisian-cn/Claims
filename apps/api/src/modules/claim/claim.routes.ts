import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/auth';
import { upload } from '../../middlewares/upload';
import { Role } from 'types';
import * as controller from './claim.controller';

const router = Router();

router.post('/', authenticate, authorize([Role.VENDOR]), upload.fields([
  { name: 'supportingDocs', maxCount: 1 },
  { name: 'policyCoverage', maxCount: 1 },
  { name: 'compliance', maxCount: 1 }
]), controller.createClaim);
router.get('/', authenticate, controller.getClaims);
router.get('/:id', authenticate, controller.getClaimById);

router.post('/:id/validate', authenticate, authorize([Role.VALIDATOR]), controller.validateClaim);
router.post('/:id/approve', authenticate, authorize([Role.MANAGER]), controller.approveClaim);
router.post('/:id/send-to-finance', authenticate, authorize([Role.MANAGER]), controller.sendToFinance);
router.post('/:id/close', authenticate, authorize([Role.MANAGER]), controller.closeClaim);

// Dummy webhook for settlement
router.post('/:id/settled', controller.handleSettlementWebhook);

export { router as claimRoutes };
