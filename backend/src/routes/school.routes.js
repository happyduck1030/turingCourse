import express from 'express';
import * as schoolController from '../controllers/school.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/detail/:id', authenticate, schoolController.getSchoolDetail);
router.get('/detail/code', authenticate, schoolController.getSchoolByCode);
router.get('/detail/all', schoolController.getAllSchools);

export default router;



