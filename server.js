import express from "express";
import sqlite3 from "sqlite3";
import { open } from "sqlite";

const app = express();
app.use(express.json());

// --- Conexión a SQLite ---
let db;
(async () => {
  db = await open({
    filename: './database.db',
    driver: sqlite3.Database
  });
  await db.exec(`
    CREATE TABLE IF NOT EXISTS productos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      precio REAL NOT NULL,
      cantidad INTEGER NOT NULL
    )
  `);
})();

// --- Endpoints CRUD ---
// Crear
app.post('/productos', async (req, res) => {
  const { nombre, precio, cantidad } = req.body;
  const result = await db.run(
    'INSERT INTO productos (nombre, precio, cantidad) VALUES (?, ?, ?)',
    [nombre, precio, cantidad]
  );
  res.json({ id: result.lastID, nombre, precio, cantidad });
});

// Listar todos
app.get('/productos', async (req, res) => {
  const productos = await db.all('SELECT * FROM productos');
  res.json(productos);
});

// Buscar por ID
app.get('/productos/:id', async (req, res) => {
  const producto = await db.get('SELECT * FROM productos WHERE id = ?', [req.params.id]);
  if (producto) res.json(producto);
  else res.status(404).json({ error: "Producto no encontrado" });
});

// Eliminar
app.delete('/productos/:id', async (req, res) => {
  const result = await db.run('DELETE FROM productos WHERE id = ?', [req.params.id]);
  res.json({ deleted: result.changes > 0 });
});

// Buscar por precio mayor o igual a X
app.get('/productos/precio/mayor/:valor', async (req, res) => {
  const productos = await db.all('SELECT * FROM productos WHERE precio >= ?', [req.params.valor]);
  res.json(productos);
});

// Consulta agrupada: promedio del precio
app.get('/productos/estadisticas/promedio', async (req, res) => {
  const promedio = await db.get('SELECT AVG(precio) as promedio_precio FROM productos');
  res.json(promedio);
});

app.listen(3000, () => console.log("✅ Servidor escuchando en http://localhost:3000"));
