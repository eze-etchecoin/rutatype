class App {
    constructor() {
        this.player = null;
        this.game = null;
        this.map = null;
        this.mapInitialized = false;
        this.routePolyline = null;
        this.startMarker = null;
        this.endMarker = null;
        this.carMarker = null;
        this.audioCtx = null;
        this._initAudio();
    }

    _initAudio() {
        try {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        } catch {
            this.audioCtx = null;
        }
    }

    _playBeep(freq, duration, type = 'square') {
        if (!this.audioCtx) return;
        try {
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            osc.type = type;
            osc.frequency.value = freq;
            gain.gain.value = 0.08;
            gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);
            osc.connect(gain);
            gain.connect(this.audioCtx.destination);
            osc.start(this.audioCtx.currentTime);
            osc.stop(this.audioCtx.currentTime + duration);
        } catch {}
    }

    _playCorrectKey() {
        this._playBeep(800 + Math.random() * 200, 0.06, 'sine');
    }

    _playErrorKey() {
        this._playBeep(200, 0.15, 'sawtooth');
    }

    _playComplete() {
        this._playBeep(523, 0.1, 'sine');
        setTimeout(() => this._playBeep(659, 0.1, 'sine'), 100);
        setTimeout(() => this._playBeep(784, 0.15, 'sine'), 200);
    }

    init() {
        this._bindLoginEvents();
        this.showScreen('login');
        this._renderUserList();
    }

    showScreen(id) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const screen = document.getElementById(`screen-${id}`);
        if (screen) screen.classList.add('active');
    }

    _bindLoginEvents() {
        const usernameInput = document.getElementById('login-username');
        const createBtn = document.getElementById('btn-create-user');
        const loginBtn = document.getElementById('btn-login');

        const doLogin = () => {
            const name = usernameInput.value.trim();
            if (!name) return;
            let player = PlayerData.load(name);
            if (!player) {
                player = new PlayerData(name);
                player.save();
            }
            this.player = player;
            this.showMainMenu();
        };

        createBtn.addEventListener('click', doLogin);
        loginBtn.addEventListener('click', doLogin);
        usernameInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') doLogin();
        });
    }

    _renderUserList() {
        const list = document.getElementById('user-list');
        if (!list) return;
        const users = PlayerData.getAllUsers();
        list.innerHTML = users.map(u => `
            <div class="user-item" data-username="${u.username}">
                <span class="user-name">
                    <span class="user-icon">&#x1F464;</span>
                    ${u.username}
                </span>
                <button class="btn-delete-user" data-username="${u.username}" title="Eliminar usuario">
                    &#x1F5D1;
                </button>
            </div>
        `).join('');

        if (users.length === 0) {
            list.innerHTML = '<div class="no-users">No hay jugadores registrados. ¡Creá el primero!</div>';
        }

        list.querySelectorAll('.user-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.closest('.btn-delete-user')) return;
                const username = item.dataset.username;
                const player = PlayerData.load(username);
                if (player) {
                    this.player = player;
                    this.showMainMenu();
                }
            });
        });

        list.querySelectorAll('.btn-delete-user').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const username = btn.dataset.username;
                if (confirm(`¿Eliminar al jugador "${username}"? Esta acción no se puede deshacer.`)) {
                    PlayerData.deleteUser(username);
                    this._renderUserList();
                }
            });
        });
    }

    showMainMenu() {
        if (this.mapInitialized) {
            this.map.remove();
            this.map = null;
            this.mapInitialized = false;
        }
        this.game = null;
        this._updateMenuHeader();
        this.showScreen('menu');
    }

    _updateMenuHeader() {
        if (!this.player) return;
        const v = this.player.getVehicle();
        const e = this.player.getEngineUpgrade();
        document.getElementById('menu-username').textContent = this.player.username;
        document.getElementById('menu-money').textContent = `$${this.player.money.toLocaleString()}`;
        document.getElementById('menu-km').textContent = `${Math.floor(this.player.totalKm).toLocaleString()} km`;
        document.getElementById('menu-vehicle').textContent = `${v.emoji} ${v.model}`;
        document.getElementById('menu-engine').textContent = e.name;
        document.getElementById('menu-speed').textContent =
            `${this.player.getKmPerKeystroke().toFixed(1)} km/tecla`;
    }

    showLevelSelect() {
        this._updateMenuHeader();
        this._renderLevelCards();
        this.showScreen('levels');
    }

    _renderLevelCards() {
        const container = document.getElementById('level-cards');
        if (!container) return;

        let html = '';
        for (const [key, group] of Object.entries(LEVELS)) {
            html += `<div class="level-group">
                <h3 class="level-group-title">${group.icon} ${group.name}</h3>
                <p class="level-group-desc">${group.description}</p>
                <div class="level-cards-row">`;

            for (const dest of group.destinations) {
                const levelId = `${key}_${dest.city}`;
                const completed = this.player.hasCompleted(levelId);
                const kmPerKey = this.player.getKmPerKeystroke();
                const estKeystrokes = Math.ceil(dest.distance / kmPerKey);
                const estMoney = dest.distance * CONFIG.MONEY_PER_KM;

                html += `
                    <div class="level-card ${completed ? 'completed' : ''}"
                         data-level-id="${levelId}"
                         data-destination="${dest.city}"
                         data-distance="${dest.distance}">
                        <div class="level-card-status">${completed ? '\u2705 Completado' : '\u{1F698} Disponible'}</div>
                        <div class="level-card-city">${dest.city.split(',')[0]}</div>
                        <div class="level-card-country">${dest.city.split(',')[1]?.trim() || ''}</div>
                        <div class="level-card-stats">
                            <div class="stat-row"><span>&#x1F4CF;</span> ${dest.distance.toLocaleString()} km</div>
                            <div class="stat-row"><span>&#x2328;</span> ~${estKeystrokes} teclas</div>
                            <div class="stat-row"><span>&#x1F4B0;</span> $${estMoney.toLocaleString()}</div>
                            <div class="stat-row"><span>&#x1F3CE;</span> ${kmPerKey.toFixed(1)} km/tecla</div>
                        </div>
                    </div>`;
            }

            html += `</div></div>`;
        }

        container.innerHTML = html;

        container.querySelectorAll('.level-card:not(.completed)').forEach(card => {
            card.addEventListener('click', () => {
                const levelId = card.dataset.levelId;
                const destination = card.dataset.destination;
                const distance = parseFloat(card.dataset.distance);
                this.startGame(levelId, destination, distance);
            });
        });
    }

    async startGame(levelId, destination, distance) {
        this.game = new GameState(this.player, levelId, destination, distance);
        this.showScreen('game');
        this._setupGameUI();
        this._initMap();

        document.getElementById('game-destination').textContent = destination.split(',')[0];
        document.getElementById('game-total-distance').textContent =
            `${distance.toLocaleString()} km`;

        document.getElementById('game-status').textContent = 'Calculando ruta...';
        document.getElementById('game-status').style.display = 'block';

        await this.game.fetchRoute();
        this._renderRoute();
        this._renderGameText();

        document.getElementById('game-status').style.display = 'none';
    }

    _setupGameUI() {
        document.getElementById('game-target-text').innerHTML = '';
        document.getElementById('game-progress-text').textContent = '0 km / 0 km';
        document.getElementById('game-progress-bar').style.width = '0%';
        document.getElementById('game-progress-pct').textContent = '0%';
        document.getElementById('game-money').textContent = '$0';
        document.getElementById('game-errors').textContent = '0';
        document.getElementById('game-speed').textContent =
            `${this.game.kmPerKeystroke.toFixed(1)} km/tecla`;
        document.getElementById('game-current-char').textContent = '';
        document.getElementById('game-current-char').classList.remove('error-flash');

        document.getElementById('btn-quit-game').onclick = () => {
            if (this.game && !this.game.completed) {
                if (confirm('¿Abandonar el viaje? Perderás el progreso actual.')) {
                    this.game = null;
                    this.showLevelSelect();
                }
            } else {
                this.showLevelSelect();
            }
        };
    }

    _initMap() {
        const mapEl = document.getElementById('game-map');

        if (this.map) {
            this.map.remove();
            this.map = null;
        }

        this.map = L.map(mapEl, {
            zoomControl: true,
            attributionControl: false,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 18,
        }).addTo(this.map);

        this.map.setView([-31.4201, -64.1888], 6);
        this.mapInitialized = true;
    }

    _renderRoute() {
        if (!this.map || !this.game) return;

        if (this.routePolyline) this.map.removeLayer(this.routePolyline);
        if (this.startMarker) this.map.removeLayer(this.startMarker);
        if (this.endMarker) this.map.removeLayer(this.endMarker);
        if (this.carMarker) this.map.removeLayer(this.carMarker);

        const routeCoords = this.game.routeCoords;
        if (!routeCoords || routeCoords.length < 2) return;

        this.routePolyline = L.polyline(routeCoords, {
            color: '#75AADB',
            weight: 4,
            opacity: 0.8,
            dashArray: '10, 5',
        }).addTo(this.map);

        const startIcon = L.divIcon({
            html: '<div style="background:#2ecc71;width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 0 4px rgba(0,0,0,0.4);"></div>',
            className: '',
            iconSize: [14, 14],
            iconAnchor: [7, 7],
        });

        const endIcon = L.divIcon({
            html: '<div style="background:#e74c3c;width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 0 4px rgba(0,0,0,0.4);"></div>',
            className: '',
            iconSize: [14, 14],
            iconAnchor: [7, 7],
        });

        this.startMarker = L.marker(routeCoords[0], { icon: startIcon })
            .addTo(this.map)
            .bindTooltip(this.player.currentCity.split(',')[0], { permanent: false });

        this.endMarker = L.marker(routeCoords[routeCoords.length - 1], { icon: endIcon })
            .addTo(this.map)
            .bindTooltip(this.game.destination.split(',')[0], { permanent: false });

        const carIcon = L.divIcon({
            html: `<div style="
                background:${this.player.getVehicle().color};
                width:20px;height:20px;
                border-radius:50%;
                border:3px solid white;
                box-shadow:0 0 8px rgba(0,0,0,0.5);
                font-size:12px;
                text-align:center;
                line-height:20px;
            ">${this.player.getVehicle().emoji}</div>`,
            className: '',
            iconSize: [20, 20],
            iconAnchor: [10, 10],
        });

        this.carMarker = L.marker(routeCoords[0], { icon: carIcon, zIndexOffset: 1000 }).addTo(this.map);

        const bounds = L.latLngBounds(routeCoords);
        this.map.fitBounds(bounds, { padding: [30, 30] });

        setTimeout(() => this.map.invalidateSize(), 200);
    }

    _renderGameText() {
        if (!this.game) return;
        const g = this.game;
        const container = document.getElementById('game-target-text');

        const done = g.text.substring(0, g.position);
        const current = g.text[g.position] || '';
        const remaining = g.text.substring(g.position + 1);

        container.innerHTML =
            `<span class="char-done">${this._escapeHtml(done)}</span>` +
            `<span class="char-current" id="char-current">${this._escapeHtml(current)}</span>` +
            `<span class="char-pending">${this._escapeHtml(remaining)}</span>`;

        document.getElementById('game-current-char').textContent = current;
    }

    _escapeHtml(str) {
        const div = document.createElement('div');
        div.appendChild(document.createTextNode(str));
        return div.innerHTML;
    }

    _updateGameUI() {
        if (!this.game) return;
        const g = this.game;

        document.getElementById('game-progress-text').textContent =
            `${Math.floor(g.progressKm).toLocaleString()} km / ${g.totalDistance.toLocaleString()} km`;
        document.getElementById('game-progress-bar').style.width = `${g.progressPercent}%`;
        document.getElementById('game-progress-pct').textContent =
            `${g.progressPercent.toFixed(1)}%`;
        document.getElementById('game-money').textContent =
            `$${g.moneyEarned.toLocaleString()}`;
        document.getElementById('game-errors').textContent = g.errors;

        this._renderGameText();

        if (this.map && g.routeCoords) {
            const pos = g.getCurrentPositionOnRoute();
            if (pos && this.carMarker) {
                this.carMarker.setLatLng(pos);
                if (!this.map.getBounds().contains(pos)) {
                    this.map.panTo(pos, { animate: true, duration: 0.3 });
                }
            }
        }

        const charDisplay = document.getElementById('game-current-char');
        if (charDisplay && g.currentChar) {
            charDisplay.textContent = g.currentChar;
        }

        const currentEl = document.getElementById('char-current');
        if (currentEl) {
            currentEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    handleGameKeydown(e) {
        if (!this.game || this.game.completed) return;

        if (e.ctrlKey || e.altKey || e.metaKey) return;

        e.preventDefault();

        if (e.key === 'Escape') {
            if (confirm('¿Abandonar el viaje? Perderás el progreso actual.')) {
                this.game = null;
                this.showLevelSelect();
            }
            return;
        }

        const result = this.game.handleKeystroke(e.key);

        if (result.correct) {
            this._playCorrectKey();
        } else if (e.key.length === 1) {
            this._playErrorKey();
            const charDisplay = document.getElementById('game-current-char');
            if (charDisplay) {
                charDisplay.classList.add('error-flash');
                setTimeout(() => charDisplay.classList.remove('error-flash'), 200);
            }
        }

        this._updateGameUI();

        if (result.completed || this.game.completed) {
            this._playComplete();
            this._onGameComplete();
        }
    }

    _onGameComplete() {
        if (!this.game) return;

        const totalDistance = this.game.totalDistance;
        const keystrokes = this.game.keystrokes;
        const errors = this.game.errors;
        const destination = this.game.destination;
        const accuracy = keystrokes > 0
            ? ((1 - errors / keystrokes) * 100).toFixed(1)
            : '100';

        const money = this.game.complete();
        this.game = null;

        this._spawnConfetti();
        this._animateArrivalMarker();

        if (this.map && this.endMarker) {
            const endPos = this.endMarker.getLatLng();
            this.map.flyTo(endPos, 8, { duration: 1.5 });
        }

        document.getElementById('game-status').style.display = 'flex';
        document.getElementById('game-status').innerHTML = `
            <div class="completion-overlay">
                <div class="completion-icon-row">
                    <span class="completion-star">&#11088;</span>
                </div>
                <h2 class="completion-title">¡Llegaste a destino!</h2>
                <div class="completion-city">${destination.split(',')[0]}</div>

                <div class="completion-summary">
                    <div class="summary-item">
                        <span class="summary-label">Distancia</span>
                        <span class="summary-value">${Math.floor(totalDistance).toLocaleString()} km</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Teclas</span>
                        <span class="summary-value">${keystrokes.toLocaleString()}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Errores</span>
                        <span class="summary-value">${errors.toLocaleString()}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Precisión</span>
                        <span class="summary-value">${accuracy}%</span>
                    </div>
                    <div class="summary-item highlight">
                        <span class="summary-label">Dinero ganado</span>
                        <span class="summary-value">$${money.toLocaleString()}</span>
                    </div>
                </div>

                <div class="completion-buttons">
                    <button class="btn-primary" id="btn-new-trip">&#x1F30D; Nuevo viaje</button>
                    <button class="btn-buy" id="btn-goto-garage">&#x1F3A8; Garage</button>
                    <button class="btn-secondary" id="btn-goto-menu">&#x1F3E0; Menú principal</button>
                </div>
            </div>
        `;

        document.getElementById('btn-new-trip').addEventListener('click', () => {
            document.getElementById('game-status').style.display = 'none';
            this.showLevelSelect();
        });
        document.getElementById('btn-goto-garage').addEventListener('click', () => {
            document.getElementById('game-status').style.display = 'none';
            this.showGarage();
        });
        document.getElementById('btn-goto-menu').addEventListener('click', () => {
            this.showMainMenu();
        });
    }

    _animateArrivalMarker() {
        if (!this.carMarker) return;
        const el = this.carMarker.getElement();
        if (!el) return;
        el.style.animation = 'arrival-bounce 0.6s ease-out';
        setTimeout(() => { el.style.animation = ''; }, 600);
    }

    _spawnConfetti() {
        const overlay = document.getElementById('game-status');
        if (!overlay) return;
        const colors = ['#f1c40f', '#e74c3c', '#2ecc71', '#75AADB', '#9b59b6', '#e67e22', '#1abc9c'];
        const count = 50;

        for (let i = 0; i < count; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti-piece';
            confetti.style.left = `${Math.random() * 100}%`;
            confetti.style.top = `${Math.random() * 40}%`;
            confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.width = `${6 + Math.random() * 8}px`;
            confetti.style.height = `${6 + Math.random() * 8}px`;
            confetti.style.animationDuration = `${1.5 + Math.random() * 2}s`;
            confetti.style.animationDelay = `${Math.random() * 0.4}s`;
            confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
            overlay.appendChild(confetti);

            setTimeout(() => confetti.remove(), 3000);
        }
    }

    showGarage() {
        this._updateMenuHeader();
        this._renderGarage();
        this.showScreen('garage');
    }

    _renderGarage() {
        const container = document.getElementById('garage-content');
        if (!container) return;

        let html = '<div class="garage-section"><h3>Mis Vehículos</h3><div class="vehicle-grid">';

        for (const v of VEHICLES) {
            const owned = this.player.ownedVehicles.includes(v.id);
            const equipped = this.player.currentVehicle === v.id;

            html += `
                <div class="vehicle-card ${equipped ? 'equipped' : ''} ${owned ? 'owned' : ''}">
                    <div class="vehicle-icon" style="color:${v.color}">${v.emoji}</div>
                    <div class="vehicle-name">${v.name}</div>
                    <div class="vehicle-model">${v.model}</div>
                    <div class="vehicle-speed">${v.speed} km/tecla</div>
                    <div class="vehicle-desc">${v.description}</div>
                    <div class="vehicle-actions">
                        ${owned
                            ? (equipped
                                ? '<button class="btn-secondary btn-sm" disabled>Equipado</button>'
                                : `<button class="btn-primary btn-sm equip-vehicle" data-id="${v.id}">Usar</button>`)
                            : `<button class="btn-buy btn-sm buy-vehicle" data-id="${v.id}">Comprar - $${v.cost.toLocaleString()}</button>`
                        }
                    </div>
                </div>`;
        }

        html += '</div></div>';

        html += '<div class="garage-section"><h3>Mejoras de Motor</h3><div class="engine-grid">';

        for (const e of ENGINE_UPGRADES) {
            const owned = e.level <= this.player.engineLevel;

            html += `
                <div class="engine-card ${owned ? 'owned' : ''}">
                    <div class="engine-level">Nivel ${e.level}</div>
                    <div class="engine-name">${e.name}</div>
                    <div class="engine-mult">x${e.multiplier.toFixed(1)} velocidad</div>
                    <div class="engine-actions">
                        ${owned
                            ? '<button class="btn-secondary btn-sm" disabled>Adquirido</button>'
                            : `<button class="btn-buy btn-sm buy-engine" data-level="${e.level}">Comprar - $${e.cost.toLocaleString()}</button>`
                        }
                    </div>
                </div>`;
        }

        html += '</div></div>';

        html += `
            <div class="garage-section">
                <h3>Velocidad Actual</h3>
                <div class="current-speed-display">
                    <span class="speed-value">${this.player.getKmPerKeystroke().toFixed(1)}</span>
                    <span class="speed-unit">km por tecla</span>
                </div>
            </div>
        `;

        container.innerHTML = html;

        container.querySelectorAll('.buy-vehicle').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                const vehicle = VEHICLES.find(v => v.id === id);
                if (!vehicle) return;
                if (confirm(`¿Comprar ${vehicle.model} por $${vehicle.cost.toLocaleString()}?`)) {
                    if (this.player.buyVehicle(id)) {
                        this.player.equipVehicle(id);
                        this.player.save();
                        this._renderGarage();
                        this._updateMenuHeader();
                    } else {
                        alert('No tenés suficiente dinero.');
                    }
                }
            });
        });

        container.querySelectorAll('.equip-vehicle').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                this.player.equipVehicle(id);
                this.player.save();
                this._renderGarage();
                this._updateMenuHeader();
            });
        });

        container.querySelectorAll('.buy-engine').forEach(btn => {
            btn.addEventListener('click', () => {
                const level = parseInt(btn.dataset.level);
                const upgrade = ENGINE_UPGRADES.find(e => e.level === level);
                if (!upgrade) return;
                if (confirm(`¿Comprar ${upgrade.name} por $${upgrade.cost.toLocaleString()}?`)) {
                    if (this.player.buyEngineUpgrade()) {
                        this.player.save();
                        this._renderGarage();
                        this._updateMenuHeader();
                    } else {
                        alert('No tenés suficiente dinero o ya tenés el máximo nivel.');
                    }
                }
            });
        });
    }

    showStats() {
        this._renderStats();
        this.showScreen('stats');
    }

    _renderStats() {
        if (!this.player) return;
        const s = this.player.stats;
        const v = this.player.getVehicle();
        const e = this.player.getEngineUpgrade();

        document.getElementById('stats-username').textContent = this.player.username;
        document.getElementById('stats-money').textContent = `$${this.player.money.toLocaleString()}`;
        document.getElementById('stats-km').textContent = `${Math.floor(this.player.totalKm).toLocaleString()} km`;
        document.getElementById('stats-vehicle').textContent = v.model;
        document.getElementById('stats-engine').textContent = e.name;
        document.getElementById('stats-speed').textContent =
            `${this.player.getKmPerKeystroke().toFixed(1)} km/tecla`;
        document.getElementById('stats-keystrokes').textContent = s.totalKeystrokes.toLocaleString();
        document.getElementById('stats-errors').textContent = s.totalErrors.toLocaleString();
        document.getElementById('stats-accuracy').textContent =
            s.totalKeystrokes > 0
                ? `${((1 - s.totalErrors / s.totalKeystrokes) * 100).toFixed(1)}%`
                : '—';
        document.getElementById('stats-levels').textContent = s.levelsCompleted;
        document.getElementById('stats-max-trip').textContent =
            s.maxKmSingleTrip > 0 ? `${Math.floor(s.maxKmSingleTrip).toLocaleString()} km` : '—';
        document.getElementById('stats-city').textContent = this.player.currentCity.split(',')[0];
    }

    logout() {
        if (this.map) {
            this.map.remove();
            this.map = null;
            this.mapInitialized = false;
        }
        this.player = null;
        this.game = null;
        this._renderUserList();
        document.getElementById('login-username').value = '';
        this.showScreen('login');
    }
}

let app;

document.addEventListener('DOMContentLoaded', () => {
    app = new App();
    app.init();

    document.addEventListener('keydown', (e) => {
        if (app.game && !app.game.completed) {
            app.handleGameKeydown(e);
        }
    });

    document.getElementById('btn-play').addEventListener('click', () => app.showLevelSelect());
    document.getElementById('btn-garage').addEventListener('click', () => app.showGarage());
    document.getElementById('btn-stats').addEventListener('click', () => app.showStats());
    document.getElementById('btn-logout').addEventListener('click', () => app.logout());

    document.getElementById('btn-back-menu').addEventListener('click', () => app.showMainMenu());
    document.getElementById('btn-back-menu-garage').addEventListener('click', () => app.showMainMenu());
    document.getElementById('btn-back-menu-stats').addEventListener('click', () => app.showMainMenu());

    document.getElementById('login-username').focus();
});
