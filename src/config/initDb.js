// src/config/initDb.js
// Lance ce fichier UNE seule fois : node src/config/initDb.js
require('dotenv').config();
const fs   = require('fs');
const path = require('path');
const pool = require('./db');

async function init() {
  const sql = fs.readFileSync(
    path.join(__dirname, '../../sql/schema.sql'),
    'utf8'
  );
  const client = await pool.connect();
  try {
    await client.query(sql);
    console.log('✅ Schéma PostgreSQL créé avec succès.');
  } catch (err) {
    console.error('❌ Erreur lors de la création du schéma :', err.message);
  } finally {
    client.release();
    await pool.end();
  }
}

init();
