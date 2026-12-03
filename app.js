const NIVELES_TEXTO = { 1: 'Básico', 2: 'Intermedio', 3: 'Avanzado' };
const NIVELES_CORTO = { 1: 'Bás.', 2: 'Int.', 3: 'Av.' };

const CATALOGO_HABILIDADES = {
    'Desarrollo': ['JavaScript', 'Java', 'HTML/CSS', 'Bootstrap', 'JSP', 'Android'],
    'Base de Datos': ['MySQL', 'PostgreSQL', 'SQL Server'],
    'Diseño': ['Diseño UX', 'Figma', 'Prototipado UI']
};
const TODAS_LAS_HABILIDADES = Object.values(CATALOGO_HABILIDADES).flat();

const PROYECTOS_POR_AREA = [
    { area: 'Educación', total: 34 },
    { area: 'Tecnología', total: 28 },
    { area: 'Salud', total: 16 },
    { area: 'Ambiente', total: 12 },
    { area: 'Negocios', total: 22 }
];

let estadoApp = {
    usuarioActivo: 'Ana Pérez',
    proyectoCerrado: false,
    puntuaciones: { cumplimiento: 5, comunicacion: 4, calidad: 5 },
    habilidadesUsuario: [
        { nombre: 'Java', nivel: 3 },
        { nombre: 'MySQL', nivel: 2 },
        { nombre: 'HTML/CSS', nivel: 2 },
        { nombre: 'Bootstrap', nivel: 1 },
        { nombre: 'Diseño UX', nivel: 1 }
    ],
    requisitosBorrador: [
        { nombre: 'Java', nivel: 2 },
        { nombre: 'MySQL', nivel: 1 },
        { nombre: 'Diseño UX', nivel: 2 }
    ],
    proyectos: [
        { id: 1, titulo: 'Plataforma de tutorías', area: 'Educación', lider: 'Carlos Mora', requisitos: [{ nombre: 'Java', nivel: 2 }, { nombre: 'MySQL', nivel: 1 }, { nombre: 'Diseño UX', nivel: 2 }], visible: true },
        { id: 2, titulo: 'Sistema de citas veterinarias', area: 'Salud', lider: 'María Díaz', requisitos: [{ nombre: 'Java', nivel: 3 }, { nombre: 'JSP', nivel: 2 }], visible: true },
        { id: 3, titulo: 'App de reciclaje comunitario', area: 'Ambiente', lider: 'Luis Gómez', requisitos: [{ nombre: 'Android', nivel: 2 }, { nombre: 'Java', nivel: 1 }], visible: true }
    ],
    moderacionAdmin: [
        { id: 1, titulo: 'Plataforma de tutorías', autor: 'Carlos Mora', oculto: false, reportado: false },
        { id: 2, titulo: 'Venta de apuntes', autor: 'Pedro Ruiz', oculto: false, reportado: true }
    ],
    solicitudes: [
        { id: 1, candidato: 'Ana Pérez', habilidades: 'Java, MySQL, UX', compatibilidad: 83, mensaje: 'Me interesa aportar en el backend…', estado: 'Pendiente' },
        { id: 2, candidato: 'Pedro Ruiz', habilidades: 'Java, HTML', compatibilidad: 67, mensaje: 'Tengo experiencia en proyectos…', estado: 'Pendiente' },
        { id: 3, candidato: 'Sofía León', habilidades: 'Diseño UX', compatibilidad: 33, mensaje: 'Quiero practicar diseño…', estado: 'Rechazada' },
        { id: 4, candidato: 'Mario Vega', habilidades: 'MySQL, Java', compatibilidad: 75, mensaje: 'Puedo apoyar con la base de datos.', estado: 'Aprobada' }
    ],
    equipo: [
        { nombre: 'Carlos Mora', rol: 'Líder', editable: false },
        { nombre: 'Ana Pérez', rol: 'Desarrolladora backend', editable: true },
        { nombre: 'Mario Vega', rol: 'Base de datos', editable: true }
    ]
};

let proyectoSeleccionadoModal = null;
let instanciaModal = null;

/* ---------- Utilidades ---------- */
function iniciales(nombre) {
    return nombre.split(' ').filter(Boolean).map(p => p[0]).join('').substring(0, 2).toUpperCase();
}

