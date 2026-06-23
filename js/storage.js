class PlayerData {
    constructor(username) {
        this.username = username;
        this.money = 0;
        this.totalKm = 0;
        this.currentVehicle = 'citadino';
        this.ownedVehicles = ['citadino'];
        this.engineLevel = 1;
        this.completedLevels = [];
        this.currentCity = 'Córdoba, Argentina';
        this.stats = {
            totalKeystrokes: 0,
            totalErrors: 0,
            levelsCompleted: 0,
            maxKmSingleTrip: 0,
        };
        this.createdAt = new Date().toISOString();
    }

    static load(username) {
        const key = `rutatype_player_${username}`;
        const raw = localStorage.getItem(key);
        if (!raw) return null;

        try {
            const data = JSON.parse(raw);
            const player = new PlayerData(username);
            Object.assign(player, data);
            return player;
        } catch {
            return null;
        }
    }

    save() {
        const key = `rutatype_player_${this.username}`;
        localStorage.setItem(key, JSON.stringify(this));
    }

    static getAllUsers() {
        const users = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('rutatype_player_')) {
                const username = key.replace('rutatype_player_', '');
                const player = PlayerData.load(username);
                if (player) users.push({ username, createdAt: player.createdAt });
            }
        }
        return users.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    static deleteUser(username) {
        localStorage.removeItem(`rutatype_player_${username}`);
    }

    getVehicle() {
        return VEHICLES.find(v => v.id === this.currentVehicle) || VEHICLES[0];
    }

    getEngineUpgrade() {
        return ENGINE_UPGRADES.find(e => e.level === this.engineLevel) || ENGINE_UPGRADES[0];
    }

    getKmPerKeystroke() {
        const vehicle = this.getVehicle();
        const engine = this.getEngineUpgrade();
        return vehicle.speed * engine.multiplier;
    }

    getMaxEngineLevel() {
        return ENGINE_UPGRADES.length;
    }

    addMoney(amount) {
        this.money += amount;
    }

    deductMoney(amount) {
        if (this.money < amount) return false;
        this.money -= amount;
        return true;
    }

    buyVehicle(vehicleId) {
        const vehicle = VEHICLES.find(v => v.id === vehicleId);
        if (!vehicle || this.ownedVehicles.includes(vehicleId)) return false;
        if (!this.deductMoney(vehicle.cost)) return false;
        this.ownedVehicles.push(vehicleId);
        return true;
    }

    equipVehicle(vehicleId) {
        if (!this.ownedVehicles.includes(vehicleId)) return false;
        this.currentVehicle = vehicleId;
        return true;
    }

    buyEngineUpgrade() {
        const nextLevel = this.engineLevel + 1;
        if (nextLevel > this.getMaxEngineLevel()) return false;
        const upgrade = ENGINE_UPGRADES.find(e => e.level === nextLevel);
        if (!upgrade || !this.deductMoney(upgrade.cost)) return false;
        this.engineLevel = nextLevel;
        return true;
    }

    completeLevel(levelId, destination, distance, keystrokes, errors) {
        this.completedLevels.push(levelId);
        this.currentCity = destination;
        this.totalKm += distance;
        this.stats.totalKeystrokes += keystrokes;
        this.stats.totalErrors += errors;
        this.stats.levelsCompleted++;
        if (distance > this.stats.maxKmSingleTrip) {
            this.stats.maxKmSingleTrip = distance;
        }
    }

    hasCompleted(levelId) {
        return this.completedLevels.includes(levelId);
    }

    toJSON() {
        return { ...this };
    }
}
