# Geological Terrain Measurement App

A mobile-friendly web application for geological terrain measurements using OpenStreetMap.

## Features

### 🗺️ Interactive Map
- OpenStreetMap integration with Leaflet.js
- Touch-optimized for mobile devices
- GPS location support
- Zoom and pan controls

### 📏 Measurement Tools
- **Measure**: Add measurement points and calculate distances
- **Waypoint**: Mark important locations with comprehensive geological data
- **Bearing**: Calculate bearing between points
- **Area**: Measure polygon areas

### 🗿 Geological Features
- **Lithology Database**: Searchable database with 100+ rock types, minerals, and structural features
- **Dip/Strike Measurements**: Record structural measurements with method tracking
- **Geological Symbols**: Color-coded markers based on rock type (igneous=red, sedimentary=yellow, metamorphic=purple)
- **Sample Tracking**: Mark if samples were collected at each waypoint
- **Detailed Descriptions**: Add geological observations and notes

### 📱 Mobile Optimized
- Responsive design for all screen sizes
- Touch-friendly controls
- PWA (Progressive Web App) support
- Offline capabilities

### 💾 Data Management
- Export measurements to JSON
- Import previously saved data
- Local storage for settings
- Clear individual or all data

## How to Use

### Getting Started
1. Open `index.html` in a web browser
2. Allow location access when prompted for GPS functionality
3. Select a measurement tool from the bottom panel

### Measurement Tools

#### 📏 Measure Tool
- Tap on the map to add measurement points
- View real-time distance calculations
- Remove individual points via popup

#### 📍 Waypoint Tool
- Tap to add waypoints with comprehensive geological data form
- **Lithology Selection**: Search from 100+ rock types, minerals, and structural features
- **Dip/Strike Measurements**: Record structural measurements with method tracking
- **Sample Tracking**: Mark if samples were collected
- **Detailed Descriptions**: Add geological observations
- **Color-coded Markers**: Visual identification by rock type
- Edit waypoints by clicking the edit button in popups

#### 🧭 Bearing Tool
- Add a measurement point first
- Tap another location to calculate bearing
- Shows bearing angle and distance

#### 📐 Area Tool
- Add at least 3 points to create a polygon
- Automatic area calculation
- Visual polygon display on map

### Settings
- Access via the menu button (☰) in the header
- Change distance units (meters, feet, kilometers, miles)
- Toggle grid and scale display
- Import/export data

### GPS Location
- Tap the GPS button (📍) to center map on current location
- Shows accuracy information
- Useful for field work

## Technical Details

### Files Structure
```
geological-terrain-app/
├── index.html          # Main HTML file
├── styles.css          # CSS styling
├── app.js             # JavaScript application logic
├── manifest.json      # PWA manifest
├── sw.js             # Service worker for offline support
└── README.md         # This file
```

### Dependencies
- Leaflet.js 1.9.4 (loaded from CDN)
- OpenStreetMap tiles
- Modern web browser with ES6 support

### Browser Compatibility
- Chrome/Edge 60+
- Firefox 55+
- Safari 12+
- Mobile browsers with geolocation support

## Installation as PWA

1. Open the app in a supported browser
2. Look for "Add to Home Screen" or "Install App" option
3. Follow the browser prompts
4. The app will be available as a standalone application

## Offline Usage

The app includes a service worker that caches resources for offline use:
- Map tiles are cached as you use the app
- Core app files are cached on first visit
- Measurements and waypoints are stored locally
- Full functionality available offline (except for new map tiles)

## Data Export/Import

### Export Format
```json
{
  "measurementPoints": [
    {
      "lat": 40.7128,
      "lng": -74.0060,
      "timestamp": 1640995200000
    }
  ],
  "waypoints": [
    {
      "id": 1,
      "lat": 40.7128,
      "lng": -74.0060,
      "name": "Granite Outcrop",
      "timestamp": 1640995200000,
      "geologicalData": {
        "lithology": "Granite",
        "dipDirection": "045",
        "dipAngle": "30",
        "strike": "135",
        "attitudeMethod": "compass",
        "description": "Coarse-grained granite with biotite",
        "sampleCollected": true
      }
    }
  ],
  "exportDate": "2022-01-01T00:00:00.000Z",
  "settings": {
    "distanceUnit": "meters"
  },
  "metadata": {
    "appVersion": "1.0.0",
    "geologicalData": true,
    "totalWaypoints": 1,
    "totalMeasurements": 1
  }
}
```

## Lithology Database

The app includes a comprehensive database of geological materials organized by category:

### Rock Types
- **Igneous**: Granite, Basalt, Rhyolite, Gabbro, etc. (25 types)
- **Sedimentary**: Sandstone, Limestone, Shale, Coal, etc. (30 types)
- **Metamorphic**: Gneiss, Schist, Marble, Quartzite, etc. (27 types)

### Structural Features
- Faults, Joints, Folding, Cleavage, etc. (24 types)

### Common Minerals
- Quartz, Feldspar, Mica, Calcite, etc. (25 types)

### Search Functionality
- Type 2+ characters to search across all categories
- Results grouped by category for easy browsing
- Click to select from suggestions
- Visual symbols indicate rock type category

## Tips for Field Use

1. **GPS Accuracy**: Use GPS button to get current location, but be aware of accuracy limitations
2. **Battery Saving**: The app is optimized for mobile use but GPS can drain battery
3. **Data Backup**: Regularly export your measurements to avoid data loss
4. **Offline Maps**: Pre-load map areas by zooming/panning while online
5. **Touch Precision**: Use zoom to improve tap accuracy for precise measurements
6. **Geological Data**: Always record dip/strike measurements for structural analysis
7. **Sample Collection**: Mark sample collection status for field inventory
8. **Lithology Search**: Use partial names (e.g., "gran" for granite) for faster selection

## Troubleshooting

### GPS Not Working
- Ensure location permissions are granted
- Check if device GPS is enabled
- Try refreshing the page

### Map Not Loading
- Check internet connection
- Try refreshing the page
- Clear browser cache if needed

### Measurements Not Accurate
- Use GPS location for better accuracy
- Zoom in for more precise point placement
- Consider GPS accuracy limitations in field conditions

## License

This project is open source and available under the MIT License.
