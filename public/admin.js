const listaResultados = document.getElementById("listaResultados");
const formularioResultado = document.getElementById("formResultado");
const mensajeResultado = document.getElementById("mensajeResultado");
const listaComentarios = document.getElementById("listaComentarios");

formularioResultado.addEventListener("submit", async function(event) {
    event.preventDefault();

    const equipo1 = document.getElementById("equipo1").value.trim();
    const marcador1 = document.getElementById("marcador1").value;
    const equipo2 = document.getElementById("equipo2").value.trim();
    const marcador2 = document.getElementById("marcador2").value;
    const cancha = document.getElementById("canchaResultado").value;
    const fecha = document.getElementById("fechaResultado").value;

    try {
        const respuesta = await fetch("/api/resultados", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                equipo1: equipo1,
                marcador1: Number(marcador1),
                equipo2: equipo2,
                marcador2: Number(marcador2),
                cancha_id: Number(cancha),
                fecha: fecha
            })
        });
        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.error || "No se pudo guardar el resultado");
        }

        mensajeResultado.textContent = resultado.mensaje || "Resultado guardado correctamente";
        formularioResultado.reset();
        await mostrarResultados();
    } catch (error) {
        mensajeResultado.textContent = error.message || "No se pudo guardar el resultado";
    }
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

async function mostrarComentarios() {
    try {
        const respuesta = await fetch("/api/contactos");
        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar los comentarios");
        }

        const contactos = await respuesta.json();
        listaComentarios.innerHTML = "";

        if (contactos.length == 0) {
            listaComentarios.textContent = "No hay comentarios guardados";
            return;
        }

        for (let i = 0; i < contactos.length; i++) {
            const contacto = contactos[i];
            const articulo = document.createElement("article");
            const nombre = document.createElement("h3");
            const correo = document.createElement("p");
            const fecha = document.createElement("p");
            const comentario = document.createElement("p");

            articulo.className = "comentario";
            nombre.textContent = contacto.nombre;
            correo.textContent = contacto.correo;
            fecha.textContent = "Fecha: " + contacto.fecha;
            comentario.textContent = contacto.comentario;
            articulo.append(nombre, correo, fecha, comentario);
            listaComentarios.append(articulo);
             const hr = document.createElement("hr");
            listaComentarios.append(hr);
        }
    } catch (error) {
        listaComentarios.textContent = "No se pudieron cargar los comentarios";
        console.error("Error al cargar los comentarios:", error);
    }
}

mostrarResultados();
mostrarComentarios();
