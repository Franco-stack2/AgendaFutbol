// Reservas de canchas
const formularioReservas = document.querySelector(".reservas");
const listaReservasAdmin = document.getElementById("listaReservasAdmin");
const listaResultados = document.getElementById("listaResultados");
const reservasHechas = [];
const mensajeContacto = document.getElementById("mensaje");

const formularioContacto = document.querySelector(".formularioContacto");

const formularioDisponibilidad = document.querySelector(".disponibilidad");
let reservasVisibles = false;



async function cargarCanchas() {
    try {
        const respuesta = await fetch("/api/canchas");
        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar las canchas");
        }

        const canchas = await respuesta.json();

        const selectDisponibilidad = document.getElementById("canchaDisponibilidad");
        const selectReserva = document.getElementById("cancha");

        let opcionesDisponibilidad = '<option value="">Seleccione una cancha</option>';
        let opcionesReserva = '<option value="">Elija una cancha</option>';

        for (let i = 0; i < canchas.length; i++) {
            const cancha = canchas[i];

            opcionesDisponibilidad += `<option value="${cancha.id}">${cancha.nombre} - ${cancha.tipo}</option>`;
            opcionesReserva += `<option value="${cancha.id}">${cancha.tipo} (${cancha.nombre.toLowerCase()})</option>`;
        } 

        selectDisponibilidad.innerHTML = opcionesDisponibilidad;
        selectReserva.innerHTML = opcionesReserva;

    } catch (error) {
        console.error("Error al cargar las canchas:", error);
    }
}


 cargarCanchas();


formularioReservas.addEventListener("submit", async function(event) {
    event.preventDefault();

    let cancha = document.getElementById("cancha").value;
    let fecha = document.getElementById("fecha").value;

    if (cancha == "" || fecha == "") {
        alert("Rellene todos los campos");
    } else if (validarReserva(cancha, fecha) == false) {
        alert("Esta cancha ya está reservada para esos datos");
    } else {
        try {
            const respuesta = await fetch("/api/reservas", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    cancha_id: Number(cancha),
                    fecha: fecha
                })
            });
            const resultado = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(resultado.error || "No se pudo guardar la reserva");
            }

            reservasHechas.push({ cancha: cancha, fecha: fecha });
            alert(resultado.mensaje || "Se realizó la reserva correctamente");
            formularioReservas.reset();
            refrescar();
        } catch (error) {
            alert(error.message || "No se pudo guardar la reserva");
        }
    }
});



formularioDisponibilidad.addEventListener("submit", async function(event) {
    event.preventDefault();

    const cancha = document.getElementById("canchaDisponibilidad").value;
    const fecha = document.getElementById("fechaDisponibilidad").value;
    const resultado = document.getElementById("resultadoDisponibilidad");

    if (!cancha || !fecha) {
        resultado.innerHTML = "Seleccione una cancha y una fecha.";
        return;
    }

    try {
        const respuesta = await fetch("/api/reservas");
        const reservas = await respuesta.json();
        let reservada = false;

        for (let i = 0; i < reservas.length; i++) {
            if (reservas[i].cancha_id == cancha &&
                reservas[i].fecha == fecha) {
                reservada = true;
                break;
            }
        }

        if (reservada) {
            resultado.innerHTML = "La cancha ya está reservada.";
        } else {
            resultado.innerHTML = "La cancha está disponible.";
        }
    } catch (error) {
        resultado.innerHTML = "No se pudo consultar la disponibilidad.";
    }
});

function validarReserva(cancha, fecha) {
    for (let i = 0; i < reservasHechas.length; i++) {
        if (reservasHechas[i].cancha == cancha &&
            reservasHechas[i].fecha == fecha) {
            return false;
        }
    }

    return true;
}

document.getElementById("mostrarReservas").addEventListener("click", function() {
    reservasVisibles = true;
    mostrarReservas();
});

