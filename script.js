// Hex commands (array of bytes for each action)
const commands = {
    off: {
        1: [0xA0, 0x01, 0x00, 0xA1],
        2: [0xA0, 0x02, 0x00, 0xA2],
        3: [0xA0, 0x03, 0x00, 0xA3],
        4: [0xA0, 0x04, 0x00, 0xA4]
    },
    on: {
        1: [0xA0, 0x01, 0x01, 0xA2],
        2: [0xA0, 0x02, 0x01, 0xA3],
        3: [0xA0, 0x03, 0x01, 0xA4],
        4: [0xA0, 0x04, 0x01, 0xA5]
    }
};

// Global variables
let socket = null;
let relayStates = {1: false, 2: false, 3: false, 4: false}; // Track local state

// DOM elements
const ipInput = document.getElementById('ipInput');
const connectBtn = document.getElementById('connectBtn');
const status = document.getElementById('status');
const relayBtns = {
    1: document.getElementById('relay1'),
    2: document.getElementById('relay2'),
    3: document.getElementById('relay3'),
    4: document.getElementById('relay4')
};

// Connect/Disconnect function
connectBtn.addEventListener('click', () => {
    const ip = ipInput.value.trim();
    if (!ip) {
        alert('Please enter the module\'s IP address.');
        return;
    }

    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
        return;
    }

    try {
        socket = new WebSocket(`ws://${ip}:8080`); // Note: Uses WS over TCP port 8080

        socket.onopen = () => {
            updateStatus('Connected', true);
            connectBtn.textContent = 'Disconnect';
        };

        socket.onclose = () => {
            updateStatus('Disconnected', false);
            connectBtn.textContent = 'Connect';
        };

        socket.onerror = (error) => {
            console.error('WebSocket error:', error);
            updateStatus('Connection Failed', false);
            connectBtn.textContent = 'Connect';
        };

        socket.onmessage = (event) => {
            // Optional: Handle responses if module sends any (not expected in specs)
            console.log('Response from module:', event.data);
        };
    } catch (error) {
        console.error('Connection error:', error);
        updateStatus('Invalid IP or Port', false);
    }
});

// Update status display
function updateStatus(message, isConnected) {
    status.textContent = message;
    status.className = isConnected ? 'status-connected' : 'status-disconnected';
}

// Toggle relay function
function toggleRelay(relayNum) {
    if (!socket || socket.readyState !== WebSocket.OPEN) {
        alert('Connect to the module first!');
        return;
    }

    const isOn = relayStates[relayNum];
    const action = isOn ? 'off' : 'on';
    const cmd = commands[action][relayNum];

    // Send as binary (Uint8Array)
    socket.send(new Uint8Array(cmd));

    // Update local state and UI
    relayStates[relayNum] = !isOn;
    const btn = relayBtns[relayNum];
    btn.textContent = isOn ? 'OFF' : 'ON';
    btn.className = `toggle-btn ${isOn ? 'off' : 'on'}`;
}

// Add event listeners to buttons
Object.keys(relayBtns).forEach(num => {
    relayBtns[num].addEventListener('click', () => toggleRelay(parseInt(num)));
});