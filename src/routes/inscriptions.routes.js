// src/routes/inscriptions.routes.js
const express = require('express');
const router  = express.Router();

const {
  createInscription,
  getAllInscriptions,
  getInscriptionById,
  updateStatut,
  deleteInscription,
  getStats,
} = require('../controllers/inscriptions.controller');

const { inscriptionRules, checkValidation } = require('../middleware/validate');

// ─────────────────────────────────────────────────────────────
//  ROUTES
// ─────────────────────────────────────────────────────────────

/**
 * @route   POST /api/inscriptions
 * @desc    Créer une nouvelle inscription (soumission du formulaire)
 * @access  Public
 */
router.post('/', inscriptionRules, checkValidation, createInscription);

/**
 * @route   GET /api/inscriptions
 * @desc    Lister toutes les inscriptions (avec pagination & filtres)
 * @access  Protégé (admin)
 * @query   statut, profil, page, limit
 */
router.get('/', getAllInscriptions);

/**
 * @route   GET /api/inscriptions/stats
 * @desc    Statistiques globales de l'événement
 * @access  Protégé (admin)
 */
router.get('/stats', getStats);

/**
 * @route   GET /api/inscriptions/:id
 * @desc    Récupérer une inscription par son UUID
 * @access  Protégé (admin)
 */
router.get('/:id', getInscriptionById);

/**
 * @route   PATCH /api/inscriptions/:id/statut
 * @desc    Mettre à jour le statut (confirmed | cancelled | attended)
 * @access  Protégé (admin)
 */
router.patch('/:id/statut', updateStatut);

/**
 * @route   DELETE /api/inscriptions/:id
 * @desc    Supprimer une inscription
 * @access  Protégé (admin)
 */
router.delete('/:id', deleteInscription);

module.exports = router;
