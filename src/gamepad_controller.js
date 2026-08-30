/* ==========================================================================
   GAMEPAD & KEYBOARD ACCESSIBILITY CONTROLLER
   Supports standard Gamepad API (Xbox, PlayStation, Generic USB controllers),
   Keyboard hotkeys (1, 2, 3, 4 / A, B, C, D / Arrow keys), and ARIA announcements.
   ========================================================================== */

class GamepadController {
    constructor() {
        this.gamepadIndex = null;
        this.isConnected = false;
        this.pollInterval = null;
        this.lastButtonStates = new Map();
        this.listeners = new Map();
        this.keyMap = {
            'Digit1': 0, 'KeyA': 0, 'Numpad1': 0,
            'Digit2': 1, 'KeyB': 1, 'Numpad2': 1,
            'Digit3': 2, 'KeyC': 2, 'Numpad3': 2,
            'Digit4': 3, 'KeyD': 3, 'Numpad4': 3,
            'Space': 'pause', 'KeyP': 'pause', 'Escape': 'pause'
        };

        this.init();
    }

    init() {
        if (typeof window !== 'undefined') {
            window.addEventListener('gamepadconnected', (e) => this.onConnect(e));
            window.addEventListener('gamepaddisconnected', (e) => this.onDisconnect(e));
            window.addEventListener('keydown', (e) => this.onKeyDown(e));
        }
    }

    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
    }

    emit(event, data) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(cb => cb(data));
        }
    }

    onConnect(e) {
        this.gamepadIndex = e.gamepad.index;
        this.isConnected = true;
        this.emit('gamepad:connected', { id: e.gamepad.id, index: e.gamepad.index });
        this.startPolling();
    }

    onDisconnect(e) {
        if (this.gamepadIndex === e.gamepad.index) {
            this.isConnected = false;
            this.gamepadIndex = null;
            this.stopPolling();
            this.emit('gamepad:disconnected');
        }
    }

    onKeyDown(e) {
        const action = this.keyMap[e.code];
        if (action !== undefined) {
            if (typeof action === 'number') {
                this.emit('input:select_option', { index: action, source: 'keyboard' });
            } else if (action === 'pause') {
                this.emit('input:toggle_pause', { source: 'keyboard' });
            }
        }
    }

    startPolling() {
        if (this.pollInterval) return;
        this.pollInterval = setInterval(() => this.pollGamepad(), 50);
    }

    stopPolling() {
        if (this.pollInterval) {
            clearInterval(this.pollInterval);
            this.pollInterval = null;
        }
    }

    pollGamepad() {
        if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
        const gamepads = navigator.getGamepads();
        const gp = gamepads[this.gamepadIndex];
        if (!gp) return;

        // Standard Gamepad Mapping:
        // Button 0 (A / Cross) -> Option 0
        // Button 1 (B / Circle) -> Option 1
        // Button 2 (X / Square) -> Option 2
        // Button 3 (Y / Triangle) -> Option 3
        // Button 9 (Start) -> Pause
        [0, 1, 2, 3].forEach(btnIndex => {
            const btn = gp.buttons[btnIndex];
            const isPressed = btn && (btn.pressed || btn.value > 0.5);
            const wasPressed = this.lastButtonStates.get(btnIndex) || false;

            if (isPressed && !wasPressed) {
                this.emit('input:select_option', { index: btnIndex, source: 'gamepad' });
            }
            this.lastButtonStates.set(btnIndex, isPressed);
        });

        // Start button (index 9)
        const startBtn = gp.buttons[9];
        if (startBtn && startBtn.pressed && !this.lastButtonStates.get(9)) {
            this.emit('input:toggle_pause', { source: 'gamepad' });
        }
        if (startBtn) {
            this.lastButtonStates.set(9, startBtn.pressed);
        }
    }

    announceA11y(text) {
        if (typeof document === 'undefined') return;
        let announcer = document.getElementById('a11y-live-announcer');
        if (!announcer) {
            announcer = document.createElement('div');
            announcer.id = 'a11y-live-announcer';
            announcer.setAttribute('aria-live', 'assertive');
            announcer.setAttribute('aria-atomic', 'true');
            announcer.style.position = 'absolute';
            announcer.style.width = '1px';
            announcer.style.height = '1px';
            announcer.style.overflow = 'hidden';
            announcer.style.clip = 'rect(0, 0, 0, 0)';
            document.body.appendChild(announcer);
        }
        announcer.textContent = text;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { GamepadController };
}
if (typeof window !== 'undefined') {
    window.GamepadController = GamepadController;
}
