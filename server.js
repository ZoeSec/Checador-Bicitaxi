const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 1. CONEXIÓN A BD (AHORA CON CONTROL DE DINERO Y FILA)
const db = new sqlite3.Database('./bicitaxis.db', (err) => {
    if (err) {
        console.error('Error en BD:', err.message);
    } else {
        console.log('✅ Base de datos SQLite lista (V3: Caja y Rol).');
        db.run(`CREATE TABLE IF NOT EXISTS bicis (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            economico TEXT,
            modelo TEXT,
            placa TEXT,
            estado TEXT,
            chofer_nombre TEXT,
            chofer_telefono TEXT,
            hora_salida DATETIME,
            hora_llegada DATETIME,
            cuotas_pagadas REAL DEFAULT 0
        )`);
    }
});

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'dashboard.html')));
app.get('/flotilla', (req, res) => res.sendFile(path.join(__dirname, 'public', 'flotilla.html')));

app.get('/api/bicis', (req, res) => {
    db.all("SELECT * FROM bicis", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

app.post('/api/bicis', (req, res) => {
    const { modelo, placa, estado, chofer_nombre, chofer_telefono } = req.body;
    
    // Si inicia en base, le marcamos su hora de llegada para formarlo en la fila
    const hora_salida = estado === 'En Ruta' ? new Date().toISOString() : null;
    const hora_llegada = estado === 'Disponible' ? new Date().toISOString() : null;
    
    const query = `INSERT INTO bicis (economico, modelo, placa, estado, chofer_nombre, chofer_telefono, hora_salida, hora_llegada) VALUES ('TEMP', ?, ?, ?, ?, ?, ?, ?)`;
    
    db.run(query, [modelo, placa, estado, chofer_nombre, chofer_telefono, hora_salida, hora_llegada], function(err) {
        if (err) return res.status(400).json({ error: err.message });
        const newId = this.lastID;
        const idGenerado = `BICI-${newId.toString().padStart(3, '0')}`;
        db.run(`UPDATE bicis SET economico = ? WHERE id = ?`, [idGenerado, newId], () => {
            res.json({ id: newId, economico: idGenerado, mensaje: "Guardado con éxito" });
        });
    });
});

app.delete('/api/bicis/:id', (req, res) => {
    db.run(`DELETE FROM bicis WHERE id = ?`, req.params.id, function(err) {
        res.json({ mensaje: "Bici eliminada" });
    });
});

// ESTADÍSTICAS (Ahora incluye la suma de dinero)
app.get('/api/stats', (req, res) => {
    db.all("SELECT estado, cuotas_pagadas FROM bicis", [], (err, rows) => {
        let total = rows.length;
        let enRuta = 0; let enTaller = 0; let base = 0;
        let dineroTotal = 0;

        rows.forEach(bici => {
            if (bici.estado === 'En Ruta') enRuta++;
            if (bici.estado === 'En Taller') enTaller++;
            if (bici.estado === 'Disponible') base++;
            dineroTotal += (bici.cuotas_pagadas || 0);
        });

        let activas = base + enRuta;
        let disponibilidad = total === 0 ? 0 : ((activas / total) * 100).toFixed(1);

        res.json({ total, activas, enTaller, disponibilidad, base, enRuta, caja: dineroTotal });
    });
});

// FLUJO DE TRABAJO AVANZADO (Cobra dinero y maneja tiempos)
app.put('/api/bicis/:id', (req, res) => {
    const { estado, pago } = req.body;
    
    let query = `UPDATE bicis SET estado = ?`;
    let params = [estado];

    if (estado === 'En Ruta') {
        query += `, hora_salida = ?, hora_llegada = NULL`;
        params.push(new Date().toISOString());
    } else if (estado === 'Disponible') {
        query += `, hora_salida = NULL, hora_llegada = ?`;
        params.push(new Date().toISOString());
    }

    if (pago) {
        query += `, cuotas_pagadas = cuotas_pagadas + ?`;
        params.push(Number(pago));
    }

    query += ` WHERE id = ?`;
    params.push(req.params.id);

    db.run(query, params, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ mensaje: `Actualizado correctamente` });
    });
});

app.listen(PORT, () => console.log(`🚲 Checador corriendo en http://localhost:${PORT}`));