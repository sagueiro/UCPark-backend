import { Router } from 'express';
import * as c from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { asyncHandler } from '../utils/async-handler';
import { loginSchema, registerSchema, updateProfileSchema } from '../validations/auth.validation';

const router = Router();

router.post('/register', validate(registerSchema), asyncHandler(c.register));
router.post('/login', validate(loginSchema), asyncHandler(c.login));
router.get('/me', authenticate, asyncHandler(c.me));
router.patch('/me', authenticate, validate(updateProfileSchema), asyncHandler(c.updateMe));

export default router;
