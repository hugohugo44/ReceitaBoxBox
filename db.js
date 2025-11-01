// db.js (corrigido)
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const ROOT_DIR = path.resolve(__dirname);
const DB_FILE = path.join(ROOT_DIR, 'receitaBox.db');
const MIGRATION_FILE = path.join(ROOT_DIR, 'migrations.sql');

const db = new sqlite3.Database(DB_FILE, (err) => {
  if (err) {
    console.error('❌ Erro ao abrir o banco de dados:', err.message);
    process.exit(1);
  }
  console.log(`📦 Conectado ao SQLite: ${DB_FILE}`);
});

// Promise que aplica migrations (se houver) e sinaliza quando pronto
db.ready = new Promise((resolve) => {
  if (!fs.existsSync(MIGRATION_FILE)) {
    console.warn('⚠️  Nenhum arquivo migrations.sql encontrado em:', MIGRATION_FILE);
    return resolve();
  }

  fs.readFile(MIGRATION_FILE, 'utf8', (err, sql) => {
    if (err) {
      console.error('❌ Erro ao ler migrations.sql:', err.message);
      return resolve();
    }
    db.exec(sql, (err2) => {
      if (err2) {
        console.error('❌ Erro ao aplicar migrations:', err2.message);
      } else {
        console.log('✅ Migrations aplicadas com sucesso.');
      }
      resolve();
    });
  });
});

module.exports = db;
