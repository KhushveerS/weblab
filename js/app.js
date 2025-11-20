// Main application controller
document.addEventListener('DOMContentLoaded', function() {
    // Load components
    loadComponents();
    
    // Initialize modules
    initializeMap();
    initializeAIAssistant();
    initializeWeatherData();
    
    // Set up event listeners
    setupEventListeners();
});

// Load HTML components
function loadComponents() {
    const components = ['header', 'hero', 'features', 'dashboard', 'footer'];
    
    components.forEach(component => {
        fetch(`components/${component}.html`)
            .then(response => response.text())
            .then(data => {
                document.getElementById(component).innerHTML = data;
                
                // Re-initialize components that might have been loaded
                if (component === 'dashboard') {
                    initializeMap();
                    initializeAIAssistant();
                }
            })
            .catch(error => {
                console.error(`Error loading ${component}:`, error);
            });
    });
}

// Set up global event listeners
function setupEventListeners() {
    // Smooth scrolling for anchor links
    document.addEventListener('click', function(e) {
        if (e.target.matches('a[href^="#"]')) {
            e.preventDefault();
            const targetId = e.target.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        }
    });
    
    // Update weather data periodically
    setInterval(() => {
        if (window.MapManager && userLocation.lat && userLocation.lng) {
            window.MapManager.loadDisasterData(userLocation.lat, userLocation.lng);
        }
    }, 300000); // Refresh every 5 minutes
} // Every 5 minutes


// Initialize weather data display
function initializeWeatherData() {
    updateWeatherData();
}

// Update weather information
function updateWeatherData() {
    // In a real app, this would fetch from an API
    // For demo, we'll use random but realistic values
    const weatherData = {
        temperature: Math.floor(Math.random() * 15) + 18, // 18-32°C
        humidity: Math.floor(Math.random() * 30) + 50, // 50-80%
        windSpeed: Math.floor(Math.random() * 15) + 5, // 5-20 km/h
        uvIndex: Math.floor(Math.random() * 5) + 3, // 3-7
        rainChance: Math.floor(Math.random() * 40), // 0-40%
        airQuality: ['Good', 'Moderate', 'Poor'][Math.floor(Math.random() * 3)]
    };
    
    document.getElementById('temp-value').textContent = `${weatherData.temperature}°C`;
    document.getElementById('humidity-value').textContent = `${weatherData.humidity}%`;
    document.getElementById('wind-value').textContent = `${weatherData.windSpeed} km/h`;
    document.getElementById('uv-value').textContent = weatherData.uvIndex;
    document.getElementById('rain-value').textContent = `${weatherData.rainChance}%`;
    document.getElementById('air-value').textContent = weatherData.airQuality;
}

// Export for use in other modules
window.WeatherApp = {
    updateWeatherData,
    loadComponents
};