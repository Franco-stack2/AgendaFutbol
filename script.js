require("dotenv").config();

const express = require("express");
const mysql = require("mysql2/promise");
const path = require("node:path");

const app = express();
const PUERTO = 3000;

const conexion = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3307,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME,
    dateStrings: true
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/canchas", async (req, res) => {
    try {
        const [canchas] = await conexion.query("SELECT * FROM canchas");
        res.json(canchas);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "No se pudieron consultar las canchas" });
    }
});

app.get("/api/reservas", async (req, res) => {
    try {
        const [reservas] = await conexion.query(`
            SELECT reservas.id, reservas.cancha_id, canchas.nombre AS cancha,
                   reservas.fecha
            FROM reservas
            JOIN canchas ON reservas.cancha_id = canchas.id
        `);
        res.json(reservas);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "No se pudieron consultar las reservas" });
    }
});

app.post("/api/reservas", async (req, res) => {
    try {
        const { cancha_id, fecha } = req.body;

        if (!cancha_id || !fecha) {
            return res.status(400).json({
                error: "Cancha y fecha son obligatorias"
            });
        }

        const [resultado] = await conexion.query(
            "INSERT INTO reservas (cancha_id, fecha) VALUES (?, ?)",
            [cancha_id, fecha]
        );

        res.status(201).json({
            id: resultado.insertId,
            mensaje: "Reserva guardada correctamente"
        });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                error: "Esa cancha ya está reservada para esa fecha"
            });
        }
        console.log(error);
        res.status(500).json({ error: "No se pudo guardar la reserva" });
    }
});

app.get("/api/resultados", async (req, res) => {
    try {
        const [resultados] = await conexion.query(`
            SELECT resultados.id, resultados.equipo1, resultados.marcador1,
                   resultados.equipo2, resultados.marcador2,
                   canchas.nombre AS cancha, resultados.fecha
            FROM resultados
            JOIN canchas ON resultados.cancha_id = canchas.id
        `);
        res.json(resultados);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "No se pudieron consultar los resultados" });
    }
});

app.post("/api/resultados", async (req, res) => {
    try {
        const {
            equipo1,
            marcador1,
            equipo2,
            marcador2,
            cancha_id,
            fecha
        } = req.body;

        if (!equipo1 || marcador1 === undefined || !equipo2 ||
            marcador2 === undefined || !cancha_id || !fecha) {
            return res.status(400).json({
                error: "Complete todos los campos del resultado"
            });
        }

        const [resultado] = await conexion.query(
            `INSERT INTO resultados
             (equipo1, marcador1, equipo2, marcador2, cancha_id, fecha)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [equipo1, marcador1, equipo2, marcador2, cancha_id, fecha]
        );

        res.status(201).json({
            id: resultado.insertId,
            mensaje: "Resultado guardado correctamente"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "No se pudo guardar el resultado" });
    }
});

app.get("/api/contactos", async (req, res) => {
    try {
        const [contactos] = await conexion.query(`
            SELECT id, nombre, correo, fecha, comentario
            FROM contactos
            ORDER BY id DESC
        `);
        res.json(contactos);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "No se pudieron consultar los contactos" });
    }
});

app.post("/api/contactos", async (req, res) => {
    try {
        const { nombre, correo, fecha, comentario } = req.body;

        if (!nombre || !correo || !fecha || !comentario) {
            return res.status(400).json({
                error: "Complete todos los campos del contacto"
            });
        }

        const [resultado] = await conexion.query(
            `INSERT INTO contactos (nombre, correo, fecha, comentario)
             VALUES (?, ?, ?, ?)`,
            [nombre, correo, fecha, comentario]
        );

        res.status(201).json({
            id: resultado.insertId,
            mensaje: "mensaje guardado correctamente"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "No se pudo guardar el contacto" });
    }
});

app.post("/api/login", async (req, res, next) => {
    try {
        const { usuario, contrasena } = req.body;

        if (!usuario || !contrasena) {
            return res.status(400).json({ error: "Debe ingresar usuario y contraseña" });
        }

     
        const [filas] = await conexion.query(
            "SELECT id, usuario FROM administradores WHERE usuario = ? AND contrasena_hash = SHA2(?, 256)",
            [usuario, contrasena] // aqui se uso SHA2 es bastante basico pero es mejor que nada la verdad
        );

        if (filas.length === 0) {
            return res.status(401).json({ error: "Usuario o contraseña incorrectos" });
        }

        res.json({ mensaje: "Bienvenido" });

    } catch (error) {
        next(error);
    }
});

app.listen(PUERTO, () => {
    console.log("Servidor activo en el puerto:", PUERTO);
});