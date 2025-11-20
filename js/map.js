// Map initialization and management
let map;
let disasterMarkers = [];
let weatherPopup;
let userLocation = { lat: 40.7128, lng: -74.0060 }; // Default to New York

function initializeMap() {
    // Check if map container exists
    if (!document.getElementById('map')) {
        setTimeout(initializeMap, 100);
        return;
    }
    
    // Initialize the map
    map = L.map('map').setView([userLocation.lat, userLocation.lng], 10);
    
    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    
    // Add user location marker
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                userLocation.lat = position.coords.latitude;
                userLocation.lng = position.coords.longitude;
                
                map.setView([userLocation.lat, userLocation.lng], 12);
                
                // Add user marker
                L.marker([userLocation.lat, userLocation.lng])
                    .addTo(map)
                    .bindPopup('Your Location')
                    .openPopup();
                    
                // Load disasters near user
                loadDisasterData(userLocation.lat, userLocation.lng);
                // Load initial weather for user location
                getWeatherForLocation(userLocation.lat, userLocation.lng);
            },
            error => {
                console.error('Error getting location:', error);
                loadDisasterData(userLocation.lat, userLocation.lng);
                getWeatherForLocation(userLocation.lat, userLocation.lng);
            }
        );
    } else {
        loadDisasterData(userLocation.lat, userLocation.lng);
        getWeatherForLocation(userLocation.lat, userLocation.lng);
    }
    
    // Add click event to map to get weather
    map.on('click', function(e) {
        getWeatherForLocation(e.latlng.lat, e.latlng.lng, true);
    });
    
    // Initialize disaster alert system
    initializeDisasterAlerts();
}

// Load disaster data (simulated)
function loadDisasterData(lat, lng) {
    // Clear existing markers
    disasterMarkers.forEach(marker => map.removeLayer(marker));
    disasterMarkers = [];
    
    // Simulated disaster data - in a real app, this would come from NASA EONET/USGS
    const disasters = [
        {
            type: 'wildfire',
            lat: lat + (Math.random() - 0.5) * 2,
            lng: lng + (Math.random() - 0.5) * 2,
            severity: 'high',
            description: 'Active wildfire spreading rapidly',
            distance: (Math.random() * 100 + 50).toFixed(1),
            timestamp: new Date(Date.now() - Math.random() * 86400000).toLocaleString()
        },
        {
            type: 'earthquake',
            lat: lat + (Math.random() - 0.5) * 3,
            lng: lng + (Math.random() - 0.5) * 3,
            severity: 'medium',
            description: 'Minor earthquake detected',
            magnitude: (Math.random() * 2 + 3).toFixed(1),
            timestamp: new Date(Date.now() - Math.random() * 3600000).toLocaleString()
        },
        {
            type: 'flood',
            lat: lat + (Math.random() - 0.5) * 1.5,
            lng: lng + (Math.random() - 0.5) * 1.5,
            severity: 'medium',
            description: 'Flood warning in effect',
            waterLevel: (Math.random() * 2 + 1).toFixed(1),
            timestamp: new Date(Date.now() - Math.random() * 43200000).toLocaleString()
        },
        {
            type: 'storm',
            lat: lat + (Math.random() - 0.5) * 4,
            lng: lng + (Math.random() - 0.5) * 4,
            severity: 'high',
            description: 'Severe thunderstorm warning',
            windSpeed: (Math.random() * 50 + 60).toFixed(0),
            timestamp: new Date(Date.now() - Math.random() * 7200000).toLocaleString()
        }
    ];
    
    // Add markers for each disaster
    disasters.forEach(disaster => {
        const icon = getDisasterIcon(disaster.type, disaster.severity);
        const marker = L.marker([disaster.lat, disaster.lng], {icon: icon})
            .addTo(map)
            .bindPopup(createDisasterPopupContent(disaster));
            
        // Add click event to show detailed alert
        marker.on('click', function() {
            showDetailedDisasterAlert(disaster);
        });
        
        disasterMarkers.push(marker);
    });
    
    // Update disaster alerts in the UI
    updateDisasterAlertsUI(disasters);
}

