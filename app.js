// Comprehensive Lithology Database
const LITHOLOGY_DATABASE = {
    igneous: {
        name: "Igneous Rocks",
        rocks: [
            "Granite", "Diorite", "Gabbro", "Peridotite", "Dunite",
            "Rhyolite", "Andesite", "Basalt", "Obsidian", "Pumice",
            "Scoria", "Tuff", "Breccia", "Agglomerate", "Volcanic Ash",
            "Syenite", "Monzonite", "Anorthosite", "Kimberlite", "Lamproite",
            "Trachyte", "Phonolite", "Dacite", "Komatiite", "Picrite"
        ]
    },
    sedimentary: {
        name: "Sedimentary Rocks",
        rocks: [
            "Sandstone", "Siltstone", "Shale", "Claystone", "Mudstone",
            "Limestone", "Dolomite", "Chalk", "Coquina", "Travertine",
            "Conglomerate", "Breccia", "Gravel", "Sand", "Silt", "Clay",
            "Coal", "Lignite", "Peat", "Oil Shale", "Chert", "Flint",
            "Gypsum", "Anhydrite", "Halite", "Rock Salt", "Evaporite",
            "Arkose", "Graywacke", "Quartzite", "Marl", "Diatomite"
        ]
    },
    metamorphic: {
        name: "Metamorphic Rocks",
        rocks: [
            "Gneiss", "Schist", "Slate", "Phyllite", "Quartzite",
            "Marble", "Amphibolite", "Eclogite", "Serpentinite", "Soapstone",
            "Hornfels", "Migmatite", "Mylonite", "Cataclasite", "Blueschist",
            "Greenschist", "Granulite", "Skarn", "Talc", "Chlorite Schist",
            "Biotite Schist", "Muscovite Schist", "Garnet Schist", "Staurolite Schist",
            "Kyanite Schist", "Sillimanite Schist", "Andalusite Schist"
        ]
    },
    structural: {
        name: "Structural Features",
        rocks: [
            "Fault", "Joint", "Fracture", "Cleavage", "Foliation",
            "Lineation", "Folding", "Anticline", "Syncline", "Monocline",
            "Thrust Fault", "Normal Fault", "Strike-Slip Fault", "Reverse Fault",
            "Shear Zone", "Mylonite Zone", "Breccia Zone", "Vein", "Dike",
            "Sill", "Laccolith", "Batholith", "Stock", "Pluton"
        ]
    },
    minerals: {
        name: "Common Minerals",
        rocks: [
            "Quartz", "Feldspar", "Mica", "Amphibole", "Pyroxene",
            "Olivine", "Garnet", "Calcite", "Dolomite", "Gypsum",
            "Halite", "Pyrite", "Chalcopyrite", "Galena", "Sphalerite",
            "Magnetite", "Hematite", "Limonite", "Goethite", "Chlorite",
            "Serpentine", "Talc", "Kaolinite", "Illite", "Montmorillonite"
        ]
    }
};

// Geological Terrain Measurement App
class GeologicalApp {
    constructor() {
        this.map = null;
        this.currentTool = 'measure';
        this.measurementPoints = [];
        this.waypoints = [];
        this.currentLocation = null;
        this.watchId = null;
        this.measurementLayer = null;
        this.waypointLayer = null;
        this.distanceUnit = 'meters';
        this.pendingWaypoint = null; // For storing waypoint data before modal
        this.selectedLithology = null;
        this.foldAnalysis = null; // Store fold analysis results
        this.foldLayer = null; // Layer for fold visualizations
        this.currentLanguage = 'en'; // Current language setting
        
        this.init();
    }

    init() {
        this.initMap();
        this.bindEvents();
        this.loadSettings();
        this.showLoading(false);
    }

    initMap() {
        // Initialize the map centered on a default location
        this.map = L.map('map', {
            zoomControl: true,
            attributionControl: true,
            touchZoom: true,
            doubleClickZoom: true,
            scrollWheelZoom: true,
            dragging: true
        }).setView([40.7128, -74.0060], 10); // Default to NYC

        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(this.map);

        // Add scale control
        L.control.scale({
            position: 'bottomleft',
            metric: true,
            imperial: false
        }).addTo(this.map);

        // Initialize layers
        this.measurementLayer = L.layerGroup().addTo(this.map);
        this.waypointLayer = L.layerGroup().addTo(this.map);
        this.foldLayer = L.layerGroup().addTo(this.map);

        // Map click event
        this.map.on('click', (e) => this.handleMapClick(e));
        
        // Map move event for coordinate updates
        this.map.on('move', () => this.updateCoordinates());
    }

