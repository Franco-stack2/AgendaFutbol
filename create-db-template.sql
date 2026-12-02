CREATE DATABASE IF NOT EXISTS AgendaFutbol
    DEFAULT CHARACTER SET utf8mb4;
USE AgendaFutbol;

-- 1. Tabla de canchas
CREATE TABLE canchas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    tipo VARCHAR(50) NOT NULL,
    superficie VARCHAR(50) NOT NULL,
    jugadores_por_equipo INT NOT NULL
);

INSERT INTO canchas (id, nombre, tipo, superficie, jugadores_por_equipo) VALUES
(1, 'Cancha 1', 'Futbol 11', 'Césped sintético', 11),
(2, 'Cancha 2', 'Futbol 5', 'Césped sintético', 5),
(3, 'Cancha 3', 'FutbolSala', 'Césped concreto', 5);

-- 2. Tabla de reservas
CREATE TABLE reservas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cancha_id INT NOT NULL,
    fecha DATE NOT NULL,
    FOREIGN KEY (cancha_id) REFERENCES canchas(id),
    UNIQUE KEY reserva_unica (cancha_id, fecha)
);

-- 3. Tabla de resultados
CREATE TABLE resultados (
    id INT AUTO_INCREMENT PRIMARY KEY,
    equipo1 VARCHAR(100) NOT NULL,
    marcador1 INT NOT NULL,
    equipo2 VARCHAR(100) NOT NULL,
    marcador2 INT NOT NULL,
    cancha_id INT NOT NULL,
    fecha DATE NOT NULL,
    FOREIGN KEY (cancha_id) REFERENCES canchas(id)
);

INSERT INTO resultados (id, equipo1, marcador1, equipo2, marcador2, cancha_id, fecha) VALUES
(1, 'Equipo Azul', 3, 'Equipo Rojo', 2, 1, '2026-10-15'),
(2, 'Equipo Verde', 1, 'Equipo Negro', 1, 2, '2026-10-18');

-- 4. Tabla de contactos
CREATE TABLE contactos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(100) NOT NULL,
    fecha DATE NOT NULL,
    comentario TEXT NOT NULL
);


CREATE TABLE administradores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    contrasena_hash VARCHAR(255) NOT NULL
);

INSERT INTO administradores (usuario, contrasena_hash) 
VALUES ('hola', SHA2('1414', 256));

SELECT * FROM canchas;