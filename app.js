// --- 1. CAPA DE MODELOS (Mocks de datos iniciales) ---
const MOCK_VUELOS = [
    { id: "V001", origen: "Bogotá", destino: "Pereira", fecha: "2026-06-07", hora: "08:00", puestos: 12 },
    { id: "V002", origen: "Pereira", destino: "Bogotá", fecha: "2026-06-07", hora: "14:30", puestos: 4 },
    { id: "V003", origen: "Bogotá", destino: "Medellín", fecha: "2026-06-08", hora: "10:00", puestos: 18 }
];

// Limpiamos la memoria vieja para obligar al navegador a usar los datos nuevos
localStorage.clear();

// Inicializar LocalStorage si está vacío al cargar por primera vez
if (!localStorage.getItem("vuelos")) {
    localStorage.setItem("vuelos", JSON.stringify(MOCK_VUELOS));
}
if (!localStorage.getItem("reservas")) {
    localStorage.setItem("reservas", JSON.stringify([]));
}
if (!localStorage.getItem("equipaje")) {
    localStorage.setItem("equipaje", JSON.stringify([]));
}

// --- 2. CAPA DE SERVICIOS (Lógica de Negocio y LocalStorage) ---
const AeropuertoService = {
    obtenerVuelos() {
        return JSON.parse(localStorage.getItem("vuelos"));
    },
    
    buscarVuelosPorDestino(destino) {
        const vuelos = this.obtenerVuelos();
        return vuelos.filter(v => v.destino.toLowerCase().includes(destino.toLowerCase()));
    },

    registrarCheckIn(pasajero, vueloId, asiento) {
        const reservas = JSON.parse(localStorage.getItem("reservas"));
        const nuevaReserva = {
            id: "RES" + Math.floor(Math.random() * 900 + 100),
            pasajero,
            vueloId,
            asiento,
            fechaRegistro: new Date().toLocaleDateString()
        };
        reservas.push(nuevaReserva);
        localStorage.setItem("reservas", JSON.stringify(reservas));
        return nuevaReserva;
    },

    registrarMaleta(reservaId, peso, tipo) {
        const equipajes = JSON.parse(localStorage.getItem("equipaje"));
        const nuevoEquipaje = {
            id: "BAG" + Math.floor(Math.random() * 900 + 100),
            reservaId,
            peso: parseFloat(peso),
            tipo
        };
        equipajes.push(nuevoEquipaje);
        localStorage.setItem("equipaje", JSON.stringify(equipajes));
        return nuevoEquipaje;
    }
};

