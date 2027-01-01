import { Router } from 'express'
import {
    diagnose,
    saveDiagnosis,
    getUserDiagnoses,
    updateDiagnosis,
    deleteDiagnosis,
} from '../controllers/diagnosisController.js'
import { requireAuth } from '../middleware/requireAuth.js'

const router = Router()

// Every diagnosis route needs a logged-in user
router.use(requireAuth)

// POST /api/diagnose - Analyze plant image for diseases
router.post('/', diagnose)

// POST /api/diagnose/save - Save diagnosis to history
router.post('/save', saveDiagnosis)

// GET /api/diagnoses - Get the current user's diagnosis history
router.get('/', getUserDiagnoses)

// PUT /api/diagnoses/:diagnosisId - Update a diagnosis
router.put('/:diagnosisId', updateDiagnosis)

// DELETE /api/diagnoses/:diagnosisId - Delete a diagnosis
router.delete('/:diagnosisId', deleteDiagnosis)

export default router
