// src/middleware/errorHandler.js

function errorHandler(err, req, res, next) {
  console.error('🔴 Erreur serveur :', err);

  // Violation de contrainte unique PostgreSQL (ex: email déjà inscrit)
  if (err.code === '23505') {
    return res.status(409).json({
      success: false,
      message: 'Cette adresse email est déjà inscrite.',
    });
  }

  // Violation de contrainte CHECK
  if (err.code === '23514') {
    return res.status(422).json({
      success: false,
      message: 'Une valeur fournie ne respecte pas les contraintes.',
    });
  }

  res.status(500).json({
    success: false,
    message: 'Erreur serveur interne. Veuillez réessayer.',
  });
}

module.exports = errorHandler;