// Create popup content for disaster markers
function createDisasterPopupContent(disaster) {
    let content = `
        <div class="disaster-popup">
            <h4><i class="fas ${getDisasterIconClass(disaster.type)}"></i> ${disaster.type.toUpperCase()} ALERT</h4>
            <p><strong>${disaster.description}</strong></p>
            <p>Severity: <span class="severity-${disaster.severity}">${disaster.severity.toUpperCase()}</span></p>
            <p>Distance: ${disaster.distance} km</p>
            <p>Reported: ${disaster.timestamp}</p>
            <button class="alert-details-btn" onclick="showDetailedDisasterAlert(${JSON.stringify(disaster).replace(/"/g, '&quot;')})">
                View Details
            </button>
        </div>
    `;
    
    return content;
}

// Get disaster icon class
function getDisasterIconClass(type) {
    const icons = {
        wildfire: 'fa-fire',
        earthquake: 'fa-mountain',
        flood: 'fa-water',
        storm: 'fa-bolt',
        tornado: 'fa-wind',
        hurricane: 'fa-hurricane'
    };
    return icons[type] || 'fa-exclamation-triangle';
}

// Get appropriate icon for disaster type
function getDisasterIcon(type, severity) {
    const size = [32, 32];
    let color = 'orange';
    
    if (severity === 'high') color = 'red';
    if (severity === 'low') color = 'green';
    if (severity === 'medium') color = 'orange';
    
    const iconClass = getDisasterIconClass(type);
    
    // Create a custom div icon
    return L.divIcon({
        className: 'disaster-marker',
        html: `
            <div style="
                background-color: ${color}; 
                width: 32px; 
                height: 32px; 
                border-radius: 50%; 
                display: flex; 
                align-items: center; 
                justify-content: center; 
                color: white;
                border: 3px solid white;
                box-shadow: 0 2px 5px rgba(0,0,0,0.3);
                animation: pulse 2s infinite;
            ">
                <i class="fas ${iconClass}"></i>
            </div>
        `,
        iconSize: size,
        iconAnchor: [16, 16]
    });
}

// Get weather for a specific location
async function getWeatherForLocation(lat, lng, showPopup = false) {
    try {
        // Show loading indicator
        if (showPopup && weatherPopup) {
            map.closePopup(weatherPopup);
        }
        
        if (showPopup) {
            weatherPopup = L.popup()
                .setLatLng([lat, lng])
                .setContent(`
                    <div class="weather-loading">
                        <i class="fas fa-spinner fa-spin"></i>
                        <p>Loading weather data...</p>
                    </div>
                `)
                .openOn(map);
        }
        
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Generate realistic weather data for the location
        const weatherData = generateWeatherData(lat, lng);
        
        if (showPopup) {
            weatherPopup.setContent(createWeatherPopupContent(weatherData, lat, lng));
        }
        
        return weatherData;
    } catch (error) {
        console.error('Error fetching weather data:', error);
        if (showPopup) {
            weatherPopup.setContent(`
                <div class="weather-error">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Failed to load weather data</p>
                </div>
            `);
        }
    }
}

// Generate realistic weather data based on location
function generateWeatherData(lat, lng) {
    // Simple simulation of weather variation by location
    const tempVariation = (lat - 40) * 0.8 + (lng + 74) * 0.2;
    const baseTemp = 20 + tempVariation;
    
    const conditions = ['Sunny', 'Partly Cloudy', 'Cloudy', 'Light Rain', 'Showers', 'Thunderstorms'];
    const conditionIndex = Math.min(
        Math.floor(Math.abs(lat - 40) / 5 + Math.abs(lng + 74) / 10), 
        conditions.length - 1
    );
    
    return {
        temperature: (baseTemp + (Math.random() * 10 - 5)).toFixed(1),
        humidity: Math.floor(Math.random() * 30) + 50,
        windSpeed: Math.floor(Math.random() * 15) + 5,
        windDirection: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.floor(Math.random() * 8)],
        uvIndex: Math.floor(Math.random() * 5) + 3,
        rainChance: Math.floor(Math.random() * 40),
        pressure: Math.floor(Math.random() * 30) + 1000,
        condition: conditions[conditionIndex],
        feelsLike: (baseTemp + (Math.random() * 5 - 2)).toFixed(1),
        visibility: (Math.random() * 10 + 5).toFixed(1)
    };
}

