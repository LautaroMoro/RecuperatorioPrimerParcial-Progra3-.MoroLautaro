// Clase Persona y sus hijas: Extranjero y Ciudadano

class Persona {
    constructor(id, nombre, apellido, fechaNacimiento) {
        this.id = id;
        this.nombre = nombre;
        this.apellido = apellido;
        this.fechaNacimiento = fechaNacimiento;
    }
    toString() {
        return `${this.nombre} ${this.apellido}`;
    }
}

class Ciudadano extends Persona {
    constructor(id, nombre, apellido, fechaNacimiento, dni) {
        super(id, nombre, apellido, fechaNacimiento);
        this.dni = dni;
    }
    toString() {
        return super.toString() + ` (DNI: ${this.dni})`;
    }
}

class Extranjero extends Persona {
    constructor(id, nombre, apellido, fechaNacimiento, paisOrigen) {
        super(id, nombre, apellido, fechaNacimiento);
        this.paisOrigen = paisOrigen;
    }

    toString() {
        return super.toString() + ` (País: ${this.paisOrigen})`;
    }
}

// Variables  y ref. a los elementos del DOM:

let personas = [];
let currentAction = 'alta';
let indiceAct = -1;

const tabla = document.querySelector('#tabla tbody');
const formulario = document.getElementById('formulario');
const spinner = document.getElementById('spinner');
const nombre = document.getElementById('nombre');
const apellido = document.getElementById('apellido');
const tipo = document.getElementById('tipo');
const documento = document.getElementById('documento');
const fechaNacimiento = document.getElementById('fechaNacimiento');

// Funciones de renderizado y mostrar/ocultar el spinner y formulario:

function mostrarSpinner(show = true) {
    spinner.style.display = show ? 'flex' : 'none';
}

function renderizarTabla() {
    tabla.innerHTML = '';
    for (let i = 0; i < personas.length; i++) {
        const p = personas[i];
        let tipoTexto, documentoTexto;

        if (p instanceof Ciudadano) {
            tipoTexto = 'Ciudadano';
            documentoTexto = p.dni;
        } else {
            tipoTexto = 'Extranjero';
            documentoTexto = p.paisOrigen;
        }

        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${p.id}</td>
            <td>${p.nombre}</td>
            <td>${p.apellido}</td>
            <td>${tipoTexto}</td>
            <td>${documentoTexto}</td>
            <td>${p.fechaNacimiento}</td>
            <td><button onclick="editar(${i})">Modificar</button></td>
            <td><button onclick="eliminar(${i})">Eliminar</button></td>
        `;
        tabla.appendChild(fila);
    }
}

function mostrarFormulario(accion, i = -1) {
    formulario.style.display = 'block';
    document.getElementById('tituloForm').textContent = accion;
    currentAction = accion.toLowerCase();
    indiceAct = i;

    if (i >= 0) {
        const p = personas[i];
        nombre.value = p.nombre;
        apellido.value = p.apellido;
        fechaNacimiento.value = p.fechaNacimiento;

        if (p instanceof Ciudadano) {
            tipo.value = 'ciudadano';
            documento.value = p.dni;
        } else {
            tipo.value = 'extranjero';
            documento.value = p.paisOrigen;
        }
    } else {
        nombre.value = '';
        apellido.value = '';
        fechaNacimiento.value = '';
        tipo.value = 'ciudadano';
        documento.value = '';
    }
}

function ocultarFormulario() {
    formulario.style.display = 'none';
}

// Funciones "async" de eliminar y editar:

document.getElementById('aceptar').onclick = async () => {
    const nombreValor = nombre.value;
    const apellidoValor = apellido.value;
    const fechaValor = parseInt(fechaNacimiento.value);
    const tipoValor = tipo.value;
    const docValor = documento.value;

    let data = {
        nombre: nombreValor,
        apellido: apellidoValor,
        fechaNacimiento: fechaValor
    };

    if (tipoValor === 'ciudadano') {
        data.dni = parseInt(docValor);
    } else {
        data.paisOrigen = docValor;
    }
    mostrarSpinner();

    try {
        let res;
        if (currentAction === 'alta') {
            res = await fetch('https://examenesutn.vercel.app/api/PersonaCiudadanoExtranjero', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (!res.ok) throw new Error('No se pudo agregar');
            const nuevo = await res.json();

            if (tipoValor === 'ciudadano') {
                personas.push(new Ciudadano(nuevo.id, nombreValor, apellidoValor, fechaValor, parseInt(docValor)));
            } else {
                personas.push(new Extranjero(nuevo.id, nombreValor, apellidoValor, fechaValor, docValor));
            }
        } else if (currentAction === 'modificar') {
            const id = personas[indiceAct].id;
            data.id = id;

            res = await fetch('https://examenesutn.vercel.app/api/PersonaCiudadanoExtranjero', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (!res.ok) throw new Error('No se pudo modificar');

            if (tipoValor === 'ciudadano') {
                personas[indiceAct] = new Ciudadano(id, nombreValor, apellidoValor, fechaValor, parseInt(docValor));
            } else {
                personas[indiceAct] = new Extranjero(id, nombreValor, apellidoValor, fechaValor, docValor);
            }
        }
        renderizarTabla();
    } catch (err) {
        alert(err.message);
    } finally {
        mostrarSpinner(false);
        ocultarFormulario();
    }
};

async function eliminar(i) {
    if (!confirm('¿ Quiere eliminar este elemento?')) return;

    const id = personas[i].id;
    mostrarSpinner();

    try {
        const res = await fetch('https://examenesutn.vercel.app/api/PersonaCiudadanoExtranjero', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });

        if (!res.ok) throw new Error('No se pudo eliminar');

        personas.splice(i, 1);
        renderizarTabla();
    } catch (err) {
        alert(err.message);
    } finally {
        mostrarSpinner(false);
    }
}

function editar(i) {
    mostrarFormulario('Modificar', i);
}

async function cargarPersonas() {
    mostrarSpinner();
    try {
        const res = await fetch('https://examenesutn.vercel.app/api/PersonaCiudadanoExtranjero');
        if (!res.ok) throw new Error('Error al traer datos');
        const datos = await res.json();
        personas = [];

        for (let i = 0; i < datos.length; i++) {
            const d = datos[i];
            if (d.dni) {
                personas.push(new Ciudadano(d.id, d.nombre, d.apellido, d.fechaNacimiento, d.dni));
            } else {
                personas.push(new Extranjero(d.id, d.nombre, d.apellido, d.fechaNacimiento, d.paisOrigen));
            }
        }
        renderizarTabla();
    } catch (err) {
        alert(err.message);
    } finally {
        mostrarSpinner(false);
    }
}

document.getElementById('btnAgregar').onclick = () => mostrarFormulario('Alta');
document.getElementById('cancelar').onclick = ocultarFormulario;
cargarPersonas();
