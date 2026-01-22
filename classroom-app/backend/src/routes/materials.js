const express = require('express');
const {
    createMaterial,
    getMaterials,
    deleteMaterial,
} = require('../controllers/materialController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/', createMaterial);
router.get('/classroom/:classroomId', getMaterials);
router.delete('/:id', deleteMaterial);

module.exports = router;