// Create weather popup content
function createWeatherPopupContent(weatherData, lat, lng) {
    return `
        <div class="weather-popup">
            <div class="weather-header">
                <h4><i class="fas fa-map-marker-alt"></i> Location Weather</h4>
                <p class="coordinates">${lat.toFixed(4)}, ${lng.toFixed(4)}</p>
            </div>
            <div class="weather-main">
                <div class="temperature">${weatherData.temperature}°C</div>
                <div class="condition">${weatherData.condition}</div>
            </div>
            <div class="weather-details">
                <div class="detail-item">
                    <i class="fas fa-temperature-low"></i>
                    <span>Feels like: ${weatherData.feelsLike}°C</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-tint"></i>
                    <span>Humidity: ${weatherData.humidity}%</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-wind"></i>
                    <span>Wind: ${weatherData.windSpeed} km/h ${weatherData.windDirection}</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-sun"></i>
                    <span>UV Index: ${weatherData.uvIndex}</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-cloud-rain"></i>
                    <span>Rain Chance: ${weatherData.rainChance}%</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-eye"></i>
                    <span>Visibility: ${weatherData.visibility} km</span>
                </div>
            </div>
            <div class="weather-actions">
                <button class="weather-action-btn" onclick="addToFavorites(${lat}, ${lng})">
                    <i class="fas fa-star"></i> Save Location
                </button>
                <button class="weather-action-btn" onclick="getDetailedForecast(${lat}, ${lng})">
                    <i class="fas fa-chart-line"></i> Detailed Forecast
                </button>
            </div>
        </div>
    `;
}

// Initialize disaster alert system
function initializeDisasterAlerts() {
    // Check for new disasters every 5 minutes
    setInterval(() => {
        if (userLocation.lat && userLocation.lng) {
            loadDisasterData(userLocation.lat, userLocation.lng);
        }
    }, 300000);
    
    // Show alert for high severity disasters
    setTimeout(() => {
        showHighSeverityAlert();
    }, 5000);
}

// Show high severity disaster alert
function showHighSeverityAlert() {
    const highSeverityDisasters = disasterMarkers.filter(marker => {
        const disaster = marker.disasterData;
        return disaster && disaster.severity === 'high';
    });
    
    if (highSeverityDisasters.length > 0) {
        // Create alert notification
        createAlertNotification(highSeverityDisasters[0].disasterData);
    }
}

