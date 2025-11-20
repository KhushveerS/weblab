// AI Assistant functionality
let chatHistory = [];

function initializeAIAssistant() {
    // Check if chat elements exist
    if (!document.getElementById('chat-container')) {
        setTimeout(initializeAIAssistant, 100);
        return;
    }
    
    // Set up event listeners for the AI assistant
    const sendButton = document.getElementById('send-btn');
    const userInput = document.getElementById('user-input');
    
    if (sendButton && userInput) {
        sendButton.addEventListener('click', sendMessage);
        userInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
        
        // Set up quick prompt buttons
        document.querySelectorAll('.prompt-btn').forEach(button => {
            button.addEventListener('click', function() {
                const prompt = this.getAttribute('data-prompt');
                userInput.value = prompt;
                sendMessage();
            });
        });
    }
}

// Send user message and get AI response
function sendMessage() {
    const userInput = document.getElementById('user-input');
    const message = userInput.value.trim();
    
    if (!message) return;
    
    // Add user message to chat
    addMessageToChat(message, 'user');
    userInput.value = '';
    
    // Generate AI response
    setTimeout(() => {
        const aiResponse = generateAIResponse(message);
        addMessageToChat(aiResponse, 'ai');
    }, 1000);
}

// Add message to chat container
function addMessageToChat(message, sender) {
    const chatContainer = document.getElementById('chat-container');
    const messageElement = document.createElement('div');
    messageElement.classList.add('chat-message');
    messageElement.classList.add(sender === 'user' ? 'user-message' : 'ai-message');
    messageElement.innerHTML = `<p>${message}</p>`;
    
    chatContainer.appendChild(messageElement);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    
    // Add to history
    chatHistory.push({sender, message});
}

// Generate AI response based on user message
function generateAIResponse(userMessage) {
    const lowerMessage = userMessage.toLowerCase();
    
    // Weather-related queries
    if (lowerMessage.includes('picnic') || lowerMessage.includes('outdoor') || lowerMessage.includes('plan')) {
        return `Based on current conditions, today is a <strong>good day for a picnic</strong>. 
                <br><br>• UV index is moderate (4) - bring sunscreen
                <br>• Light winds (12 km/h) - perfect for outdoor activities
                <br>• Low rain chance (20%) - minimal disruption risk
                <br>• Best time: 11 AM - 3 PM for optimal conditions`;
    }
    
    if (lowerMessage.includes('cycle') || lowerMessage.includes('bike') || lowerMessage.includes('biking')) {
        return `For cycling tonight:
                <br><br>• <strong>Conditions are favorable</strong> for evening cycling
                <br>• Temperature will be pleasant at 18-20°C
                <br>• Wind speeds decrease to 8 km/h after 7 PM
                <br>• Rain chance drops to 15% after sunset
                <br>• Recommended: Use helmet lights as visibility decreases`;
    }
    
    if (lowerMessage.includes('ac') || lowerMessage.includes('air conditioning') || lowerMessage.includes('temperature')) {
        return `For optimal AC efficiency today:
                <br><br>• <strong>Set to 25°C</strong> until sunset for energy savings
                <br>• Switch to fan mode after 7 PM when humidity drops
                <br>• Current humidity: 65% - AC helps with comfort
                <br>• Expected savings: ~9% compared to lower settings
                <br>• Close blinds on sun-facing windows to reduce heat gain`;
    }
    
    if (lowerMessage.includes('rain') || lowerMessage.includes('umbrella') || lowerMessage.includes('precipitation')) {
        return `Rain forecast:
                <br><br>• <strong>20% chance</strong> of precipitation today
                <br>• Highest probability: 2-4 PM (scattered showers)
                <br>• Expected accumulation: < 1mm if rain occurs
                <br>• Umbrella: Optional, but recommended if out for extended periods
                <br>• Next significant rain: 48 hours from now (40% chance)`;
    }
    
    if (lowerMessage.includes('disaster') || lowerMessage.includes('alert') || lowerMessage.includes('safe')) {
        return `Current disaster alerts in your area:
                <br><br>• <span style="color: #e74c3c;">Wildfire</span> - 120km NE (monitoring air quality)
                <br>• No immediate threats to your location
                <br>• Air quality: Good - no significant impact
                <br>• Recommendation: Stay informed, have evacuation plan ready
                <br>• Check map for real-time disaster locations`;
    }
    
    if (lowerMessage.includes('uv') || lowerMessage.includes('sun') || lowerMessage.includes('protection')) {
        return `UV and sun protection:
                <br><br>• Current UV index: 4 (Moderate)
                <br>• Peak UV: 1 PM (UV index 7 - High)
                <br>• Protection needed: 20+ minutes of direct exposure
                <br>• Recommended: SPF 30+ sunscreen, hat, sunglasses
                <br>• Sun-safe hours: Before 10 AM and after 4 PM`;
    }
    
    // Default response for unrecognized queries
    return `I understand you're asking about "${userMessage}". I can help with:
            <br><br>• Weather forecasts and planning
            <br>• Disaster alerts and safety information
            <br>• Outdoor activity recommendations
            <br>• Energy efficiency tips
            <br>• UV and air quality guidance
            <br><br>Try asking about specific activities or conditions!`;
}

// Export for use in other modules
window.AIAssistant = {
    initializeAIAssistant,
    sendMessage
};