    bindEvents() {
        // Tool selection
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setActiveTool(e.target.dataset.tool);
            });
        });

        // GPS button
        document.getElementById('gps-btn').addEventListener('click', () => {
            this.getCurrentLocation();
        });

        // Menu button
        document.getElementById('menu-btn').addEventListener('click', () => {
            this.toggleMenu();
        });

        // Close menu button
        document.getElementById('close-menu-btn').addEventListener('click', () => {
            this.toggleMenu();
        });

        // Clear button
        document.getElementById('clear-btn').addEventListener('click', () => {
            this.clearMeasurements();
        });

        // Export button
        document.getElementById('export-btn').addEventListener('click', () => {
            this.exportData();
        });

        // Settings
        document.getElementById('show-grid').addEventListener('change', (e) => {
            this.toggleGrid(e.target.checked);
        });

        document.getElementById('show-scale').addEventListener('change', (e) => {
            this.toggleScale(e.target.checked);
        });

        document.getElementById('distance-unit').addEventListener('change', (e) => {
            this.distanceUnit = e.target.value;
            this.updateMeasurements();
        });

        // Import/Export
        document.getElementById('import-btn').addEventListener('click', () => {
            this.importData();
        });

        document.getElementById('clear-data-btn').addEventListener('click', () => {
            this.clearAllData();
        });

        // Geological modal events
        document.getElementById('close-geological-modal').addEventListener('click', () => {
            this.closeGeologicalModal();
        });

        document.getElementById('cancel-geological').addEventListener('click', () => {
            this.closeGeologicalModal();
        });

        document.getElementById('geological-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveGeologicalWaypoint();
        });

        // Lithology search
        document.getElementById('lithology-search').addEventListener('input', (e) => {
            this.searchLithology(e.target.value);
        });

        document.getElementById('lithology-search').addEventListener('focus', () => {
            this.showLithologySuggestions();
        });

        // Close suggestions when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-container')) {
                this.hideLithologySuggestions();
            }
        });

        // Fold analysis events
        document.getElementById('clear-fold-analysis').addEventListener('click', () => {
            this.clearFoldAnalysis();
        });

        document.getElementById('export-fold-data').addEventListener('click', () => {
            this.exportFoldData();
        });

        // Show/hide strike-dip legend when waypoints with strike/dip are present
        this.updateStrikeDipLegend();

        // Language change
        document.getElementById('language').addEventListener('change', (e) => {
            this.changeLanguage(e.target.value);
        });

        // Touch events for mobile
        this.map.getContainer().addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                this.lastTouchTime = Date.now();
            }
        });

        this.map.getContainer().addEventListener('touchend', (e) => {
            if (e.changedTouches.length === 1) {
                const touchDuration = Date.now() - this.lastTouchTime;
                if (touchDuration < 200) {
                    // Single tap - handled by map click
                }
            }
        });
    }

    setActiveTool(tool) {
        this.currentTool = tool;
        
        // Update UI
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tool="${tool}"]`).classList.add('active');

        // Update cursor
        const mapContainer = this.map.getContainer();
        mapContainer.style.cursor = 'crosshair';
    }

    handleMapClick(e) {
        const lat = e.latlng.lat;
        const lng = e.latlng.lng;

        switch (this.currentTool) {
            case 'measure':
                this.addMeasurementPoint(lat, lng);
                break;
            case 'waypoint':
                this.addWaypoint(lat, lng);
                break;
            case 'bearing':
                this.addBearingPoint(lat, lng);
                break;
            case 'area':
                this.addAreaPoint(lat, lng);
                break;
            case 'fold':
                this.performFoldAnalysis();
                break;
        }
    }

    addMeasurementPoint(lat, lng) {
        this.measurementPoints.push({ lat, lng, timestamp: Date.now() });
        
        // Add marker
        const marker = L.circleMarker([lat, lng], {
            radius: 8,
            fillColor: '#dc3545',
            color: 'white',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8
        }).addTo(this.measurementLayer);

        // Add popup with coordinates
        marker.bindPopup(`
            <div class="marker-popup">
                <strong>Measurement Point</strong><br>
                Lat: ${lat.toFixed(6)}<br>
                Lng: ${lng.toFixed(6)}<br>
                <button onclick="app.removeMeasurementPoint(${this.measurementPoints.length - 1})" 
                        class="remove-btn">Remove</button>
            </div>
        `);

        this.updateMeasurements();
        this.showToast('Measurement point added', 'success');
    }

    addWaypoint(lat, lng) {
        // Store pending waypoint data
        this.pendingWaypoint = {
            lat,
            lng,
            timestamp: Date.now()
        };
        
        // Show geological data modal
        this.showGeologicalModal();
    }

    addBearingPoint(lat, lng) {
        if (this.measurementPoints.length === 0) {
            this.showToast('Add a measurement point first', 'error');
            return;
        }

        const lastPoint = this.measurementPoints[this.measurementPoints.length - 1];
        const bearing = this.calculateBearing(lastPoint.lat, lastPoint.lng, lat, lng);
        const distance = this.calculateDistance(lastPoint.lat, lastPoint.lng, lat, lng);

        // Add line
        const line = L.polyline([lastPoint, { lat, lng }], {
            color: '#007bff',
            weight: 3,
            opacity: 0.8
        }).addTo(this.measurementLayer);

        // Add bearing marker
        const marker = L.circleMarker([lat, lng], {
            radius: 6,
            fillColor: '#007bff',
            color: 'white',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8
        }).addTo(this.measurementLayer);

        marker.bindPopup(`
            <div class="marker-popup">
                <strong>Bearing Point</strong><br>
                Bearing: ${bearing.toFixed(1)}°<br>
                Distance: ${this.formatDistance(distance)}<br>
                <button onclick="app.removeLastMeasurement()" 
                        class="remove-btn">Remove</button>
            </div>
        `);

        this.updateMeasurements();
        this.showToast(`Bearing: ${bearing.toFixed(1)}°`, 'success');
    }

    addAreaPoint(lat, lng) {
        this.measurementPoints.push({ lat, lng, timestamp: Date.now() });
        
        // Add marker
        const marker = L.circleMarker([lat, lng], {
            radius: 8,
            fillColor: '#28a745',
            color: 'white',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8
        }).addTo(this.measurementLayer);

        // If we have at least 3 points, draw the area
        if (this.measurementPoints.length >= 3) {
            this.drawArea();
        }

        this.updateMeasurements();
        this.showToast('Area point added', 'success');
    }

    drawArea() {
        if (this.measurementPoints.length < 3) return;

        // Remove existing area polygon
        this.measurementLayer.eachLayer(layer => {
            if (layer instanceof L.Polygon) {
                this.measurementLayer.removeLayer(layer);
            }
        });

        // Create new polygon
        const polygon = L.polygon(this.measurementPoints.map(p => [p.lat, p.lng]), {
            color: '#28a745',
            weight: 2,
            opacity: 0.8,
            fillColor: '#28a745',
            fillOpacity: 0.2
        }).addTo(this.measurementLayer);

        // Calculate area
        const area = this.calculateArea(this.measurementPoints);
        
        polygon.bindPopup(`
            <div class="marker-popup">
                <strong>Area Measurement</strong><br>
                Area: ${this.formatArea(area)}<br>
                Points: ${this.measurementPoints.length}<br>
                <button onclick="app.clearMeasurements()" 
                        class="remove-btn">Clear</button>
            </div>
        `);
    }

    calculateDistance(lat1, lng1, lat2, lng2) {
        const R = 6371000; // Earth's radius in meters
        const dLat = this.toRadians(lat2 - lat1);
        const dLng = this.toRadians(lng2 - lng1);
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
                Math.sin(dLng/2) * Math.sin(dLng/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    }

    calculateBearing(lat1, lng1, lat2, lng2) {
        const dLng = this.toRadians(lng2 - lng1);
        const lat1Rad = this.toRadians(lat1);
        const lat2Rad = this.toRadians(lat2);
        
        const y = Math.sin(dLng) * Math.cos(lat2Rad);
        const x = Math.cos(lat1Rad) * Math.sin(lat2Rad) - 
                  Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLng);
        
        let bearing = Math.atan2(y, x);
        bearing = this.toDegrees(bearing);
        bearing = (bearing + 360) % 360;
        
        return bearing;
    }

    calculateArea(points) {
        if (points.length < 3) return 0;
        
        // Using the shoelace formula for polygon area
        let area = 0;
        const n = points.length;
        
        for (let i = 0; i < n; i++) {
            const j = (i + 1) % n;
            area += points[i].lng * points[j].lat;
            area -= points[j].lng * points[i].lat;
        }
        
        area = Math.abs(area) / 2;
        
        // Convert to square meters (approximate)
        const lat1 = points[0].lat;
        const lat2 = points[1].lat;
        const lng1 = points[0].lng;
        const lng2 = points[1].lng;
        
        const latDist = this.calculateDistance(lat1, lng1, lat2, lng1);
        const lngDist = this.calculateDistance(lat1, lng1, lat1, lng2);
        
        const latScale = latDist / Math.abs(lat2 - lat1);
        const lngScale = lngDist / Math.abs(lng2 - lng1);
        
        return area * latScale * lngScale;
    }

    toRadians(degrees) {
        return degrees * (Math.PI / 180);
    }

    toDegrees(radians) {
        return radians * (180 / Math.PI);
    }

    formatDistance(distance) {
        switch (this.distanceUnit) {
            case 'feet':
                return `${(distance * 3.28084).toFixed(2)} ft`;
            case 'kilometers':
                return `${(distance / 1000).toFixed(3)} km`;
            case 'miles':
                return `${(distance * 0.000621371).toFixed(3)} mi`;
            default:
                return `${distance.toFixed(2)} m`;
        }
    }

    formatArea(area) {
        switch (this.distanceUnit) {
            case 'feet':
                return `${(area * 10.7639).toFixed(2)} sq ft`;
            case 'kilometers':
                return `${(area / 1000000).toFixed(6)} sq km`;
            case 'miles':
                return `${(area * 3.861e-7).toFixed(6)} sq mi`;
            default:
                return `${area.toFixed(2)} sq m`;
        }
    }

    updateMeasurements() {
        const center = this.map.getCenter();
        document.getElementById('latitude').textContent = center.lat.toFixed(6);
        document.getElementById('longitude').textContent = center.lng.toFixed(6);

        if (this.measurementPoints.length >= 2) {
            const totalDistance = this.calculateTotalDistance();
            document.getElementById('distance').textContent = this.formatDistance(totalDistance);
        } else {
            document.getElementById('distance').textContent = '--';
        }

        if (this.measurementPoints.length >= 2) {
            const lastTwo = this.measurementPoints.slice(-2);
            const bearing = this.calculateBearing(
                lastTwo[0].lat, lastTwo[0].lng,
                lastTwo[1].lat, lastTwo[1].lng
            );
            document.getElementById('bearing').textContent = `${bearing.toFixed(1)}°`;
        } else {
            document.getElementById('bearing').textContent = '--';
        }
    }

    calculateTotalDistance() {
        let total = 0;
        for (let i = 1; i < this.measurementPoints.length; i++) {
            const prev = this.measurementPoints[i - 1];
            const curr = this.measurementPoints[i];
            total += this.calculateDistance(prev.lat, prev.lng, curr.lat, curr.lng);
        }
        return total;
    }

    updateCoordinates() {
        const center = this.map.getCenter();
        document.getElementById('latitude').textContent = center.lat.toFixed(6);
        document.getElementById('longitude').textContent = center.lng.toFixed(6);
    }

    getCurrentLocation() {
        if (!navigator.geolocation) {
            this.showToast('Geolocation not supported', 'error');
            return;
        }

        this.showLoading(true, 'Getting location...');

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                const accuracy = position.coords.accuracy;

                this.currentLocation = { lat, lng, accuracy };
                this.map.setView([lat, lng], 16);

                // Add current location marker
                L.circleMarker([lat, lng], {
                    radius: 12,
                    fillColor: '#007bff',
                    color: 'white',
                    weight: 3,
                    opacity: 1,
                    fillOpacity: 0.8
                }).bindPopup(`
                    <div class="marker-popup">
                        <strong>Current Location</strong><br>
                        Lat: ${lat.toFixed(6)}<br>
                        Lng: ${lng.toFixed(6)}<br>
                        Accuracy: ±${accuracy.toFixed(0)}m
                    </div>
                `).addTo(this.map);

                this.showLoading(false);
                this.showToast(`Location found (accuracy: ±${accuracy.toFixed(0)}m)`, 'success');
            },
            (error) => {
                this.showLoading(false);
                let message = 'Location access denied';
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        message = 'Location access denied';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        message = 'Location unavailable';
                        break;
                    case error.TIMEOUT:
                        message = 'Location request timeout';
                        break;
                }
                this.showToast(message, 'error');
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000
            }
        );
    }

    clearMeasurements() {
        this.measurementPoints = [];
        this.measurementLayer.clearLayers();
        this.updateMeasurements();
        this.showToast('Measurements cleared', 'success');
    }

    clearAllData() {
        if (confirm('Are you sure you want to clear all data?')) {
            this.clearMeasurements();
            this.waypoints = [];
            this.waypointLayer.clearLayers();
            this.map.eachLayer(layer => {
                if (layer instanceof L.CircleMarker) {
                    this.map.removeLayer(layer);
                }
            });
            this.showToast('All data cleared', 'success');
        }
    }

    exportData() {
        const data = {
            measurementPoints: this.measurementPoints,
            waypoints: this.waypoints,
            currentLocation: this.currentLocation,
            exportDate: new Date().toISOString(),
            settings: {
                distanceUnit: this.distanceUnit
            },
            metadata: {
                appVersion: "1.0.0",
                geologicalData: true,
                totalWaypoints: this.waypoints.length,
                totalMeasurements: this.measurementPoints.length
            }
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], {
            type: 'application/json'
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `geological-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showToast('Data exported successfully', 'success');
    }

    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const data = JSON.parse(e.target.result);
                        this.loadImportedData(data);
                        this.showToast('Data imported successfully', 'success');
                    } catch (error) {
                        this.showToast('Invalid file format', 'error');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }

    loadImportedData(data) {
        if (data.measurementPoints) {
            this.measurementPoints = data.measurementPoints;
            this.redrawMeasurements();
        }
        if (data.waypoints) {
            this.waypoints = data.waypoints;
            this.redrawWaypoints();
        }
        if (data.settings && data.settings.distanceUnit) {
            this.distanceUnit = data.settings.distanceUnit;
            document.getElementById('distance-unit').value = this.distanceUnit;
        }
        this.updateMeasurements();
    }

    redrawMeasurements() {
        this.measurementLayer.clearLayers();
        this.measurementPoints.forEach((point, index) => {
            const marker = L.circleMarker([point.lat, point.lng], {
                radius: 8,
                fillColor: '#dc3545',
                color: 'white',
                weight: 2,
                opacity: 1,
                fillOpacity: 0.8
            }).addTo(this.measurementLayer);

            marker.bindPopup(`
                <div class="marker-popup">
                    <strong>Measurement Point</strong><br>
                    Lat: ${point.lat.toFixed(6)}<br>
                    Lng: ${point.lng.toFixed(6)}<br>
                    <button onclick="app.removeMeasurementPoint(${index})" 
                            class="remove-btn">Remove</button>
                </div>
            `);
        });

        if (this.measurementPoints.length >= 3) {
            this.drawArea();
        }
    }

    redrawWaypoints() {
        this.waypointLayer.clearLayers();
        this.waypoints.forEach(waypoint => {
            this.createWaypointMarker(waypoint);
        });
        this.updateStrikeDipLegend();
    }

    removeMeasurementPoint(index) {
        this.measurementPoints.splice(index, 1);
        this.redrawMeasurements();
        this.updateMeasurements();
    }

    removeWaypoint(id) {
        this.waypoints = this.waypoints.filter(wp => wp.id !== id);
        this.redrawWaypoints();
        this.updateStrikeDipLegend();
    }

    renameWaypoint(id, name) {
        const waypoint = this.waypoints.find(wp => wp.id === id);
        if (waypoint) {
            waypoint.name = name;
        }
    }

    removeLastMeasurement() {
        if (this.measurementPoints.length > 0) {
            this.measurementPoints.pop();
            this.redrawMeasurements();
            this.updateMeasurements();
        }
    }

    toggleMenu() {
        const menu = document.getElementById('side-menu');
        menu.classList.toggle('open');
    }

    toggleGrid(show) {
        // Grid functionality can be implemented here
        console.log('Grid toggle:', show);
    }

    toggleScale(show) {
        // Scale control is already handled by Leaflet
        console.log('Scale toggle:', show);
    }

    showLoading(show, message = 'Loading...') {
        const overlay = document.getElementById('loading-overlay');
        if (show) {
            overlay.classList.remove('hidden');
            overlay.querySelector('p').textContent = message;
        } else {
            overlay.classList.add('hidden');
        }
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        
        container.appendChild(toast);
        
        // Trigger animation
        setTimeout(() => toast.classList.add('show'), 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => container.removeChild(toast), 300);
        }, 3000);
    }

    loadSettings() {
        const saved = localStorage.getItem('geological-app-settings');
        if (saved) {
            const settings = JSON.parse(saved);
            this.distanceUnit = settings.distanceUnit || 'meters';
            this.currentLanguage = settings.language || 'en';
            document.getElementById('distance-unit').value = this.distanceUnit;
            document.getElementById('language').value = this.currentLanguage;
            this.updateLanguageElements();
        }
    }

    saveSettings() {
        const settings = {
            distanceUnit: this.distanceUnit,
            language: this.currentLanguage
        };
        localStorage.setItem('geological-app-settings', JSON.stringify(settings));
    }

    // Geological Modal Methods
    showGeologicalModal() {
        const modal = document.getElementById('geological-modal');
        modal.classList.add('show');
        
        // Set default waypoint name
        const waypointId = this.waypoints.length + 1;
        document.getElementById('waypoint-name').value = `Waypoint ${waypointId}`;
        
        // Clear form
        this.clearGeologicalForm();
        
        // Focus on name field
        document.getElementById('waypoint-name').focus();
    }

    closeGeologicalModal() {
        const modal = document.getElementById('geological-modal');
        modal.classList.remove('show');
        this.pendingWaypoint = null;
        this.selectedLithology = null;
        this.clearGeologicalForm();
    }

    clearGeologicalForm() {
        document.getElementById('geological-form').reset();
        document.getElementById('lithology-search').value = '';
        document.getElementById('selected-lithology').classList.remove('show');
        document.getElementById('selected-lithology').innerHTML = '';
        this.hideLithologySuggestions();
    }


    createWaypointMarker(waypoint) {
        const color = this.getLithologyColor(waypoint.geologicalData.lithology);
        
        // Check if we have strike/dip data for custom symbol
        const hasStrikeDip = waypoint.geologicalData && 
                           waypoint.geologicalData.strike && 
                           waypoint.geologicalData.dipAngle;

        if (hasStrikeDip) {
            // Create custom strike/dip symbol
            const strikeDipIcon = this.createStrikeDipIcon(waypoint.geologicalData);
            const marker = L.marker([waypoint.lat, waypoint.lng], {
                icon: strikeDipIcon
            }).addTo(this.waypointLayer);
            marker.bindPopup(this.createWaypointPopup(waypoint));
        } else {
            // Use regular colored circle marker
            const marker = L.circleMarker([waypoint.lat, waypoint.lng], {
                radius: 12,
                fillColor: color,
                color: 'white',
                weight: 3,
                opacity: 1,
                fillOpacity: 0.8
            }).addTo(this.waypointLayer);
            marker.bindPopup(this.createWaypointPopup(waypoint));
        }
    }

    createWaypointPopup(waypoint) {
        const geo = waypoint.geologicalData;
        const lithologySymbol = this.getLithologySymbol(geo.lithology);
        
        let geologicalInfo = '';
        if (geo.lithology) {
            geologicalInfo = `
                <div class="geological-data">
                    <h5>${lithologySymbol} ${geo.lithology}</h5>
                    ${geo.strike ? `<p>Strike: ${geo.strike}°</p>` : ''}
                    ${geo.dipAngle ? `<p>Dip: ${geo.dipAngle}°</p>` : ''}
                    ${geo.attitudeMethod ? `<p>Method: ${geo.attitudeMethod}</p>` : ''}
                    ${geo.description ? `<p>Description: ${geo.description}</p>` : ''}
                    ${geo.sampleCollected ? `<p>Sample: Collected</p>` : ''}
                </div>
            `;
        }

        return `
            <div class="waypoint-popup">
                <h4>${waypoint.name}</h4>
                <div class="coordinates">
                    Lat: ${waypoint.lat.toFixed(6)}<br>
                    Lng: ${waypoint.lng.toFixed(6)}
                </div>
                ${geologicalInfo}
                <div class="actions">
                    <button class="edit" onclick="app.editWaypoint(${waypoint.id})">Edit</button>
                    <button class="delete" onclick="app.removeWaypoint(${waypoint.id})">Delete</button>
                </div>
            </div>
        `;
    }

    getLithologyColor(lithology) {
        if (!lithology) return '#2c5530';
        
        const lowerLith = lithology.toLowerCase();
        if (LITHOLOGY_DATABASE.igneous.rocks.some(rock => lowerLith.includes(rock.toLowerCase()))) {
            return '#dc3545'; // Red for igneous
        } else if (LITHOLOGY_DATABASE.sedimentary.rocks.some(rock => lowerLith.includes(rock.toLowerCase()))) {
            return '#ffc107'; // Yellow for sedimentary
        } else if (LITHOLOGY_DATABASE.metamorphic.rocks.some(rock => lowerLith.includes(rock.toLowerCase()))) {
            return '#6f42c1'; // Purple for metamorphic
        } else if (LITHOLOGY_DATABASE.structural.rocks.some(rock => lowerLith.includes(rock.toLowerCase()))) {
            return '#17a2b8'; // Blue for structural
        } else if (LITHOLOGY_DATABASE.minerals.rocks.some(rock => lowerLith.includes(rock.toLowerCase()))) {
            return '#28a745'; // Green for minerals
        }
        return '#2c5530'; // Default green
    }

    getLithologySymbol(lithology) {
        if (!lithology) return '<span class="geological-symbol unknown"></span>';
        
        const lowerLith = lithology.toLowerCase();
        if (LITHOLOGY_DATABASE.igneous.rocks.some(rock => lowerLith.includes(rock.toLowerCase()))) {
            return '<span class="geological-symbol igneous"></span>';
        } else if (LITHOLOGY_DATABASE.sedimentary.rocks.some(rock => lowerLith.includes(rock.toLowerCase()))) {
            return '<span class="geological-symbol sedimentary"></span>';
        } else if (LITHOLOGY_DATABASE.metamorphic.rocks.some(rock => lowerLith.includes(rock.toLowerCase()))) {
            return '<span class="geological-symbol metamorphic"></span>';
        }
        return '<span class="geological-symbol unknown"></span>';
    }

    createStrikeDipIcon(geologicalData) {
        const strike = parseFloat(geologicalData.strike) || 0;
        const dip = parseFloat(geologicalData.dipAngle) || 0;
        
        // Create SVG for strike and dip symbol
        const svg = this.createStrikeDipSVG(strike, dip);
        
        return L.divIcon({
            className: 'strike-dip-marker',
            html: `<div class="strike-dip-symbol">${svg}</div>`,
            iconSize: [30, 30],
            iconAnchor: [15, 15]
        });
    }

    createStrikeDipSVG(strike, dip) {
        // Convert angles to radians
        const strikeRad = this.toRadians(strike);
        
        // Center point
        const centerX = 10;
        const centerY = 10;
        
        // Strike line length
        const strikeLength = 8;
        
        // Calculate strike line endpoints
        const strikeX1 = centerX - strikeLength * Math.cos(strikeRad);
        const strikeY1 = centerY - strikeLength * Math.sin(strikeRad);
        const strikeX2 = centerX + strikeLength * Math.cos(strikeRad);
        const strikeY2 = centerY + strikeLength * Math.sin(strikeRad);
        
        // Dip line length (shorter, perpendicular to strike)
        const dipLength = 4;
        
        // Calculate dip line endpoint (perpendicular to strike, 90 degrees clockwise)
        const dipDirection = strike + 90; // Dip is always perpendicular to strike
        const dipDirRad = this.toRadians(dipDirection);
        const dipX = centerX + dipLength * Math.cos(dipDirRad);
        const dipY = centerY + dipLength * Math.sin(dipDirRad);
        
        // Create SVG
        const svg = `
            <svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                <!-- Strike line (longer line) -->
                <line x1="${strikeX1}" y1="${strikeY1}" x2="${strikeX2}" y2="${strikeY2}" 
                      class="strike-line" />
                
                <!-- Dip line (shorter line, perpendicular to strike) -->
                <line x1="${centerX}" y1="${centerY}" x2="${dipX}" y2="${dipY}" 
                      class="dip-line" />
                
                <!-- Dip angle number -->
                <text x="${centerX}" y="${centerY - 6}" class="dip-number">${Math.round(dip)}</text>
            </svg>
        `;
        
        return svg;
    }

    updateStrikeDipLegend() {
        const legend = document.getElementById('strike-dip-legend');
        const hasStrikeDipWaypoints = this.waypoints.some(wp => 
            wp.geologicalData && 
            wp.geologicalData.strike && 
            wp.geologicalData.dipAngle
        );
        
        if (hasStrikeDipWaypoints) {
            legend.style.display = 'block';
        } else {
            legend.style.display = 'none';
        }
    }

    // Lithology Search Methods
    searchLithology(query) {
        if (!query || query.length < 2) {
            this.hideLithologySuggestions();
            return;
        }

        const suggestions = [];
        const lowerQuery = query.toLowerCase();

        // Search through all categories
        Object.entries(LITHOLOGY_DATABASE).forEach(([category, data]) => {
            const matchingRocks = data.rocks.filter(rock => 
                rock.toLowerCase().includes(lowerQuery)
            );
            
            if (matchingRocks.length > 0) {
                suggestions.push({
                    category: data.name,
                    rocks: matchingRocks.slice(0, 5) // Limit to 5 per category
                });
            }
        });

        this.displayLithologySuggestions(suggestions);
    }

    displayLithologySuggestions(suggestions) {
        const container = document.getElementById('lithology-suggestions');
        container.innerHTML = '';

        if (suggestions.length === 0) {
            container.innerHTML = '<div class="suggestion-item">No matches found</div>';
            container.classList.add('show');
            return;
        }

        suggestions.forEach(category => {
            const categoryDiv = document.createElement('div');
            categoryDiv.className = 'suggestion-category';
            categoryDiv.textContent = category.category;
            container.appendChild(categoryDiv);

            category.rocks.forEach(rock => {
                const item = document.createElement('div');
                item.className = 'suggestion-item';
                item.textContent = rock;
                item.addEventListener('click', () => {
                    this.selectLithology(rock);
                });
                container.appendChild(item);
            });
        });

        container.classList.add('show');
    }

    showLithologySuggestions() {
        const container = document.getElementById('lithology-suggestions');
        if (container.children.length > 0) {
            container.classList.add('show');
        }
    }

    hideLithologySuggestions() {
        const container = document.getElementById('lithology-suggestions');
        container.classList.remove('show');
    }

    selectLithology(lithology) {
        this.selectedLithology = lithology;
        document.getElementById('lithology-search').value = lithology;
        
        const selectedDiv = document.getElementById('selected-lithology');
        selectedDiv.innerHTML = `
            ${this.getLithologySymbol(lithology)} ${lithology}
            <button class="remove-selection" onclick="app.removeLithologySelection()">×</button>
        `;
        selectedDiv.classList.add('show');
        
        this.hideLithologySuggestions();
    }

    removeLithologySelection() {
        this.selectedLithology = null;
        document.getElementById('lithology-search').value = '';
        document.getElementById('selected-lithology').classList.remove('show');
        document.getElementById('selected-lithology').innerHTML = '';
    }

    // Edit waypoint functionality
    editWaypoint(waypointId) {
        const waypoint = this.waypoints.find(wp => wp.id === waypointId);
        if (!waypoint) return;

        this.pendingWaypoint = {
            lat: waypoint.lat,
            lng: waypoint.lng,
            timestamp: waypoint.timestamp,
            editingId: waypointId
        };

        // Populate form with existing data
        document.getElementById('waypoint-name').value = waypoint.name;
        
        if (waypoint.geologicalData) {
            const geo = waypoint.geologicalData;
            if (geo.lithology) {
                this.selectLithology(geo.lithology);
            }
            document.getElementById('dip-angle').value = geo.dipAngle || '';
            document.getElementById('strike').value = geo.strike || '';
            document.getElementById('attitude-method').value = geo.attitudeMethod || 'compass';
            document.getElementById('description').value = geo.description || '';
            document.getElementById('sample-collected').checked = geo.sampleCollected || false;
        }

        this.showGeologicalModal();
    }

    // Update save method to handle editing
    saveGeologicalWaypoint() {
        if (!this.pendingWaypoint) return;

        const formData = {
            name: document.getElementById('waypoint-name').value,
            lithology: this.selectedLithology,
            dipAngle: document.getElementById('dip-angle').value,
            strike: document.getElementById('strike').value,
            attitudeMethod: document.getElementById('attitude-method').value,
            description: document.getElementById('description').value,
            sampleCollected: document.getElementById('sample-collected').checked
        };

        if (this.pendingWaypoint.editingId) {
            // Editing existing waypoint
            const waypoint = this.waypoints.find(wp => wp.id === this.pendingWaypoint.editingId);
            if (waypoint) {
                waypoint.name = formData.name;
                waypoint.geologicalData = formData;
                
                // Update marker
                this.waypointLayer.clearLayers();
                this.redrawWaypoints();
                this.updateStrikeDipLegend();
                
                this.showToast('Waypoint updated', 'success');
            }
        } else {
            // Creating new waypoint
            const waypointId = this.waypoints.length + 1;
            const waypoint = {
                id: waypointId,
                lat: this.pendingWaypoint.lat,
                lng: this.pendingWaypoint.lng,
                timestamp: this.pendingWaypoint.timestamp,
                name: formData.name,
                geologicalData: formData
            };

            this.waypoints.push(waypoint);
            this.createWaypointMarker(waypoint);
            this.updateStrikeDipLegend();
            
            this.showToast(`Waypoint ${waypointId} added with geological data`, 'success');
        }
        
        this.closeGeologicalModal();
    }

    // Fold Analysis Methods
    performFoldAnalysis() {
        // Get waypoints with strike/dip data
        const waypointsWithStrikeDip = this.waypoints.filter(wp => 
            wp.geologicalData && 
            wp.geologicalData.strike && 
            wp.geologicalData.dipDirection && 
            wp.geologicalData.dipAngle
        );

        if (waypointsWithStrikeDip.length < 2) {
            this.showToast('Need at least 2 waypoints with strike/dip data for fold analysis', 'error');
            return;
        }

        this.showLoading(true, 'Analyzing fold structures...');

        // Perform fold analysis
        setTimeout(() => {
            this.foldAnalysis = this.analyzeFolds(waypointsWithStrikeDip);
            this.displayFoldAnalysis();
            this.visualizeFolds();
            this.showLoading(false);
            this.showToast('Fold analysis completed', 'success');
        }, 1000);
    }

    analyzeFolds(waypoints) {
        const analysis = {
            totalWaypoints: waypoints.length,
            folds: [],
            summary: {
                anticlines: 0,
                synclines: 0,
                monoclines: 0,
                averagePlunge: 0,
                averageTrend: 0
            }
        };

        // Group waypoints by proximity and similar strike directions
        const groups = this.groupWaypointsByFold(waypoints);
        
        groups.forEach((group, index) => {
            if (group.length >= 2) {
                const fold = this.analyzeFoldGroup(group, index + 1);
                analysis.folds.push(fold);
                
                // Update summary
                if (fold.type === 'anticline') analysis.summary.anticlines++;
                else if (fold.type === 'syncline') analysis.summary.synclines++;
                else if (fold.type === 'monocline') analysis.summary.monoclines++;
            }
        });

        // Calculate average plunge and trend
        if (analysis.folds.length > 0) {
            const totalPlunge = analysis.folds.reduce((sum, fold) => sum + fold.plunge, 0);
            const totalTrend = analysis.folds.reduce((sum, fold) => sum + fold.trend, 0);
            analysis.summary.averagePlunge = totalPlunge / analysis.folds.length;
            analysis.summary.averageTrend = totalTrend / analysis.folds.length;
        }

        return analysis;
    }

    groupWaypointsByFold(waypoints) {
        const groups = [];
        const processed = new Set();

        waypoints.forEach((wp, index) => {
            if (processed.has(index)) return;

            const group = [wp];
            processed.add(index);

            // Find nearby waypoints with similar strike
            waypoints.forEach((otherWp, otherIndex) => {
                if (processed.has(otherIndex)) return;

                const distance = this.calculateDistance(wp.lat, wp.lng, otherWp.lat, otherWp.lng);
                const strikeDiff = Math.abs(this.normalizeAngle(wp.geologicalData.strike - otherWp.geologicalData.strike));

                // Group if within 500m and strike difference < 30°
                if (distance < 500 && strikeDiff < 30) {
                    group.push(otherWp);
                    processed.add(otherIndex);
                }
            });

            groups.push(group);
        });

        return groups;
    }

    analyzeFoldGroup(group, foldNumber) {
        // Calculate average strike and dip
        const avgStrike = this.calculateAverageStrike(group);
        const avgDip = this.calculateAverageDip(group);
        
        // Determine fold type based on dip directions
        const foldType = this.determineFoldType(group);
        
        // Calculate fold axis (perpendicular to average strike)
        const foldAxis = this.calculateFoldAxis(avgStrike, avgDip);
        
        // Calculate plunge and trend
        const plunge = this.calculatePlunge(group);
        const trend = this.calculateTrend(group);

        return {
            id: foldNumber,
            type: foldType,
            waypoints: group,
            averageStrike: avgStrike,
            averageDip: avgDip,
            foldAxis: foldAxis,
            plunge: plunge,
            trend: trend,
            confidence: this.calculateConfidence(group),
            center: this.calculateGroupCenter(group)
        };
    }

    calculateAverageStrike(group) {
        const strikes = group.map(wp => parseFloat(wp.geologicalData.strike));
        return this.calculateCircularMean(strikes);
    }

    calculateAverageDip(group) {
        const dips = group.map(wp => parseFloat(wp.geologicalData.dipAngle));
        return dips.reduce((sum, dip) => sum + dip, 0) / dips.length;
    }

    calculateCircularMean(angles) {
        const radians = angles.map(angle => this.toRadians(angle));
        const x = radians.reduce((sum, rad) => sum + Math.cos(rad), 0) / radians.length;
        const y = radians.reduce((sum, rad) => sum + Math.sin(rad), 0) / radians.length;
        return this.toDegrees(Math.atan2(y, x));
    }

    determineFoldType(group) {
        const dipDirections = group.map(wp => parseFloat(wp.geologicalData.dipDirection));
        const avgStrike = this.calculateAverageStrike(group);
        
        // Check if dips are consistent (monocline) or alternating (anticline/syncline)
        const strikePerp = (avgStrike + 90) % 360;
        const dipVariance = this.calculateDipVariance(dipDirections, strikePerp);
        
        if (dipVariance < 30) {
            return 'monocline';
        } else if (dipVariance > 60) {
            // Determine if anticline or syncline based on dip patterns
            return this.classifyAnticlineSyncline(group);
        } else {
            return 'complex';
        }
    }

    calculateDipVariance(dipDirections, referenceDirection) {
        const deviations = dipDirections.map(dip => 
            Math.abs(this.normalizeAngle(dip - referenceDirection))
        );
        return deviations.reduce((sum, dev) => sum + dev, 0) / deviations.length;
    }

    classifyAnticlineSyncline(group) {
        // Simplified classification based on dip direction patterns
        const dipDirections = group.map(wp => parseFloat(wp.geologicalData.dipDirection));
        const avgStrike = this.calculateAverageStrike(group);
        
        // Count dips on each side of the strike
        let leftSide = 0, rightSide = 0;
        dipDirections.forEach(dip => {
            const diff = this.normalizeAngle(dip - avgStrike);
            if (diff > 0 && diff < 180) leftSide++;
            else rightSide++;
        });
        
        return leftSide > rightSide ? 'anticline' : 'syncline';
    }

    calculateFoldAxis(strike, dip) {
        // Fold axis is perpendicular to strike
        return (strike + 90) % 360;
    }

    calculatePlunge(group) {
        // Simplified plunge calculation based on dip variations
        const dips = group.map(wp => parseFloat(wp.geologicalData.dipAngle));
        const avgDip = dips.reduce((sum, dip) => sum + dip, 0) / dips.length;
        return Math.min(avgDip * 0.3, 45); // Rough estimate
    }

    calculateTrend(group) {
        return this.calculateAverageStrike(group);
    }

    calculateConfidence(group) {
        // Confidence based on data consistency
        const strikes = group.map(wp => parseFloat(wp.geologicalData.strike));
        const strikeVariance = this.calculateVariance(strikes);
        const confidence = Math.max(0, 100 - strikeVariance * 2);
        return Math.round(confidence);
    }

    calculateVariance(values) {
        const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
        const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
        return squaredDiffs.reduce((sum, diff) => sum + diff, 0) / values.length;
    }

    calculateGroupCenter(group) {
        const avgLat = group.reduce((sum, wp) => sum + wp.lat, 0) / group.length;
        const avgLng = group.reduce((sum, wp) => sum + wp.lng, 0) / group.length;
        return { lat: avgLat, lng: avgLng };
    }

    normalizeAngle(angle) {
        while (angle < 0) angle += 360;
        while (angle >= 360) angle -= 360;
        return angle;
    }

    displayFoldAnalysis() {
        const resultsDiv = document.getElementById('fold-analysis-results');
        const summaryDiv = document.getElementById('fold-summary');
        const detailsDiv = document.getElementById('fold-details');

        // Show results panel
        resultsDiv.style.display = 'block';

        // Display summary
        summaryDiv.innerHTML = `
            <h5>Analysis Summary</h5>
            <p><strong>Total Folds:</strong> ${this.foldAnalysis.folds.length}</p>
            <p><strong>Anticlines:</strong> ${this.foldAnalysis.summary.anticlines}</p>
            <p><strong>Synclines:</strong> ${this.foldAnalysis.summary.synclines}</p>
            <p><strong>Monoclines:</strong> ${this.foldAnalysis.summary.monoclines}</p>
            <p><strong>Average Plunge:</strong> ${this.foldAnalysis.summary.averagePlunge.toFixed(1)}°</p>
            <p><strong>Average Trend:</strong> ${this.foldAnalysis.summary.averageTrend.toFixed(1)}°</p>
        `;

        // Display fold details
        detailsDiv.innerHTML = '';
        this.foldAnalysis.folds.forEach(fold => {
            const foldDiv = document.createElement('div');
            foldDiv.className = 'fold-item';
            foldDiv.innerHTML = `
                <h6>Fold ${fold.id} - ${fold.type.charAt(0).toUpperCase() + fold.type.slice(1)}</h6>
                <p><strong>Strike:</strong> ${fold.averageStrike.toFixed(1)}°</p>
                <p><strong>Dip:</strong> ${fold.averageDip.toFixed(1)}°</p>
                <p><strong>Plunge:</strong> ${fold.plunge.toFixed(1)}°</p>
                <p><strong>Trend:</strong> ${fold.trend.toFixed(1)}°</p>
                <p><strong>Confidence:</strong> ${fold.confidence}%</p>
                <p><strong>Waypoints:</strong> ${fold.waypoints.length}</p>
            `;
            detailsDiv.appendChild(foldDiv);
        });
    }

    visualizeFolds() {
        this.foldLayer.clearLayers();

        this.foldAnalysis.folds.forEach(fold => {
            // Add fold axis line
            this.addFoldAxis(fold);
            
            // Add fold symbol
            this.addFoldSymbol(fold);
        });
    }

    addFoldAxis(fold) {
        const center = fold.center;
        const axisLength = 0.01; // ~1km in degrees
        
        // Calculate end points of fold axis
        const bearing = fold.foldAxis;
        const endLat1 = center.lat + (axisLength * Math.cos(this.toRadians(bearing)));
        const endLng1 = center.lng + (axisLength * Math.sin(this.toRadians(bearing)));
        const endLat2 = center.lat - (axisLength * Math.cos(this.toRadians(bearing)));
        const endLng2 = center.lng - (axisLength * Math.sin(this.toRadians(bearing)));

        const line = L.polyline([
            [endLat1, endLng1],
            [endLat2, endLng2]
        ], {
            color: '#dc3545',
            weight: 3,
            opacity: 0.8,
            dashArray: '5, 5'
        }).addTo(this.foldLayer);

        line.bindPopup(`
            <div class="fold-popup">
                <h6>Fold ${fold.id} - ${fold.type.charAt(0).toUpperCase() + fold.type.slice(1)}</h6>
                <p>Axis: ${fold.foldAxis.toFixed(1)}°</p>
                <p>Plunge: ${fold.plunge.toFixed(1)}°</p>
                <p>Confidence: ${fold.confidence}%</p>
            </div>
        `);
    }

    addFoldSymbol(fold) {
        const center = fold.center;
        let symbol = '';
        
        switch (fold.type) {
            case 'anticline':
                symbol = '⌒'; // Anticline symbol
                break;
            case 'syncline':
                symbol = '⌓'; // Syncline symbol
                break;
            case 'monocline':
                symbol = '→'; // Monocline symbol
                break;
            default:
                symbol = '?';
        }

        const marker = L.marker([center.lat, center.lng], {
            icon: L.divIcon({
                className: 'fold-symbol-marker',
                html: `<div class="fold-symbol ${fold.type}" style="font-size: 24px; text-align: center;">${symbol}</div>`,
                iconSize: [30, 30],
                iconAnchor: [15, 15]
            })
        }).addTo(this.foldLayer);

        marker.bindPopup(`
            <div class="fold-popup">
                <h6>Fold ${fold.id} - ${fold.type.charAt(0).toUpperCase() + fold.type.slice(1)}</h6>
                <p>Strike: ${fold.averageStrike.toFixed(1)}°</p>
                <p>Dip: ${fold.averageDip.toFixed(1)}°</p>
                <p>Plunge: ${fold.plunge.toFixed(1)}°</p>
                <p>Confidence: ${fold.confidence}%</p>
            </div>
        `);
    }

    clearFoldAnalysis() {
        this.foldAnalysis = null;
        this.foldLayer.clearLayers();
        document.getElementById('fold-analysis-results').style.display = 'none';
        this.showToast('Fold analysis cleared', 'success');
    }

    exportFoldData() {
        if (!this.foldAnalysis) {
            this.showToast('No fold analysis data to export', 'error');
            return;
        }

        const exportData = {
            foldAnalysis: this.foldAnalysis,
            waypoints: this.waypoints,
            exportDate: new Date().toISOString(),
            metadata: {
                appVersion: "1.0.0",
                analysisType: "fold_interpretation"
            }
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], {
            type: 'application/json'
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `fold-analysis-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showToast('Fold analysis data exported', 'success');
    }

    // Language Support Methods
    changeLanguage(language) {
        this.currentLanguage = language;
        this.updateLanguageElements();
        this.saveSettings();
    }

    updateLanguageElements() {
        // Update all elements with data attributes
        document.querySelectorAll('[data-en], [data-pl]').forEach(element => {
            const text = element.getAttribute(`data-${this.currentLanguage}`);
            if (text) {
                element.textContent = text;
            }
        });

        // Update title attributes
        document.querySelectorAll('[data-en-title], [data-pl-title]').forEach(element => {
            const title = element.getAttribute(`data-${this.currentLanguage}-title`);
            if (title) {
                element.title = title;
            }
        });

        // Update placeholders
        document.querySelectorAll('[data-en-placeholder], [data-pl-placeholder]').forEach(element => {
            const placeholder = element.getAttribute(`data-${this.currentLanguage}-placeholder`);
            if (placeholder) {
                element.placeholder = placeholder;
            }
        });
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.app = new GeologicalApp();
});

// Service Worker registration for PWA functionality
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}