// Create alert notification
function createAlertNotification(disaster) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'disaster-notification';
    alertDiv.innerHTML = `
        <div class="alert-content">
            <div class="alert-header">
                <i class="fas ${getDisasterIconClass(disaster.type)}"></i>
                <h4>${disaster.type.toUpperCase()} ALERT</h4>
                <button class="close-alert" onclick="this.parentElement.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="alert-body">
                <p>${disaster.description}</p>
                <p><strong>Distance:</strong> ${disaster.distance} km from your location</p>
                <div class="alert-actions">
                    <button class="alert-btn view-details" onclick="showDetailedDisasterAlert(${JSON.stringify(disaster).replace(/"/g, '&quot;')}); this.parentElement.parentElement.parentElement.remove()">
                        View Details
                    </button>
                    <button class="alert-btn dismiss" onclick="this.parentElement.parentElement.parentElement.remove()">
                        Dismiss
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(alertDiv);
    
    // Auto-remove after 30 seconds
    setTimeout(() => {
        if (alertDiv.parentElement) {
            alertDiv.remove();
        }
    }, 30000);
}

// Show detailed disaster alert
function showDetailedDisasterAlert(disaster) {
    // Create modal for detailed disaster information
    const modal = document.createElement('div');
    modal.className = 'disaster-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas ${getDisasterIconClass(disaster.type)}"></i> ${disaster.type.toUpperCase()} ALERT - DETAILS</h3>
                <button class="close-modal" onclick="this.parentElement.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="disaster-info">
                    <div class="info-item">
                        <label>Severity:</label>
                        <span class="severity-${disaster.severity}">${disaster.severity.toUpperCase()}</span>
                    </div>
                    <div class="info-item">
                        <label>Description:</label>
                        <span>${disaster.description}</span>
                    </div>
                    <div class="info-item">
                        <label>Distance:</label>
                        <span>${disaster.distance} km from your location</span>
                    </div>
                    <div class="info-item">
                        <label>Reported:</label>
                        <span>${disaster.timestamp}</span>
                    </div>
                    ${disaster.magnitude ? `
                    <div class="info-item">
                        <label>Magnitude:</label>
                        <span>${disaster.magnitude}</span>
                    </div>
                    ` : ''}
                    ${disaster.waterLevel ? `
                    <div class="info-item">
                        <label>Water Level:</label>
                        <span>${disaster.waterLevel} meters</span>
                    </div>
                    ` : ''}
                    ${disaster.windSpeed ? `
                    <div class="info-item">
                        <label>Wind Speed:</label>
                        <span>${disaster.windSpeed} km/h</span>
                    </div>
                    ` : ''}
                </div>
                <div class="safety-instructions">
                    <h4>Safety Instructions:</h4>
                    <p>${getSafetyInstructions(disaster.type)}</p>
                </div>
            </div>
            <div class="modal-footer">
                <button class="modal-btn primary" onclick="zoomToDisaster(${disaster.lat}, ${disaster.lng}); this.parentElement.parentElement.parentElement.remove()">
                    <i class="fas fa-search-location"></i> View on Map
                </button>
                <button class="modal-btn" onclick="this.parentElement.parentElement.parentElement.remove()">
                    Close
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Get safety instructions for disaster type
function getSafetyInstructions(disasterType) {
    const instructions = {
        wildfire: 'Evacuate if instructed. Close all windows and vents. Wear an N95 mask to reduce smoke inhalation. Move to a clear area if trapped.',
        earthquake: 'Drop, cover, and hold on. Stay away from windows and heavy furniture. If outdoors, move to an open area away from buildings.',
        flood: 'Move to higher ground. Do not walk or drive through flood waters. Evacuate if instructed. Stay away from electrical equipment.',
        storm: 'Stay indoors away from windows. Avoid using electrical appliances. If outdoors, seek shelter in a sturdy building.',
        tornado: 'Go to a basement or interior room on the lowest floor. Stay away from windows. Cover your head and neck.',
        hurricane: 'Evacuate if instructed. Stay away from windows. Fill bathtubs with water for sanitation. Have emergency supplies ready.'
    };
    
    return instructions[disasterType] || 'Follow instructions from local authorities. Stay informed through official channels.';
}

// Zoom to disaster location
function zoomToDisaster(lat, lng) {
    map.setView([lat, lng], 13);
    
    // Find and open the disaster marker popup
    disasterMarkers.forEach(marker => {
        const markerLatLng = marker.getLatLng();
        if (markerLatLng.lat === lat && markerLatLng.lng === lng) {
            marker.openPopup();
        }
    });
}

// Update disaster alerts in the UI
function updateDisasterAlertsUI(disasters) {
    const alertsContainer = document.querySelector('.disaster-alerts');
    if (!alertsContainer) return;
    
    // Clear existing alerts
    const existingAlerts = alertsContainer.querySelectorAll('.alert-item');
    existingAlerts.forEach(alert => alert.remove());
    
    // Add header if there are alerts
    if (disasters.length > 0) {
        const header = document.createElement('h3');
        header.style.marginBottom = '20px';
        header.textContent = 'Active Disaster Alerts';
        alertsContainer.prepend(header);
    }
    
    // Add alerts
    disasters.forEach(disaster => {
        const alertItem = document.createElement('div');
        alertItem.className = `alert-item ${disaster.severity === 'high' ? 'danger' : ''}`;
        alertItem.innerHTML = `
            <i class="fas ${getDisasterIconClass(disaster.type)}"></i>
            <div>
                <strong>${disaster.type.toUpperCase()} Alert</strong>
                <p>${disaster.description} - ${disaster.distance} km away</p>
                <button class="view-alert-details" onclick="showDetailedDisasterAlert(${JSON.stringify(disaster).replace(/"/g, '&quot;')})">
                    View Details
                </button>
            </div>
        `;
        
        alertsContainer.appendChild(alertItem);
    });
}

// Add to favorites (placeholder function)
function addToFavorites(lat, lng) {
    alert(`Location ${lat.toFixed(4)}, ${lng.toFixed(4)} added to favorites!`);
}

// Get detailed forecast (placeholder function)
function getDetailedForecast(lat, lng) {
    alert(`Detailed forecast for ${lat.toFixed(4)}, ${lng.toFixed(4)} would be shown here.`);
}

// Calculate distance between two coordinates
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// Export for use in other modules
window.MapManager = {
    initializeMap,
    loadDisasterData,
    getWeatherForLocation,
    showDetailedDisasterAlert
};