function llenarSelect(id, opciones, textoVacio) {
    const sel = document.getElementById(id);
    const vacio = textoVacio !== undefined ? `<option value="">${textoVacio}</option>` : '';
    sel.innerHTML = vacio + opciones.map(o => `<option value="${o}">${o}</option>`).join('');
}

/* Compatibilidad: 1 punto si cumple el nivel, 0.5 si es inferior, 0 si no la tiene */
function calcularCompatibilidad(requisitos) {
    if (!requisitos || requisitos.length === 0) return 100;
    let puntos = 0;
    requisitos.forEach(req => {
        const habUser = estadoApp.habilidadesUsuario.find(h => h.nombre === req.nombre);
        if (habUser) puntos += (habUser.nivel >= req.nivel) ? 1.0 : 0.5;
    });
    return Math.round((puntos / requisitos.length) * 100);
}

/* ---------- Navegación ---------- */
function irAPantalla(idPantalla) {
    document.querySelectorAll('.screen-section').forEach(sec => sec.classList.remove('active'));
    const destino = document.getElementById(idPantalla);
    if (destino) destino.classList.add('active');

    // En la pantalla 1 solo se ve la marca
    document.getElementById('barraNav').classList.toggle('solo-marca', idPantalla === 'pantalla1');

    document.querySelectorAll('.nav-link-tf').forEach(link => {
        // "Publicar proyecto" (pantalla3) cuelga de Proyectos
        const activa = idPantalla === 'pantalla3' ? 'pantalla4' : idPantalla;
        link.classList.toggle('active', link.dataset.screen === activa);
    });

    if (idPantalla === 'pantalla4') renderizarProyectos();
    if (idPantalla === 'pantalla5') renderizarSolicitudes();
    if (idPantalla === 'pantalla6') renderizarEquipo();
    if (idPantalla === 'pantalla7') renderizarAdmin();
    window.scrollTo(0, 0);
}

/* ---------- Pantalla 1: registro e inicio de sesión ---------- */
function mostrarLogin() {
    bootstrap.Tab.getOrCreateInstance(document.querySelector('[data-bs-target="#formLogin"]')).show();
}

function registrarUsuario() {
    const nombre = document.getElementById('regNombre').value.trim();
    const pass = document.getElementById('regPass').value;
    const conf = document.getElementById('regPassConfirm').value;
    if (pass !== conf) return alert('Las contraseñas no coinciden.');
    if (nombre) {
        estadoApp.usuarioActivo = nombre;
        document.getElementById('perfilNombre').textContent = nombre;
        document.getElementById('perfilAvatar').textContent = iniciales(nombre);
        document.getElementById('navAvatar').textContent = iniciales(nombre);
    }
    irAPantalla('pantalla2');
}

function iniciarSesion() {
    irAPantalla('pantalla2');
}

/* ---------- Pantalla 2: perfil y habilidades ---------- */
function actualizarOpcionesHabilidad() {
    const cat = document.getElementById('selCategoria').value;
    llenarSelect('selHabilidad', CATALOGO_HABILIDADES[cat]);
}

function renderizarHabilidadesUsuario() {
    document.getElementById('listaHabilidadesUsuario').innerHTML = estadoApp.habilidadesUsuario.map((h, idx) => `
        <span class="skill-pill">
            ${h.nombre} <span class="skill-level-tag">${NIVELES_TEXTO[h.nivel]}</span>
            <i class="bi bi-x text-danger" style="cursor:pointer;" onclick="eliminarHabilidadUsuario(${idx})"></i>
        </span>
    `).join('');
}

function agregarHabilidadUsuario() {
    const nombre = document.getElementById('selHabilidad').value;
    const nivel = parseInt(document.getElementById('selNivel').value);
    const existente = estadoApp.habilidadesUsuario.find(h => h.nombre === nombre);
    if (existente) existente.nivel = nivel;
    else estadoApp.habilidadesUsuario.push({ nombre, nivel });
    renderizarHabilidadesUsuario();
}

function eliminarHabilidadUsuario(indice) {
    estadoApp.habilidadesUsuario.splice(indice, 1);
    renderizarHabilidadesUsuario();
}

function editarDatosPerfil() {
    const nuevoNombre = prompt('Actualizar nombre completo:', estadoApp.usuarioActivo);
    if (nuevoNombre && nuevoNombre.trim()) {
        estadoApp.usuarioActivo = nuevoNombre.trim();
        document.getElementById('perfilNombre').textContent = estadoApp.usuarioActivo;
        document.getElementById('perfilAvatar').textContent = iniciales(estadoApp.usuarioActivo);
    }
}

