import { Router } from 'express';
import * as c from '../controllers/report.controller';
import { requireAdmin } from '../middleware/auth';
import { upload } from '../middleware/upload';
import { validate } from '../middleware/validate';
import { asyncHandler } from '../utils/async-handler';
import { idParam, updateReportStatusSchema } from '../validations/report.validation';

const router = Router();

router.get('/', asyncHandler(c.list));
router.get('/:id', validate(idParam, 'params'), asyncHandler(c.detail));
// multipart/form-data: title, description, image (opsional, JPG/PNG maks 5 MB)
router.post('/', upload.single('image'), asyncHandler(c.create));
router.patch(
  '/:id/status',
  requireAdmin,
  validate(idParam, 'params'),
  validate(updateReportStatusSchema),
  asyncHandler(c.updateStatus),
);
router.delete('/:id', validate(idParam, 'params'), asyncHandler(c.remove));

export default router;
