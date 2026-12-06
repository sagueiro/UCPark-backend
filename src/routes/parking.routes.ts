import { Router } from 'express';
import * as c from '../controllers/parking.controller';
import { apiKeyOrAuth, authenticate, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { asyncHandler } from '../utils/async-handler';
import { slotCodeParam, slotQuerySchema, updateSlotSchema } from '../validations/parking.validation';

const router = Router();

// baca: API key Android atau JWT
router.get('/summary', apiKeyOrAuth, asyncHandler(c.summary));
router.get('/sectors', apiKeyOrAuth, asyncHandler(c.sectors));
router.get('/slots', apiKeyOrAuth, validate(slotQuerySchema, 'query'), asyncHandler(c.slots));
router.get('/slots/:code', apiKeyOrAuth, validate(slotCodeParam, 'params'), asyncHandler(c.slot));

// tulis: khusus admin / satpam
router.patch(
  '/slots/:code',
  authenticate,
  requireAdmin,
  validate(slotCodeParam, 'params'),
  validate(updateSlotSchema),
  asyncHandler(c.updateSlot),
);
router.post(
  '/slots/:code/toggle',
  authenticate,
  requireAdmin,
  validate(slotCodeParam, 'params'),
  asyncHandler(c.toggleSlot),
);

export default router;