// --- 3. SISTEMA DE RUTAS Y COMPONENTES (Frontend Dinámico) ---
const views = {
    vuelos: () => {
        const vuelos = AeropuertoService.obtenerVuelos();
        
        // CORRECCIÓN AQUÍ: Ahora lee dinámicamente ${v.origen} y ${v.destino}
        let tablaFilas = vuelos.map(v => `
            <tr>
                <td><strong>${v.id}</strong></td>
                <td>${v.origen}</td>
                <td>${v.destino}</td>
                <td>${v.fecha} - ${v.hora}</td>
                <td><span class="badge">${v.puestos} disponibles</span></td>
            </tr>
        `).join('');

        return `
            <div class="card">
                <h2>✈️ Consulta y Disponibilidad de Vuelos</h2>
                <div class="form-group">
                    <label for="buscarDestino">Filtrar por Ciudad Destino:</label>
                    <input type="text" id="buscarDestino" placeholder="Ej. Pereira..." oninput="filtrarVuelos(this.value)">
                </div>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Vuelo</th>
                                <th>Origen</th>
                                <th>Destino</th>
                                <th>Horario</th>
                                <th>Asientos</th>
                            </tr>
                        </thead>
                        <tbody id="tablaVuelos">
                            ${tablaFilas}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    checkin: () => {
        const vuelos = AeropuertoService.obtenerVuelos();
        const opcionesVuelos = vuelos.map(v => `<option value="${v.id}">${v.id} | ${v.origen} ➔ ${v.destino}</option>`).join('');

        return `
            <div class="card">
                <h2>🎫 Módulo de Check-in (Pasajeros)</h2>
                <form id="formCheckIn" onsubmit="ejecutarCheckIn(event)">
                    <div class="form-group">
                        <label for="nombrePasajero">Nombre Completo del Pasajero:</label>
                        <input type="text" id="nombrePasajero" required placeholder="Ej. Juan Pérez">
                    </div>
                    <div class="form-group">
                        <label for="seleccionarVuelo">Seleccione su Vuelo:</label>
                        <select id="seleccionarVuelo">${opcionesVuelos}</select>
                    </div>
                    <div class="form-group">
                        <label for="asientoPasajero">Preferencia de Asiento:</label>
                        <input type="text" id="asientoPasajero" required placeholder="Ej. 12A, 04C">
                    </div>
                    <button type="submit" class="btn-submit">Confirmar Check-in y Generar Pase</button>
                </form>
                <div id="resultadoCheckIn"></div>
            </div>
        `;
    },

    equipaje: () => {
        return `
            <div class="card">
                <h2>🧳 Control y Registro de Equipaje (Personal de Tierra)</h2>
                <form id="formEquipaje" onsubmit="ejecutarRegistroEquipaje(event)">
                    <div class="form-group">
                        <label for="idReserva">Código de Reserva (Pase de Abordar):</label>
                        <input type="text" id="idReserva" required placeholder="Ej. RES123">
                    </div>
                    <div class="form-group">
                        <label for="pesoMaleta">Peso de la Maleta (Kilogramos):</label>
                        <input type="number" id="pesoMaleta" step="0.1" required placeholder="Ej. 15.5">
                    </div>
                    <div class="form-group">
                        <label for="tipoEquipaje">Tipo de Equipaje:</label>
                        <select id="tipoEquipaje">
                            <option value="Cabina">Equipaje de Mano (Cabina)</option>
                            <option value="Bodega">Equipaje Facturado (Bodega)</option>
                        </select>
                    </div>
                    <button type="submit" class="btn-submit">Registrar y Etiquetar Equipaje</button>
                </form>
                <div id="resultadoEquipaje"></div>
            </div>
        `;
    }
};

// --- 4. MANEJADORES DE EVENTOS (Interacciones de la Interfaz) ---
function navigate(viewName) {
    const appContainer = document.getElementById("app");
    if (views[viewName]) {
        appContainer.innerHTML = views[viewName]();
    }
}

function filtrarVuelos(valor) {
    const filasFiltradas = AeropuertoService.buscarVuelosPorDestino(valor);
    const tabla = document.getElementById("tablaVuelos");
    tabla.innerHTML = filasFiltradas.map(v => `
        <tr>
            <td><strong>${v.id}</strong></td>
            <td>${v.origen}</td>
            <td>${v.destino}</td>
            <td>${v.fecha} - ${v.hora}</td>
            <td><span class="badge">${v.puestos} disponibles</span></td>
        </tr>
    `).join('');
}

function ejecutarCheckIn(event) {
    event.preventDefault();
    const nombre = document.getElementById("nombrePasajero").value;
    const vuelo = document.getElementById("seleccionarVuelo").value;
    const asiento = document.getElementById("asientoPasajero").value;

    const ticket = AeropuertoService.registrarCheckIn(nombre, vuelo, asiento);

    document.getElementById("resultadoCheckIn").innerHTML = `
        <div style="margin-top: 1.5rem; padding: 1rem; background-color: #d1fae5; border-left: 5px solid #10b981; border-radius: 4px;">
            <p style="color: #065f46; margin: 0; font-weight: bold;">✅ ¡Check-in Exitoso!</p>
            <p style="margin: 0.5rem 0 0 0;"><strong>Código de Reserva:</strong> ${ticket.id}</p>
            <p style="margin: 0;"><strong>Pasajero:</strong> ${ticket.pasajero}</p>
            <p style="margin: 0;"><strong>Asiento Asignado:</strong> ${ticket.asiento}</p>
            <small style="color: #6b7280;">Use este código de reserva para registrar sus maletas.</small>
        </div>
    `;
    document.getElementById("formCheckIn").reset();
}

function ejecutarRegistroEquipaje(event) {
    event.preventDefault();
    const reservaId = document.getElementById("idReserva").value;
    const peso = document.getElementById("pesoMaleta").value;
    const tipo = document.getElementById("tipoEquipaje").value;

    const maleta = AeropuertoService.registrarMaleta(reservaId, peso, tipo);

    document.getElementById("resultadoEquipaje").innerHTML = `
        <div style="margin-top: 1.5rem; padding: 1rem; background-color: #dbeafe; border-left: 5px solid #3b82f6; border-radius: 4px;">
            <p style="color: #1e40af; margin: 0; font-weight: bold;">📦 Equipaje Vinculado Correctamente</p>
            <p style="margin: 0.5rem 0 0 0;"><strong>ID de Etiqueta:</strong> ${maleta.id}</p>
            <p style="margin: 0;"><strong>Asociado a Reserva:</strong> ${maleta.reservaId}</p>
            <p style="margin: 0;"><strong>Detalles:</strong> ${maleta.peso} kg en clase [${maleta.tipo}]</p>
        </div>
    `;
    document.getElementById("formEquipaje").reset();
}

// Cargar por defecto la sección de vuelos al abrir la página
window.onload = () => navigate('vuelos');