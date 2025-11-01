// server.js (corrigido)
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db'); // db.ready estará disponível

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// --- Helpers de banco (Promessas)
function runAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID });
    });
  });
}

function allAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function getAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

// --- Endpoints REST
app.get('/recipes', async (req, res) => {
  try {
    const rows = await allAsync('SELECT * FROM recipes ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar receitas' });
  }
});

app.post('/recipes', async (req, res) => {
  try {
    const { title, ingredients, instructions } = req.body;
    if (!title || !ingredients || !instructions) {
      return res.status(400).json({ error: 'Campos obrigatórios ausentes' });
    }

    const result = await runAsync(
      `INSERT INTO recipes (title, ingredients, instructions)
       VALUES (?, ?, ?)`,
      [title, ingredients, instructions]
    );

    const inserted = await getAsync('SELECT * FROM recipes WHERE id = ?', [result.lastID]);
    res.status(201).json(inserted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao criar receita' });
  }
});

app.delete('/recipes/:id', async (req, res) => {
  try {
    const id = req.params.id;
    await runAsync('DELETE FROM recipes WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao deletar receita' });
  }
});

// --- Servir o front-end
const publicPath = path.join(__dirname, 'public');
app.use(express.static(publicPath));
app.get('/', (req, res) => {
  res.sendFile(path.join(publicPath, 'index.html'));
});

// Inicia o servidor somente depois que o DB estiver pronto (migrations aplicadas)
db.ready.then(() => {
  app.listen(PORT, () => {
    console.log(`🌐 ReceitaBox rodando em http://localhost:${PORT}`);
  });
});
