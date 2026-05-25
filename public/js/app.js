const modal = document.getElementById('modalBici');
const form = document.getElementById('formBici');
const tabla = document.getElementById('tablaBicis');

let bicisGlobales = [];

const Toast = Swal.mixin({ toast: true, position: 'bottom-end', showConfirmButton: false, timer: 3000, timerProgressBar: true });
function mostrarNotificacion(mensaje, tipo = 'success') { Toast.fire({ icon: tipo, title: mensaje }); }

window.abrirModal = () => modal.classList.remove('hidden'); 
window.cerrarModal = () => { modal.classList.add('hidden'); form.reset(); };

async function cargarBicis() {
    try {
        const respuesta = await fetch('/api/bicis');
        const json = await respuesta.json();
        bicisGlobales = json.data;
        aplicarFiltros(); 
    } catch (error) {
        mostrarNotificacion('Error cargando flotilla', 'error');
    }
}

window.aplicarFiltros = function() {
    const filtroTipo = document.getElementById('filtroTipo').value;
    tabla.innerHTML = ''; 

    let bicisFiltradas = bicisGlobales;
    if (filtroTipo !== 'Todos') bicisFiltradas = bicisGlobales.filter(b => b.modelo === filtroTipo);

    if (bicisFiltradas.length === 0) {
        tabla.innerHTML = `<tr><td colspan="5" class="text-center py-10 text-gray-400 font-bold">Sin unidades.</td></tr>`;
        return;
    }
    
    // ORDENAMIENTO (EL ROL): Ordenamos por hora de llegada. El más viejo primero.
    bicisFiltradas.sort((a, b) => {
        if (a.estado === 'Disponible' && b.estado === 'Disponible') {
            return new Date(a.hora_llegada) - new Date(b.hora_llegada);
        }
        return 0; // Si no son disponibles, se quedan donde estaban
    });

    let encontradoElSiguiente = false;

    bicisFiltradas.forEach(bici => {
        let colorClase = 'bg-gray-200 text-gray-700'; 
        let botonAccion = '';
        let badgeRol = '';

        if (bici.estado === 'Disponible') {
            colorClase = 'bg-green-100 text-green-800 border-green-200';
            botonAccion = `<button onclick="darSalida(${bici.id})" class="text-blue-700 hover:bg-blue-50 px-3 py-1 rounded text-[10px] font-bold border border-blue-300 transition-colors uppercase shadow-sm">Dar Salida</button>`;
            
            // Lógica del Rol: El primero que es Disponible se lleva la medalla
            if (!encontradoElSiguiente) {
                badgeRol = `<span class="bg-yellow-100 text-yellow-800 border border-yellow-300 px-2 py-0.5 rounded text-[9px] font-black uppercase ml-2 shadow-sm animate-pulse">⭐ Siguiente</span>`;
                encontradoElSiguiente = true;
            }
            
        } else if (bici.estado === 'En Ruta') {
            colorClase = 'bg-blue-100 text-blue-800 border-blue-200';
            // Al recibir bici, pedimos dinero
            botonAccion = `<button onclick="recibirBici(${bici.id})" class="text-green-700 hover:bg-green-50 px-3 py-1 rounded text-[10px] font-bold border border-green-300 transition-colors uppercase shadow-sm">Recibir Bici</button>`;
        } else if (bici.estado === 'En Taller') {
            colorClase = 'bg-orange-100 text-orange-800 border-orange-200';
            botonAccion = `<button onclick="cambiarSimple(${bici.id}, 'Disponible')" class="text-orange-700 hover:bg-orange-50 px-3 py-1 rounded text-[10px] font-bold border border-orange-300 transition-colors uppercase shadow-sm">Reparada</button>`;
        }

        let placaDisplay = bici.placa ? bici.placa : '<span class="text-gray-400 italic text-[10px]">Sin placa</span>';
        let inicial = bici.chofer_nombre ? bici.chofer_nombre.charAt(0).toUpperCase() : '?';

        tabla.innerHTML += `
            <tr class="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                <td class="px-6 py-4">
                    <p class="font-black text-[#041627] text-lg">${bici.economico} ${badgeRol}</p>
                    <p class="text-[10px] font-bold text-gray-500 uppercase">${bici.modelo}</p>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-black text-sm shadow-sm border border-blue-200">${inicial}</div>
                        <div>
                            <p class="text-xs font-bold text-gray-800">${bici.chofer_nombre || 'Sin asignar'}</p>
                            <p class="text-[10px] text-gray-500 flex items-center gap-1 mt-0.5"><span class="material-symbols-outlined text-[10px]">call</span> ${bici.chofer_telefono || '--'}</p>
                        </div>
                    </div>
                </td>
                <td class="px-6 py-4 font-mono text-xs font-bold text-gray-600">${placaDisplay}</td>
                <td class="px-6 py-4">
                    <span class="px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider border ${colorClase}">${bici.estado}</span>
                </td>
                <td class="px-6 py-4 text-right flex justify-end gap-2 items-center h-full pt-6">
                    ${botonAccion}
                    <div class="h-4 w-px bg-gray-300 mx-1"></div>
                    <button onclick="cambiarSimple(${bici.id}, 'En Taller')" class="text-gray-400 hover:text-orange-500 p-1 rounded transition-colors" title="Mandar a taller"><span class="material-symbols-outlined text-lg">build</span></button>
                    <button onclick="eliminarBici(${bici.id})" class="text-gray-400 hover:text-red-600 p-1 rounded transition-colors" title="Borrar Unidad"><span class="material-symbols-outlined text-lg">delete</span></button>
                </td>
            </tr>
        `;
    });
};