/* ---------- Pantalla 3: publicar proyecto ---------- */
function renderizarRequisitosBorrador() {
    document.getElementById('tablaHabilidadesRequeridas').innerHTML = estadoApp.requisitosBorrador.map((req, idx) => `
        <tr>
            <td>${req.nombre}</td>
            <td>${NIVELES_TEXTO[req.nivel]}</td>
            <td class="text-end"><i class="bi bi-x-lg text-danger" style="cursor:pointer;" onclick="eliminarRequisitoBorrador(${idx})"></i></td>
        </tr>
    `).join('');
}

function agregarRequisitoProyecto() {
    const nombre = document.getElementById('reqHabilidad').value;
    const nivel = parseInt(document.getElementById('reqNivel').value);
    if (!nombre) return alert('Selecciona una habilidad.');
    const existente = estadoApp.requisitosBorrador.find(r => r.nombre === nombre);
    if (existente) existente.nivel = nivel;
    else estadoApp.requisitosBorrador.push({ nombre, nivel });
    renderizarRequisitosBorrador();
}

function eliminarRequisitoBorrador(indice) {
    estadoApp.requisitosBorrador.splice(indice, 1);
    renderizarRequisitosBorrador();
}

function publicarNuevoProyecto() {
    const titulo = document.getElementById('inputTituloProy').value.trim();
    const area = document.getElementById('inputAreaProy').value;
    if (!titulo) return alert('Ingresa el título del proyecto.');
    if (estadoApp.requisitosBorrador.length === 0) return alert('Agrega al menos una habilidad requerida.');

    estadoApp.proyectos.unshift({
        id: Date.now(), titulo, area, lider: estadoApp.usuarioActivo,
        requisitos: [...estadoApp.requisitosBorrador], visible: true
    });
    alert('Proyecto "' + titulo + '" publicado.');
    irAPantalla('pantalla4');
}

/* ---------- Pantalla 4: búsqueda de proyectos ---------- */
function renderizarProyectos() {
    const fHab = document.getElementById('filtroHabilidad').value;
    const fNiv = document.getElementById('filtroNivel').value;
    const fArea = document.getElementById('filtroArea').value;

    let lista = estadoApp.proyectos.filter(p => p.visible);
    if (fHab) lista = lista.filter(p => p.requisitos.some(r => r.nombre === fHab));
    if (fNiv) lista = lista.filter(p => p.requisitos.some(r => r.nivel == fNiv));
    if (fArea) lista = lista.filter(p => p.area === fArea);

    lista = lista.map(p => ({ ...p, compatibilidad: calcularCompatibilidad(p.requisitos) }))
        .sort((a, b) => b.compatibilidad - a.compatibilidad);

    const contenedor = document.getElementById('contenedorListaProyectos');
    if (lista.length === 0) {
        contenedor.innerHTML = '<div class="alert alert-light border">No hay proyectos con esos filtros. Prueba con otra habilidad o limpia los filtros.</div>';
        return;
    }

    contenedor.innerHTML = lista.map(p => {
        const color = p.compatibilidad >= 75 ? '#0f9d6b' : (p.compatibilidad >= 50 ? '#d97706' : '#dc2626');
        const pills = p.requisitos.map(r => `<span class="skill-pill" style="font-size:0.78rem; padding:3px 10px;">${r.nombre} <span class="skill-level-tag">${NIVELES_CORTO[r.nivel]}</span></span>`).join('');
        return `
        <div class="card-tf p-4 mb-3">
            <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                <div>
                    <div class="d-flex align-items-center gap-2 mb-1">
                        <h5 class="fw-bold mb-0" style="font-size:1.05rem;">${p.titulo}</h5>
                        <span class="badge rounded-pill" style="background-color:#fef3c7; color:#92400e;">${p.area}</span>
                    </div>
                    <p class="text-muted small mb-2">Líder: ${p.lider}</p>
                    <div class="d-flex flex-wrap gap-2">${pills}</div>
                </div>
                <div class="d-flex align-items-center gap-4">
                    <div class="text-center">
                        <div class="fw-bold fs-3" style="color:${color}; line-height:1;">${p.compatibilidad}%</div>
                        <small class="text-muted">compatibilidad</small>
                    </div>
                    <button class="btn btn-tf-primary px-3 py-2" onclick="abrirModalSolicitud(${p.id})">Solicitar unirme</button>
                </div>
            </div>
        </div>`;
    }).join('');
}

