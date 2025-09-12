// URL base da API
const API_URL = 'https://sistema-de-reservas-node-js-express.onrender.com/api';

// Elementos do DOM para salas
const roomForm = document.getElementById('addRoomForm');
const roomsList = document.getElementById('roomsList');

// Elementos do DOM para reservas
const reservationForm = document.getElementById('addReservationForm');
const reservationsList = document.getElementById('reservationsList');
const roomSelect = document.getElementById('roomId');

// Função para buscar e exibir todas as salas
async function fetchAndDisplayRooms() {
    try {
        const response = await fetch(`${API_URL}/rooms`);
        const rooms = await response.json();
        
        roomsList.innerHTML = ''; // Limpa a lista atual
        roomSelect.innerHTML = '<option value="">Selecione uma sala...</option>'; // Limpa e reseta o select

        rooms.forEach(room => {
            // Adiciona sala na lista de exibição
            const roomCard = document.createElement('div');
            roomCard.className = 'card';
            roomCard.innerHTML = `
                <p><strong>${room.name}</strong> (${room.building})</p>
                <p>Capacidade: ${room.capacity}</p>
                <p>Recursos: ${room.resources.join(', ')}</p>
                <button class="delete-btn" onclick="deleteRoom('${room.id}')">X</button>
            `;
            roomsList.appendChild(roomCard);

            // Adiciona sala como opção no formulário de reserva
            const option = document.createElement('option');
            option.value = room.id;
            option.textContent = `${room.name} (${room.building})`;
            roomSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Erro ao buscar salas:', error);
    }
}

// Função para buscar e exibir todas as reservas
async function fetchAndDisplayReservations() {
    try {
        const response = await fetch(`${API_URL}/reservations`);
        const reservations = await response.json();
        
        reservationsList.innerHTML = ''; // Limpa a lista atual

        reservations.forEach(res => {
            const reservationCard = document.createElement('div');
            reservationCard.className = 'card';
            reservationCard.innerHTML = `
                <p><strong>${res.title}</strong></p>
                <p>Sala ID: ${res.roomId.substring(0, 8)}...</p>
                <p>Início: ${new Date(res.start).toLocaleString()}</p>
                <p>Fim: ${new Date(res.end).toLocaleString()}</p>
                <p>Solicitante: ${res.requester}</p>
                <button class="delete-btn" onclick="deleteReservation('${res.id}')">X</button>
            `;
            reservationsList.appendChild(reservationCard);
        });
    } catch (error) {
        console.error('Erro ao buscar reservas:', error);
    }
}

// Função para adicionar uma nova sala
roomForm.addEventListener('submit', async (event) => {
    event.preventDefault(); // Evita recarregar a página
    
    const roomData = {
        name: document.getElementById('roomName').value,
        building: document.getElementById('roomBuilding').value,
        capacity: parseInt(document.getElementById('roomCapacity').value),
        resources: document.getElementById('roomResources').value.split(',').map(item => item.trim())
    };

    try {
        await fetch(`${API_URL}/rooms`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(roomData)
        });
        roomForm.reset(); // Limpa o formulário
        fetchAndDisplayRooms(); // Atualiza a lista de salas
    } catch (error) {
        console.error('Erro ao adicionar sala:', error);
    }
});

// Função para adicionar uma nova reserva
reservationForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    // Converte data local para formato ISO com fuso horário UTC (Z)
    const startDateTime = new Date(document.getElementById('reservationStart').value).toISOString();
    const endDateTime = new Date(document.getElementById('reservationEnd').value).toISOString();

    const reservationData = {
        roomId: document.getElementById('roomId').value,
        title: document.getElementById('reservationTitle').value,
        start: startDateTime,
        end: endDateTime,
        requester: document.getElementById('reservationRequester').value
    };

    try {
        await fetch(`${API_URL}/reservations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reservationData)
        });
        reservationForm.reset(); // Limpa o formulário
        fetchAndDisplayReservations(); // Atualiza a lista de reservas
    } catch (error) {
        console.error('Erro ao criar reserva:', error);
    }
});

// Função para deletar uma sala (exposta globalmente para o onclick)
async function deleteRoom(id) {
    if (confirm('Tem certeza que deseja deletar esta sala?')) {
        try {
            await fetch(`${API_URL}/rooms/${id}`, { method: 'DELETE' });
            fetchAndDisplayRooms(); // Atualiza a lista
        } catch (error) {
            console.error('Erro ao deletar sala:', error);
        }
    }
}

// Função para deletar uma reserva (exposta globalmente para o onclick)
async function deleteReservation(id) {
    if (confirm('Tem certeza que deseja deletar esta reserva?')) {
        try {
            await fetch(`${API_URL}/reservations/${id}`, { method: 'DELETE' });
            fetchAndDisplayReservations(); // Atualiza a lista
        } catch (error) {
            console.error('Erro ao deletar reserva:', error);
        }
    }
}

// Carrega os dados iniciais quando a página é carregada
document.addEventListener('DOMContentLoaded', () => {
    fetchAndDisplayRooms();
    fetchAndDisplayReservations();
});