// MANDAR A CALLE
window.darSalida = async function(id) {
    await fetch(`/api/bicis/${id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: 'En Ruta' })
    });
    mostrarNotificacion('Unidad despachada a ruta', 'success');
    cargarBicis(); 
}

// RECIBIR DE CALLE (CORTE DE CAJA)
window.recibirBici = async function(id) {
    const { value: cantidad } = await Swal.fire({
        title: 'Corte de Cuota',
        input: 'number',
        inputLabel: '¿Cuánto entregó de cuota este viaje? (Pon 0 si no entregó)',
        inputPlaceholder: 'Ej. 20',
        showCancelButton: true,
        confirmButtonText: 'Registrar Cobro',
        cancelButtonText: 'Cancelar'
    });

    if (cantidad !== undefined) {
        await fetch(`/api/bicis/${id}`, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estado: 'Disponible', pago: cantidad })
        });
        mostrarNotificacion(`Recibido y cobrado: $${cantidad}`, 'success');
        cargarBicis();
    }
}

// CAMBIO SIMPLE (Al taller)
window.cambiarSimple = async function(id, nuevoEstado) {
    await fetch(`/api/bicis/${id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado })
    });
    mostrarNotificacion(`Estado cambiado a: ${nuevoEstado}`, 'success');
    cargarBicis(); 
};

form.addEventListener('submit', async (evento) => {
    evento.preventDefault(); 
    const nuevaBici = {
        modelo: document.getElementById('modelo').value,
        placa: document.getElementById('placa').value.toUpperCase(),
        estado: document.getElementById('estado').value,
        chofer_nombre: document.getElementById('chofer_nombre').value,
        chofer_telefono: document.getElementById('chofer_telefono').value
    };

    await fetch('/api/bicis', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(nuevaBici)
    });
    cerrarModal();
    mostrarNotificacion('Unidad y Operador registrados.', 'success');
    cargarBicis(); 
});

window.eliminarBici = async function(id) {
    Swal.fire({
        title: '¿Estás seguro?', text: "Se dará de baja permanentemente", icon: 'warning',
        showCancelButton: true, confirmButtonColor: '#d33', cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí, dar de baja'
    }).then(async (result) => {
        if (result.isConfirmed) {
            await fetch(`/api/bicis/${id}`, { method: 'DELETE' });
            mostrarNotificacion('Registro eliminado', 'success');
            cargarBicis(); 
        }
    });
};

document.addEventListener("DOMContentLoaded", cargarBicis);
setInterval(cargarBicis, 3000);