async function mostrarResultados() {
    try {
        const respuesta = await fetch("/api/resultados");
        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar los resultados");
        }

        const resultados = await respuesta.json();
        listaResultados.innerHTML = "";

        if (resultados.length == 0) {
            listaResultados.textContent = "No hay resultados guardados";
            return;
        }

        for (let i = 0; i < resultados.length; i++) {
            const resultado = resultados[i];
            const articulo = document.createElement("article");
            const titulo = document.createElement("h3");
            const marcador = document.createElement("p");
            const cancha = document.createElement("p");
            const fecha = document.createElement("p");

            articulo.className = "resultado";
            titulo.textContent = "Partido";
            marcador.textContent = resultado.equipo1 + " " + resultado.marcador1 +
                " - " + resultado.marcador2 + " " + resultado.equipo2;
            cancha.textContent = resultado.cancha;
            fecha.textContent = "Fecha: " + resultado.fecha;

            articulo.append(titulo, marcador, cancha, fecha);
            listaResultados.append(articulo);
        }
    } catch (error) {
        listaResultados.textContent = "No se pudieron cargar los resultados";
        console.error("Error al cargar los resultados:", error);
    }
}

async function mostrarReservas() {
    try {
        const respuesta = await fetch("/api/reservas");
        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar las reservas");
        }

        const reservas = await respuesta.json();
        listaReservasAdmin.innerHTML = "";

        if (reservas.length == 0) {
            listaReservasAdmin.textContent = "No hay reservas guardadas";
            return;
        }

        for (let i = 0; i < reservas.length; i++) {
            const articulo = document.createElement("article");
            const cancha = document.createElement("p");
            const fecha = document.createElement("p");

            articulo.className = "resultado";
            cancha.textContent = reservas[i].cancha;
            fecha.textContent = "Fecha: " + reservas[i].fecha;
            articulo.append(cancha, fecha);
            listaReservasAdmin.append(articulo);
        }
    } catch (error) {
        listaReservasAdmin.textContent = "No se pudieron cargar las reservas";
        console.error("Error al cargar las reservas:", error);
    }
}

function refrescar() {
    if (reservasVisibles) {
        mostrarReservas();
    }
}


formularioContacto.addEventListener("submit", async function(event) {

    event.preventDefault();

    const nombre = document.getElementById("nombre").value;
    const correo = document.getElementById("correo").value;
    const fecha = document.getElementById("fechaContacto").value;
    const comentario = document.getElementById("comentario").value;

   if (nombre == "" || correo == "" || fecha == "" || comentario == "") {
        mensajeContacto.textContent = "Debe completar todos los campos";
    } else if (!correo.includes("@")) {
        mensajeContacto.textContent = "Debe ingresar un correo válido";
    } else {
        
       try {
            const respuesta = await fetch("/api/contactos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    nombre: nombre,
                    correo: correo,
                    fecha: fecha,
                    comentario: comentario
                })
            });
            const resultado = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(resultado.error || "No se pudo guardar el contacto");
            }

            mensajeContacto.textContent = resultado.mensaje || "Mensaje enviado con exito";
             formularioContacto.reset();
        } catch (error) {
            mensajeContacto.textContent = error.message || "No se pudo guardar el contacto";
        }
       
    }
});


const btnToggleAdmin = document.getElementById("btnToggleAdmin");
const menuLoginAdmin = document.getElementById("menuLoginAdmin");
const formLoginDropdown = document.getElementById("formLoginDropdown");
const mensajeLoginDropdown = document.getElementById("mensajeLoginDropdown");


btnToggleAdmin.addEventListener("click", () => {
    menuLoginAdmin.classList.toggle("activo");
});



formLoginDropdown.addEventListener("submit", async function(event) {
    event.preventDefault();

    const usuario = document.getElementById("adminUser").value;
    const contrasena = document.getElementById("adminPass").value;

    try {
        const respuesta = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ usuario, contrasena })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.error || "Datos incorrectos");
        }

     
          location.href = "administrador.html";

    } catch (error) {
        mensajeLoginDropdown.textContent = error.message;
    }
});

mostrarResultados();

