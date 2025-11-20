// Weather data management and API interactions
class WeatherData {
    constructor() {
        this.currentWeather = null;
        this.forecast = null;
        this.disasterAlerts = [];
        this.airQuality = null;
    }
    
    // Fetch weather data from API (simulated for demo)
    async fetchWeatherData(lat, lng) {
        // In a real application, this would make actual API calls
        // For demo purposes, we're simulating API responses
        
        try {
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 800));
            
            // Generate realistic weather data
            this.currentWeather = {
                temperature: Math.floor(Math.random() * 15) + 18,
                humidity: Math.floor(Math.random() * 30) + 50,
                windSpeed: Math.floor(Math.random() * 15) + 5,
                windDirection: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.floor(Math.random() * 8)],
                uvIndex: Math.floor(Math.random() * 5) + 3,
                rainChance: Math.floor(Math.random() * 40),
                pressure: Math.floor(Math.random() * 30) + 1000,
                visibility: Math.floor(Math.random() * 10) + 5,
                condition: ['Sunny', 'Partly Cloudy', 'Cloudy', 'Overcast'][Math.floor(Math.random() * 4)]
            };
            
            // Generate forecast data
            this.forecast = this.generateForecast();
            
            // Generate disaster alerts
            this.disasterAlerts = this.generateDisasterAlerts();
            
            // Generate air quality data
            this.airQuality = {
                index: Math.floor(Math.random() * 100) + 20,
                level: ['Good', 'Moderate', 'Unhealthy for Sensitive Groups', 'Unhealthy'][Math.floor(Math.random() * 4)],
                pollutants: {
                    pm25: (Math.random() * 30).toFixed(1),
                    pm10: (Math.random() * 50).toFixed(1),
                    o3: (Math.random() * 100).toFixed(1)
                }
            };
            
            return {
                current: this.currentWeather,
                forecast: this.forecast,
                alerts: this.disasterAlerts,
                airQuality: this.airQuality
            };
            
        } catch (error) {
            console.error('Error fetching weather data:', error);
            throw error;
        }
    }
    
    // Generate 5-day forecast
    generateForecast() {
        const forecast = [];
        const conditions = ['Sunny', 'Partly Cloudy', 'Cloudy', 'Light Rain', 'Showers'];
        
        for (let i = 0; i < 5; i++) {
            const date = new Date();
            date.setDate(date.getDate() + i);
            
            forecast.push({
                date: date.toISOString().split('T')[0],
                highTemp: Math.floor(Math.random() * 10) + 20,
                lowTemp: Math.floor(Math.random() * 10) + 10,
                condition: conditions[Math.floor(Math.random() * conditions.length)],
                rainChance: Math.floor(Math.random() * 60),
                windSpeed: Math.floor(Math.random() * 20) + 5
            });
        }
        
        return forecast;
    }
    
    // Generate disaster alerts
    generateDisasterAlerts() {
        const alertTypes = [
            { type: 'wildfire', severity: 'high', description: 'Active wildfire detected within 150km' },
            { type: 'uv', severity: 'medium', description: 'High UV index expected today' },
            { type: 'air_quality', severity: 'low', description: 'Moderate air quality alert' },
            { type: 'wind', severity: 'low', description: 'Wind advisory in effect' }
        ];
        
        // Return 1-2 random alerts
        const numAlerts = Math.floor(Math.random() * 2) + 1;
        const alerts = [];
        
        for (let i = 0; i < numAlerts; i++) {
            alerts.push(alertTypes[Math.floor(Math.random() * alertTypes.length)]);
        }
        
        return alerts;
    }
    
    // Get weather summary for AI assistant
    getWeatherSummary() {
        if (!this.currentWeather) return 'Weather data not available.';
        
        return `
            Current conditions: ${this.currentWeather.condition}, ${this.currentWeather.temperature}°C
            • Humidity: ${this.currentWeather.humidity}%
            • Wind: ${this.currentWeather.windSpeed} km/h ${this.currentWeather.windDirection}
            • UV Index: ${this.currentWeather.uvIndex}
            • Rain Chance: ${this.currentWeather.rainChance}%
            • Air Quality: ${this.airQuality.level}
        `.replace(/\s+/g, ' ').trim();
    }
    
    // Get disaster alert summary
    getAlertSummary() {
        if (this.disasterAlerts.length === 0) {
            return 'No active disaster alerts in your area.';
        }
        
        let summary = 'Active alerts:\n';
        this.disasterAlerts.forEach(alert => {
            summary += `• ${alert.description} (${alert.severity} severity)\n`;
        });
        
        return summary;
    }
}

// Create and export singleton instance
const weatherData = new WeatherData();
window.WeatherData = weatherData;