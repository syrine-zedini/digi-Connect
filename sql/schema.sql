-- ============================================================
--  DIGI-CONNECT — Schéma PostgreSQL
--  Crée la base et toutes les tables nécessaires
-- ============================================================

-- Extension pour UUID
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── Table principale des inscriptions ───────────────────────
CREATE TABLE IF NOT EXISTS inscriptions (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Section 01 : Informations personnelles
  prenom           VARCHAR(100) NOT NULL,
  nom              VARCHAR(100) NOT NULL,
  telephone        VARCHAR(20)  NOT NULL,
  email            VARCHAR(255) NOT NULL UNIQUE,
  ville            VARCHAR(100),
  tranche_age      VARCHAR(20)  NOT NULL,
    CONSTRAINT chk_tranche_age CHECK (
      tranche_age IN ('18 – 25 ans','26 – 35 ans','36 – 45 ans','46 ans et plus')
    ),

  -- Section 02 : Profil
  profil           VARCHAR(50)  NOT NULL,
    CONSTRAINT chk_profil CHECK (
      profil IN (
        'Startup / Entrepreneur','Petite entreprise','Agence marketing',
        'Freelance','Étudiant(e)','Créateur de contenu','Autre'
      )
    ),

  -- Section 03 : Informations professionnelles
  organisation     VARCHAR(200),
  secteur          VARCHAR(100),
  linkedin_instagram VARCHAR(255),

  -- Section 04 : Sessions souhaitées (tableau)
  sessions         TEXT[]       NOT NULL DEFAULT '{}',

  -- Section 05 : Découverte & attentes
  source_decouverte VARCHAR(50) NOT NULL,
    CONSTRAINT chk_source CHECK (
      source_decouverte IN (
        'Instagram / Facebook','LinkedIn','Bouche à oreille','Réseau JCI','Autre'
      )
    ),
  objectif_principal VARCHAR(60) NOT NULL,
    CONSTRAINT chk_objectif CHECK (
      objectif_principal IN (
        'Trouver une agence digitale','Réseauter avec des pairs',
        'Apprendre de nouvelles stratégies','Découvrir les outils IA','Autre'
      )
    ),
  attentes_specifiques TEXT,

  -- Consentements
  consentement_photo     BOOLEAN NOT NULL DEFAULT FALSE,
  consentement_cgu       BOOLEAN NOT NULL,

  -- Métadonnées
  statut           VARCHAR(20)  NOT NULL DEFAULT 'confirmed',
  created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ── Index pour les recherches fréquentes ────────────────────
CREATE INDEX IF NOT EXISTS idx_inscriptions_email   ON inscriptions(email);
CREATE INDEX IF NOT EXISTS idx_inscriptions_statut  ON inscriptions(statut);
CREATE INDEX IF NOT EXISTS idx_inscriptions_created ON inscriptions(created_at DESC);

-- ── Trigger : mise à jour automatique de updated_at ─────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_inscriptions_updated_at ON inscriptions;
CREATE TRIGGER trg_inscriptions_updated_at
  BEFORE UPDATE ON inscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── Vue statistiques ─────────────────────────────────────────
CREATE OR REPLACE VIEW stats_inscriptions AS
SELECT
  COUNT(*)                                          AS total,
  COUNT(*) FILTER (WHERE statut = 'confirmed')      AS confirmees,
  COUNT(*) FILTER (WHERE statut = 'cancelled')      AS annulees,
  COUNT(*) FILTER (WHERE consentement_photo = TRUE) AS avec_photo,
  -- Répartition profils
  COUNT(*) FILTER (WHERE profil = 'Startup / Entrepreneur')  AS profil_startup,
  COUNT(*) FILTER (WHERE profil = 'Étudiant(e)')             AS profil_etudiant,
  COUNT(*) FILTER (WHERE profil = 'Freelance')               AS profil_freelance,
  -- Répartition sources
  COUNT(*) FILTER (WHERE source_decouverte = 'Instagram / Facebook') AS src_instagram,
  COUNT(*) FILTER (WHERE source_decouverte = 'LinkedIn')             AS src_linkedin,
  COUNT(*) FILTER (WHERE source_decouverte = 'Bouche à oreille')     AS src_bouche
FROM inscriptions;