function limpiarFiltros() {
    document.getElementById('filtroHabilidad').value = '';
    document.getElementById('filtroNivel').value = '';
    document.getElementById('filtroArea').value = '';
    renderizarProyectos();
}

function abrirModalSolicitud(id) {
    const proy = estadoApp.proyectos.find(p => p.id === id);
    if (!proy) return;
    proyectoSeleccionadoModal = proy;
    document.getElementById('modalNombreProyecto').textContent = proy.titulo;
    document.getElementById('modalMensajeSolicitud').value = '';
    instanciaModal = bootstrap.Modal.getOrCreateInstance(document.getElementById('modalPostular'));
    instanciaModal.show();
}

function confirmarEnvioSolicitud() {
    const msg = document.getElementById('modalMensajeSolicitud').value.trim();
    if (!msg) return alert('Escribe un mensaje de presentación antes de enviar.');
    instanciaModal.hide();
    const proy = proyectoSeleccionadoModal;
    estadoApp.solicitudes.unshift({
        id: Date.now(),
        candidato: estadoApp.usuarioActivo,
        habilidades: estadoApp.habilidadesUsuario.slice(0, 3).map(h => h.nombre).join(', '),
        compatibilidad: calcularCompatibilidad(proy ? proy.requisitos : []),
        mensaje: msg,
        estado: 'Pendiente'
    });
    alert('Solicitud enviada con estado "Pendiente".');
}

/* ---------- Pantalla 5: solicitudes ---------- */
function renderizarSolicitudes() {
    document.getElementById('tablaSolicitudesBody').innerHTML = estadoApp.solicitudes.map(s => {
        const claseEstado = { Pendiente: 'estado-pendiente', Aprobada: 'estado-aprobada', Rechazada: 'estado-rechazada' }[s.estado];
        const acciones = s.estado === 'Pendiente'
            ? `<button class="btn btn-tf-success btn-sm me-1" onclick="resolverSolicitud(${s.id}, 'Aprobada')">Aprobar</button>
               <button class="btn btn-danger btn-sm" onclick="resolverSolicitud(${s.id}, 'Rechazada')">Rechazar</button>`
            : '—';
        return `
        <tr>
            <td class="fw-semibold">${s.candidato}</td>
            <td>${s.habilidades}</td>
            <td><div class="compat-wrap"><div class="compat-bar"><span style="width:${s.compatibilidad}%"></span></div><span class="small">${s.compatibilidad}%</span></div></td>
            <td>${s.mensaje}</td>
            <td><span class="estado ${claseEstado}">${s.estado}</span></td>
            <td class="text-nowrap">${acciones}</td>
        </tr>`;
    }).join('');
}

function resolverSolicitud(id, nuevoEstado) {
    const sol = estadoApp.solicitudes.find(s => s.id === id);
    if (!sol) return;
    sol.estado = nuevoEstado;
    if (nuevoEstado === 'Aprobada' && !estadoApp.equipo.find(m => m.nombre === sol.candidato)) {
        estadoApp.equipo.push({ nombre: sol.candidato, rol: 'Desarrollador', editable: true });
    }
    renderizarSolicitudes();
}

/* ---------- Pantalla 6: equipo y calificaciones ---------- */
function renderizarEquipo() {
    document.getElementById('tablaEquipoBody').innerHTML = estadoApp.equipo.map((m, idx) => `
        <tr>
            <td>${m.nombre}</td>
            <td>${m.rol}</td>
            <td class="text-nowrap">${m.editable
            ? `<button class="btn btn-outline-tf btn-sm me-1 fw-semibold" onclick="cambiarRolIntegrante(${idx})">Cambiar rol</button>
                   <button class="btn btn-danger btn-sm" onclick="quitarIntegrante(${idx})">Quitar</button>`
            : '—'}</td>
        </tr>`).join('');
    actualizarTituloCalificacion();
}

