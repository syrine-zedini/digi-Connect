// src/middleware/validate.js
const { body, validationResult } = require('express-validator');

// ── Règles de validation pour POST /inscriptions ─────────────
const inscriptionRules = [
  // Section 01
  body('prenom')
    .trim().notEmpty().withMessage('Le prénom est obligatoire.')
    .isLength({ max: 100 }).withMessage('Prénom trop long (max 100 car.).'),

  body('nom')
    .trim().notEmpty().withMessage('Le nom est obligatoire.')
    .isLength({ max: 100 }).withMessage('Nom trop long (max 100 car.).'),

  body('telephone')
    .trim().notEmpty().withMessage('Le téléphone est obligatoire.')
    .matches(/^[\+]?[\d\s\-\(\)]{7,20}$/)
    .withMessage('Numéro de téléphone invalide.'),

  body('email')
    .trim().notEmpty().withMessage("L'email est obligatoire.")
    .isEmail().withMessage('Adresse email invalide.')
    .normalizeEmail(),

  body('ville')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 100 }).withMessage('Ville trop longue.'),

  body('tranche_age')
    .notEmpty().withMessage("La tranche d'âge est obligatoire.")
    .isIn(['18 – 25 ans','26 – 35 ans','36 – 45 ans','46 ans et plus'])
    .withMessage("Tranche d'âge invalide."),

  // Section 02
  body('profil')
    .notEmpty().withMessage('Le profil est obligatoire.')
    .isIn([
      'Startup / Entrepreneur','Petite entreprise','Agence marketing',
      'Freelance','Étudiant(e)','Créateur de contenu','Autre'
    ])
    .withMessage('Profil invalide.'),

  // Section 03 (optionnels)
  body('organisation')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 200 }),

  body('secteur')
    .optional({ checkFalsy: true })
    .isIn([
      '','Tech & Digital','Alimentation & Restauration','Santé',
      'Éducation','Commerce & Retail','Services','Créatif & Médias','Autre'
    ])
    .withMessage('Secteur invalide.'),

  body('linkedin_instagram')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 255 }),

  // Section 04
  body('sessions')
    .isArray({ min: 1 }).withMessage('Sélectionnez au moins une session.')
    .custom((arr) => {
      const valid = [
        'Panel 1 — Offline to Online','Panel 2 — Digital Power Talk',
        'AI Marketing Challenge','Sessions B2B Networking',
        'Espace exposition','Réseautage libre'
      ];
      return arr.every(s => valid.includes(s));
    })
    .withMessage('Session(s) invalide(s).'),

  // Section 05
  body('source_decouverte')
    .notEmpty().withMessage('La source de découverte est obligatoire.')
    .isIn(['Instagram / Facebook','LinkedIn','Bouche à oreille','Réseau JCI','Autre'])
    .withMessage('Source invalide.'),

  body('objectif_principal')
    .notEmpty().withMessage("L'objectif est obligatoire.")
    .isIn([
      'Trouver une agence digitale','Réseauter avec des pairs',
      'Apprendre de nouvelles stratégies','Découvrir les outils IA','Autre'
    ])
    .withMessage('Objectif invalide.'),

  body('attentes_specifiques')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 1000 }),

  // Consentements
  body('consentement_photo')
    .isBoolean().withMessage('Consentement photo invalide.'),

  body('consentement_cgu')
    .isBoolean().withMessage('Consentement CGU invalide.')
    .custom(val => val === true)
    .withMessage('Vous devez accepter les conditions générales.'),
];

// ── Middleware de vérification des résultats ─────────────────
function checkValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Données invalides.',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg })),
    });
  }
  next();
}

module.exports = { inscriptionRules, checkValidation };
