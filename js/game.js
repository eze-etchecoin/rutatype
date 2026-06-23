class GameState {
    constructor(player, levelId, destination, distance) {
        this.player = player;
        this.levelId = levelId;
        this.destination = destination;
        this.totalDistance = distance;
        this.kmPerKeystroke = player.getKmPerKeystroke();
        this.text = getTextForDistance(distance, this.kmPerKeystroke);
        this.position = 0;
        this.errors = 0;
        this.keystrokes = 0;
        this.completed = false;
        this.routeCoords = null;
        this.routeDistance = null;
        this.routeGeometry = null;
        this.currentLatLng = null;
        this.startCoords = getRouteCoords(player.currentCity);
        this.endCoords = getRouteCoords(destination);
    }

    get progressKm() {
        return this.position * this.kmPerKeystroke;
    }

    get progressPercent() {
        return Math.min(100, (this.progressKm / this.totalDistance) * 100);
    }

    get moneyEarned() {
        return Math.floor(this.progressKm * CONFIG.MONEY_PER_KM);
    }

    get currentChar() {
        return this.text[this.position] || '';
    }

    get completedText() {
        return this.text.substring(0, this.position);
    }

    get remainingText() {
        return this.text.substring(this.position);
    }

    async fetchRoute() {
        const from = this.startCoords;
        const to = this.endCoords;
        if (!from || !to) {
            this._fallbackRoute();
            return;
        }

        const url = `${CONFIG.OSRM_URL}${from.lon},${from.lat};${to.lon},${to.lat}?overview=full&geometries=geojson`;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000);

        try {
            const response = await fetch(url, { signal: controller.signal });
            clearTimeout(timeout);
            const data = await response.json();

            if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
                const route = data.routes[0];
                this.routeDistance = route.distance / 1000;
                this.routeCoords = route.geometry.coordinates.map(c => [c[1], c[0]]);
                this.routeGeometry = route.geometry.coordinates;
            } else {
                this._fallbackRoute();
            }
        } catch {
            clearTimeout(timeout);
            this._fallbackRoute();
        }
    }

    _fallbackRoute() {
        const from = this.startCoords;
        const to = this.endCoords;
        if (!from || !to) return;

        this.routeDistance = this._haversineDistance(
            from.lat, from.lon, to.lat, to.lon
        );

        const numPoints = Math.max(50, Math.floor(this.routeDistance / 50));
        const coords = [];
        for (let i = 0; i <= numPoints; i++) {
            const t = i / numPoints;
            const lat = from.lat + (to.lat - from.lat) * t;
            const lon = from.lon + (to.lon - from.lon) * t;
            coords.push([lat, lon]);
        }
        this.routeCoords = coords;
    }

    _haversineDistance(lat1, lon1, lat2, lon2) {
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    getCurrentPositionOnRoute() {
        if (!this.routeCoords || this.routeCoords.length < 2) return null;

        const actualRouteDist = this.routeDistance || this.totalDistance;
        const fraction = Math.min(1, this.progressKm / this.totalDistance);
        const targetDist = fraction * actualRouteDist;

        let accumulated = 0;
        for (let i = 0; i < this.routeCoords.length - 1; i++) {
            const segDist = this._haversineDistance(
                this.routeCoords[i][0], this.routeCoords[i][1],
                this.routeCoords[i + 1][0], this.routeCoords[i + 1][1]
            );

            if (accumulated + segDist >= targetDist && segDist > 0) {
                const segFraction = (targetDist - accumulated) / segDist;
                const lat = this.routeCoords[i][0] + (this.routeCoords[i + 1][0] - this.routeCoords[i][0]) * segFraction;
                const lon = this.routeCoords[i][1] + (this.routeCoords[i + 1][1] - this.routeCoords[i][1]) * segFraction;
                return [lat, lon];
            }
            accumulated += segDist;
        }

        return this.routeCoords[this.routeCoords.length - 1];
    }

    handleKeystroke(key) {
        if (this.completed) return { correct: false, completed: true };
        if (key.length !== 1) return { correct: false, completed: false };

        this.keystrokes++;
        const expected = this.text[this.position];
        if (!expected) return { correct: false, completed: true };

        if (normalizeChar(key) === normalizeChar(expected)) {
            this.position++;
            if (this.position >= this.text.length) {
                this.completed = true;
            }
            return { correct: true, completed: this.completed };
        } else {
            this.errors++;
            return { correct: false, completed: false };
        }
    }

    complete() {
        const money = this.moneyEarned;
        this.player.addMoney(money);
        this.player.completeLevel(
            this.levelId,
            this.destination,
            this.totalDistance,
            this.keystrokes,
            this.errors
        );
        this.player.save();
        return money;
    }
}