function cambiarRolIntegrante(idx) {
    const roles = ['Desarrolladora backend', 'Base de datos', 'Diseñador UX', 'Desarrollador frontend'];
    const actual = estadoApp.equipo[idx].rol;
    estadoApp.equipo[idx].rol = roles[(roles.indexOf(actual) + 1) % roles.length];
    renderizarEquipo();
}

function quitarIntegrante(idx) {
    if (confirm('¿Seguro que deseas retirar a este integrante del equipo?')) {
        estadoApp.equipo.splice(idx, 1);
        renderizarEquipo();
    }
}

function cerrarProyecto() {
    if (!confirm('¿Confirmas el cierre del proyecto? Esto habilitará las calificaciones entre integrantes.')) return;
    estadoApp.proyectoCerrado = true;
    const badge = document.getElementById('estadoProyectoBadge');
    badge.className = 'badge bg-success align-middle fs-6';
    badge.textContent = 'Finalizado';
    document.getElementById('btnCerrarProyecto').disabled = true;
    alert('Proyecto cerrado. Ya puedes enviar calificaciones.');
}

function integranteACalificar() {
    return estadoApp.equipo.find(m => m.editable);
}

function actualizarTituloCalificacion() {
    const m = integranteACalificar();
    document.getElementById('tituloCalificar').textContent = 'Calificar a ' + (m ? m.nombre : 'un integrante');
}

function renderizarEstrellas() {
    document.querySelectorAll('.estrellas-input').forEach(cont => {
        const criterio = cont.dataset.criterio;
        const valor = estadoApp.puntuaciones[criterio];
        cont.innerHTML = [1, 2, 3, 4, 5].map(n =>
            `<i class="bi ${n <= valor ? 'bi-star-fill' : 'bi-star'}" onclick="puntuar('${criterio}', ${n})"></i>`
        ).join('');
    });
}

function puntuar(criterio, valor) {
    estadoApp.puntuaciones[criterio] = valor;
    renderizarEstrellas();
}

function enviarCalificacion() {
    if (!estadoApp.proyectoCerrado) {
        return alert('Primero cierra el proyecto para habilitar las calificaciones.');
    }
    const m = integranteACalificar();
    if (!m) return alert('No hay integrantes para calificar.');
    alert('Calificación enviada para ' + m.nombre + '. Su reputación promedio se actualizó.');
}

/* ---------- Pantalla 7: panel administrativo ---------- */
function renderizarAdmin() {
    document.getElementById('tablaModeracionAdmin').innerHTML = estadoApp.moderacionAdmin.map(p => `
        <tr>
            <td>${p.titulo} ${p.oculto ? '<span class="estado estado-rechazada ms-1">Oculto</span>' : ''}</td>
            <td>${p.autor}</td>
            <td class="text-nowrap">
                <button class="btn btn-outline-tf btn-sm me-1 fw-semibold" onclick="alert('Revisando: ${p.titulo}')">Revisar</button>
                ${p.reportado && !p.oculto ? `<button class="btn btn-danger btn-sm" onclick="ocultarProyectoAdmin(${p.id})">Ocultar</button>` : ''}
            </td>
        </tr>`).join('');

    const max = Math.max(...PROYECTOS_POR_AREA.map(a => a.total));
    document.getElementById('graficoAreas').innerHTML = PROYECTOS_POR_AREA.map(a => `
        <div class="area-fila">
            <span class="area-nombre">${a.area}</span>
            <div class="area-barra"><span style="width:${Math.round(a.total / max * 100)}%"></span></div>
            <span class="area-valor">${a.total}</span>
        </div>`).join('');
}

function ocultarProyectoAdmin(id) {
    const item = estadoApp.moderacionAdmin.find(p => p.id === id);
    if (item) {
        item.oculto = true;
        renderizarAdmin();
        alert('Proyecto "' + item.titulo + '" ocultado por moderación.');
    }
}

/* ---------- Arranque ---------- */
llenarSelect('selHabilidad', CATALOGO_HABILIDADES['Desarrollo']);
llenarSelect('reqHabilidad', TODAS_LAS_HABILIDADES, 'Seleccionar…');
llenarSelect('filtroHabilidad', TODAS_LAS_HABILIDADES, 'Todas');
renderizarHabilidadesUsuario();
renderizarRequisitosBorrador();
renderizarProyectos();
renderizarSolicitudes();
renderizarEquipo();
renderizarEstrellas();
renderizarAdmin();