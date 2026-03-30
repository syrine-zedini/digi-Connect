// src/controllers/inscriptions.controller.js
const pool = require('../config/db');

// ════════════════════════════════════════════════════════════
//  POST /api/inscriptions  — Créer une inscription
// ════════════════════════════════════════════════════════════
async function createInscription(req, res, next) {
  const {
    prenom, nom, telephone, email, ville, tranche_age,
    profil,
    organisation, secteur, linkedin_instagram,
    sessions,
    source_decouverte, objectif_principal, attentes_specifiques,
    consentement_photo, consentement_cgu,
  } = req.body;

  const sql = `
    INSERT INTO inscriptions (
      prenom, nom, telephone, email, ville, tranche_age,
      profil,
      organisation, secteur, linkedin_instagram,
      sessions,
      source_decouverte, objectif_principal, attentes_specifiques,
      consentement_photo, consentement_cgu
    ) VALUES (
      $1,$2,$3,$4,$5,$6,
      $7,
      $8,$9,$10,
      $11,
      $12,$13,$14,
      $15,$16
    )
    RETURNING id, prenom, nom, email, statut, created_at;
  `;

  const values = [
    prenom, nom, telephone, email, ville || null, tranche_age,
    profil,
    organisation || null, secteur || null, linkedin_instagram || null,
    sessions,
    source_decouverte, objectif_principal, attentes_specifiques || null,
    consentement_photo, consentement_cgu,
  ];

  try {
    const { rows } = await pool.query(sql, values);
    return res.status(201).json({
      success: true,
      message: '🎉 Inscription confirmée ! Vous recevrez un email de rappel 48h avant l\'événement.',
      data: rows[0],
    });
  } catch (err) {
    next(err);
  }
}

// ════════════════════════════════════════════════════════════
//  GET /api/inscriptions  — Lister toutes les inscriptions
// ════════════════════════════════════════════════════════════
async function getAllInscriptions(req, res, next) {
  // Filtres optionnels via query params : ?statut=confirmed&profil=Freelance
  const { statut, profil, page = 1, limit = 20 } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  const conditions = [];
  const values     = [];
  let   idx        = 1;

  if (statut) { conditions.push(`statut = $${idx++}`); values.push(statut); }
  if (profil) { conditions.push(`profil = $${idx++}`); values.push(profil); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  try {
    const countRes = await pool.query(
      `SELECT COUNT(*) FROM inscriptions ${where}`,
      values
    );
    const total = parseInt(countRes.rows[0].count);

    const { rows } = await pool.query(
      `SELECT
          id, prenom, nom, email, telephone, ville, tranche_age,
          profil, organisation, secteur, sessions,
          source_decouverte, objectif_principal,
          consentement_photo, statut, created_at
       FROM inscriptions
       ${where}
       ORDER BY created_at DESC
       LIMIT $${idx++} OFFSET $${idx++}`,
      [...values, parseInt(limit), offset]
    );

    return res.json({
      success: true,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) },
      data: rows,
    });
  } catch (err) {
    next(err);
  }
}

// ════════════════════════════════════════════════════════════
//  GET /api/inscriptions/:id  — Récupérer une inscription
// ════════════════════════════════════════════════════════════
async function getInscriptionById(req, res, next) {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM inscriptions WHERE id = $1',
      [req.params.id]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Inscription introuvable.' });
    }
    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
}

// ════════════════════════════════════════════════════════════
//  PATCH /api/inscriptions/:id/statut  — Changer le statut
// ════════════════════════════════════════════════════════════
async function updateStatut(req, res, next) {
  const { statut } = req.body;
  const allowed = ['confirmed', 'cancelled', 'attended'];

  if (!statut || !allowed.includes(statut)) {
    return res.status(422).json({
      success: false,
      message: `Statut invalide. Valeurs autorisées : ${allowed.join(', ')}.`,
    });
  }

  try {
    const { rows } = await pool.query(
      `UPDATE inscriptions SET statut = $1 WHERE id = $2
       RETURNING id, prenom, nom, email, statut, updated_at`,
      [statut, req.params.id]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Inscription introuvable.' });
    }
    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
}

// ════════════════════════════════════════════════════════════
//  DELETE /api/inscriptions/:id  — Supprimer une inscription
// ════════════════════════════════════════════════════════════
async function deleteInscription(req, res, next) {
  try {
    const { rowCount } = await pool.query(
      'DELETE FROM inscriptions WHERE id = $1',
      [req.params.id]
    );
    if (!rowCount) {
      return res.status(404).json({ success: false, message: 'Inscription introuvable.' });
    }
    return res.json({ success: true, message: 'Inscription supprimée.' });
  } catch (err) {
    next(err);
  }
}

// ════════════════════════════════════════════════════════════
//  GET /api/inscriptions/stats  — Statistiques globales
// ════════════════════════════════════════════════════════════
async function getStats(req, res, next) {
  try {
    const statsRes = await pool.query('SELECT * FROM stats_inscriptions');
    const profilsRes = await pool.query(`
      SELECT profil, COUNT(*)::int AS total
      FROM inscriptions
      GROUP BY profil ORDER BY total DESC
    `);
    const sessionsRes = await pool.query(`
      SELECT session, COUNT(*)::int AS total
      FROM inscriptions, UNNEST(sessions) AS session
      GROUP BY session ORDER BY total DESC
    `);

    return res.json({
      success: true,
      data: {
        global:   statsRes.rows[0],
        profils:  profilsRes.rows,
        sessions: sessionsRes.rows,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createInscription,
  getAllInscriptions,
  getInscriptionById,
  updateStatut,
  deleteInscription,
  getStats,
};
