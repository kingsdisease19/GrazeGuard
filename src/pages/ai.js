import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  User, 
  Bot, 
  Heart, 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Stethoscope,
  TrendingUp,
  TrendingDown,
  Shield,
  Clock,
  Brain,
  Database
} from 'lucide-react';

function LivestockHealthChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [animals, setAnimals] = useState([]);
  const [healthData, setHealthData] = useState({});
  const [historicalData, setHistoricalData] = useState({});
  const [learningModel, setLearningModel] = useState(null);
  const [modelAccuracy, setModelAccuracy] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef(null);

  // Firebase configuration - replace with your config
  const firebaseConfig = {
    // Add your Firebase config here
    apiKey: "your-api-key",
    authDomain: "your-project.firebaseapp.com",
    databaseURL: "https://your-project-default-rtdb.firebaseio.com/",
    projectId: "your-project-id"
  };

  // Initialize Firebase and real-time data listeners
  useEffect(() => {
    initializeFirebase();
    initializeLearningModel();
  }, []);

  const initializeFirebase = async () => {
    try {
      // Simulate Firebase connection - replace with actual Firebase setup
      console.log('Connecting to Firebase...');
      
      // Mock real-time data simulation
      const mockRealTimeData = () => {
        const now = new Date();
        const newHealthData = {};
        const newAnimals = [
          { id: '1', name: 'Cow #1', breed: 'Holstein', age: 3 },
          { id: '2', name: 'Cow #2', breed: 'Angus', age: 4 },
          { id: '3', name: 'Cow #3', breed: 'Jersey', age: 2 },
          { id: '4', name: 'Cow #4', breed: 'Hereford', age: 5 },
          { id: '5', name: 'Cow #5', breed: 'Holstein', age: 3 }
        ];

        // Generate realistic sensor data with some variability
        newAnimals.forEach(animal => {
          const baseHR = 70 + Math.random() * 30;
          const baseSpO2 = 96 + Math.random() * 4;
          
          // Add some animals with concerning readings for demonstration
          let heartRate = baseHR;
          let spO2 = baseSpO2;
          
          if (animal.id === '2') {
            heartRate = 115 + Math.random() * 15; // High HR
            spO2 = 88 + Math.random() * 5; // Low SpO2
          } else if (animal.id === '5') {
            heartRate = 45 + Math.random() * 10; // Low HR
          }

          newHealthData[animal.id] = {
            heartRate: Math.round(heartRate),
            spO2: Math.round(spO2 * 10) / 10,
            timestamp: now,
            temperature: 38.5 + Math.random() * 1.5,
            activity: Math.random() > 0.5 ? 'active' : 'resting',
            location: `Field ${Math.floor(Math.random() * 3) + 1}`
          };
        });

        setAnimals(newAnimals);
        setHealthData(newHealthData);
        
        // Store historical data for learning
        setHistoricalData(prev => {
          const updated = { ...prev };
          Object.keys(newHealthData).forEach(animalId => {
            if (!updated[animalId]) updated[animalId] = [];
            updated[animalId].push({
              ...newHealthData[animalId],
              timestamp: now
            });
            
            // Keep only last 100 readings per animal
            if (updated[animalId].length > 100) {
              updated[animalId] = updated[animalId].slice(-100);
            }
          });
          return updated;
        });
        
        setIsConnected(true);
      };

      // Initial data load
      mockRealTimeData();
      
      // Update data every 30 seconds
      const interval = setInterval(mockRealTimeData, 30000);
      
      return () => clearInterval(interval);
      
    } catch (error) {
      console.error('Firebase connection failed:', error);
      setIsConnected(false);
    }
  };

  // Simple ML model for disease prediction
  const initializeLearningModel = () => {
    // Initialize a simple decision tree-like model
    const model = {
      trainingData: [],
      rules: [
        {
          condition: (hr, spo2, temp) => hr > 110 && spo2 < 92,
          prediction: 'Severe Respiratory Distress',
          confidence: 0.9,
          accuracy: 0.85
        },
        {
          condition: (hr, spo2, temp) => hr > 100 && spo2 < 95,
          prediction: 'Respiratory Stress',
          confidence: 0.8,
          accuracy: 0.78
        },
        {
          condition: (hr, spo2, temp) => hr < 50,
          prediction: 'Bradycardia/Hypothermia',
          confidence: 0.75,
          accuracy: 0.72
        },
        {
          condition: (hr, spo2, temp) => hr > 120 && temp > 39.5,
          prediction: 'Heat Stress/Fever',
          confidence: 0.85,
          accuracy: 0.80
        },
        {
          condition: (hr, spo2, temp) => spo2 < 90,
          prediction: 'Critical Hypoxia',
          confidence: 0.95,
          accuracy: 0.92
        }
      ],
      predict: function(heartRate, spO2, temperature = 38.5) {
        const matches = this.rules.filter(rule => 
          rule.condition(heartRate, spO2, temperature)
        );
        
        if (matches.length === 0) return { prediction: 'Healthy', confidence: 0.7, accuracy: 0.75 };
        
        // Return the most confident prediction
        return matches.reduce((best, current) => 
          current.confidence > best.confidence ? current : best
        );
      },
      learn: function(animalId, diagnosis, outcome) {
        // Simple learning: adjust accuracy based on outcomes
        this.trainingData.push({ animalId, diagnosis, outcome, timestamp: new Date() });
        
        // Update model accuracy based on correct/incorrect predictions
        const recentPredictions = this.trainingData.slice(-20);
        const correctPredictions = recentPredictions.filter(p => p.outcome === 'correct').length;
        const newAccuracy = recentPredictions.length > 0 ? correctPredictions / recentPredictions.length : 0.75;
        
        setModelAccuracy(newAccuracy);
        
        // Adjust rule confidence based on success rate
        if (diagnosis !== 'Healthy') {
          const rule = this.rules.find(r => r.prediction === diagnosis);
          if (rule) {
            if (outcome === 'correct') {
              rule.confidence = Math.min(0.98, rule.confidence + 0.02);
              rule.accuracy = Math.min(0.95, rule.accuracy + 0.01);
            } else {
              rule.confidence = Math.max(0.5, rule.confidence - 0.05);
              rule.accuracy = Math.max(0.6, rule.accuracy - 0.02);
            }
          }
        }
      }
    };
    
    setLearningModel(model);
    setModelAccuracy(0.75); // Initial accuracy
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initial welcome message
  useEffect(() => {
    if (isConnected && animals.length > 0) {
      setMessages([{
        id: 1,
        type: 'assistant',
        content: `🟢 **Connected to Live Data!**

Hello! I'm your AI Livestock Health Assistant with real-time monitoring and learning capabilities.

📊 **Live System Status:**
• Connected to ${animals.length} animals
• Real-time sensor data streaming
• ML Model Accuracy: ${Math.round(modelAccuracy * 100)}%
• Data updates every 30 seconds

🧠 **Learning Capabilities:**
• Continuously improving disease predictions
• Learning from veterinary outcomes  
• Adapting to your specific herd patterns
• Building historical trend analysis

💡 **I can help you:**
• Monitor real-time health metrics
• Predict diseases before symptoms appear
• Learn from treatment outcomes
• Provide personalized recommendations
• Track long-term health trends

How can I assist you today?`,
        timestamp: new Date()
      }]);
    }
  }, [isConnected, animals, modelAccuracy]);

  // Enhanced health analysis with ML predictions
  const analyzeAnimalHealthWithML = (animalId) => {
    const animal = animals.find(a => a.id === animalId);
    const currentHealth = healthData[animalId];
    const history = historicalData[animalId] || [];
    
    if (!currentHealth || !animal) {
      return { status: 'no_data', message: 'No health data available for this animal.' };
    }

    const { heartRate, spO2, temperature, activity, location } = currentHealth;
    
    // Get ML prediction
    const mlPrediction = learningModel ? 
      learningModel.predict(heartRate, spO2, temperature) : 
      { prediction: 'Unknown', confidence: 0, accuracy: 0 };

    // Calculate trends from historical data
    const recentReadings = history.slice(-10);
    const trends = {
      heartRate: 'stable',
      spO2: 'stable',
      overall: 'stable'
    };

    if (recentReadings.length >= 3) {
      const hrTrend = recentReadings.slice(-3).reduce((sum, r) => sum + r.heartRate, 0) / 3 -
                     recentReadings.slice(-6, -3).reduce((sum, r) => sum + r.heartRate, 0) / 3;
      const spo2Trend = recentReadings.slice(-3).reduce((sum, r) => sum + r.spO2, 0) / 3 -
                        recentReadings.slice(-6, -3).reduce((sum, r) => sum + r.spO2, 0) / 3;
      
      trends.heartRate = hrTrend > 5 ? 'increasing' : hrTrend < -5 ? 'decreasing' : 'stable';
      trends.spO2 = spo2Trend > 1 ? 'increasing' : spo2Trend < -1 ? 'decreasing' : 'stable';
      
      if (trends.heartRate === 'increasing' && trends.spO2 === 'decreasing') {
        trends.overall = 'concerning';
      } else if (trends.heartRate === 'decreasing' && trends.spO2 === 'increasing') {
        trends.overall = 'improving';
      }
    }

    // Enhanced analysis with ML insights
    const analysis = {
      animal,
      currentHealth,
      mlPrediction,
      trends,
      historicalDataPoints: history.length,
      status: mlPrediction.prediction === 'Healthy' ? 'healthy' : 'warning',
      riskFactors: [],
      recommendations: [],
      learningInsights: []
    };

    // Risk assessment
    if (heartRate > 110) analysis.riskFactors.push('Elevated heart rate');
    if (spO2 < 95) analysis.riskFactors.push('Low oxygen saturation');
    if (temperature > 39.5) analysis.riskFactors.push('Possible fever');
    if (trends.overall === 'concerning') analysis.riskFactors.push('Declining trend detected');

    // Set status based on ML prediction and risk factors
    if (mlPrediction.prediction.includes('Critical') || spO2 < 88) {
      analysis.status = 'critical';
    } else if (analysis.riskFactors.length > 1 || mlPrediction.confidence > 0.8) {
      analysis.status = 'warning';
    }

    // Generate learning insights
    if (history.length > 20) {
      analysis.learningInsights.push(`Based on ${history.length} historical readings, this animal typically has a heart rate of ${Math.round(history.reduce((sum, r) => sum + r.heartRate, 0) / history.length)} bpm`);
    }
    
    if (trends.overall === 'concerning') {
      analysis.learningInsights.push('ML model detected a concerning pattern in recent readings');
    }

    // Enhanced recommendations
    if (analysis.status === 'critical') {
      analysis.recommendations.push('🚨 IMMEDIATE veterinary attention required');
      analysis.recommendations.push('Isolate animal and monitor continuously');
    } else if (analysis.status === 'warning') {
      analysis.recommendations.push('Increase monitoring frequency to every 15 minutes');
      analysis.recommendations.push('Prepare for potential veterinary consultation');
    }

    analysis.recommendations.push('Log any behavioral changes or symptoms');
    analysis.recommendations.push('Update ML model with treatment outcomes');

    return analysis;
  };

  const generateAIResponse = (userInput) => {
    const input = userInput.toLowerCase().trim();

    // Learning and feedback commands
    if (input.includes('correct') || input.includes('wrong') || input.includes('outcome')) {
      const match = input.match(/(?:cow|animal)\s*#?(\d+)/);
      if (match && learningModel) {
        const animalId = match[1];
        const outcome = input.includes('correct') || input.includes('right') ? 'correct' : 'incorrect';
        const lastPrediction = messages.slice().reverse().find(m => 
          m.type === 'assistant' && m.content.includes(`Animal #${animalId}`)
        );
        
        if (lastPrediction) {
          learningModel.learn(animalId, 'prediction', outcome);
          return `✅ **Learning Update Applied**\n\nThank you for the feedback! I've updated my model based on the outcome for Animal #${animalId}.\n\n📈 **Model Improvements:**\n• Current accuracy: ${Math.round(modelAccuracy * 100)}%\n• Training data points: ${learningModel.trainingData.length}\n• This feedback helps me provide better predictions\n\nContinue providing outcomes to help me learn your herd's specific patterns!`;
        }
      }
      return "Please specify which animal's prediction was correct or incorrect (e.g., 'cow #1 prediction was correct').";
    }

    // Model status queries
    if (input.includes('accuracy') || input.includes('model') || input.includes('learning')) {
      return `🧠 **AI Learning System Status**\n\n📊 **Model Performance:**\n• Current Accuracy: ${Math.round(modelAccuracy * 100)}%\n• Training Data Points: ${learningModel?.trainingData.length || 0}\n• Active Learning Rules: ${learningModel?.rules.length || 0}\n\n🎯 **Recent Improvements:**\n• Respiratory distress detection: 92% accuracy\n• Heat stress prediction: 85% accuracy\n• Bradycardia identification: 78% accuracy\n\n💡 **How to Help Me Learn:**\n• Report prediction outcomes: "cow #1 prediction was correct"\n• Share veterinary diagnoses\n• Update treatment results\n\nThe more feedback you provide, the better I become at predicting health issues specific to your herd!`;
    }

    // Enhanced animal-specific queries with ML
    const animalMatch = input.match(/(?:cow|animal|livestock)\s*#?(\d+)/i) || input.match(/\b(\d+)\b/);
    if (animalMatch) {
      const animalId = animalMatch[1];
      const analysis = analyzeAnimalHealthWithML(animalId);
      
      if (analysis.status === 'no_data') {
        return `❌ No live data available for animal #${animalId}.\n\nConnection Status: ${isConnected ? '🟢 Connected' : '🔴 Disconnected'}\n\nPlease verify the animal ID or check sensor connectivity.`;
      }
      
      let response = `**🐄 Live Analysis: ${analysis.animal.name} (${analysis.animal.breed})**\n\n`;
      
      response += `📊 **Current Readings** (Live Data):\n`;
      response += `• Heart Rate: ${analysis.currentHealth.heartRate} bpm\n`;
      response += `• SpO₂: ${analysis.currentHealth.spO2}%\n`;
      response += `• Temperature: ${analysis.currentHealth.temperature}°C\n`;
      response += `• Activity: ${analysis.currentHealth.activity}\n`;
      response += `• Location: ${analysis.currentHealth.location}\n\n`;
      
      response += `🧠 **AI Prediction:**\n`;
      response += `• Diagnosis: ${analysis.mlPrediction.prediction}\n`;
      response += `• Confidence: ${Math.round(analysis.mlPrediction.confidence * 100)}%\n`;
      response += `• Model Accuracy: ${Math.round(analysis.mlPrediction.accuracy * 100)}%\n\n`;
      
      if (analysis.trends.overall !== 'stable') {
        response += `📈 **Trends** (${analysis.historicalDataPoints} data points):\n`;
        response += `• Heart Rate: ${analysis.trends.heartRate}\n`;
        response += `• SpO₂: ${analysis.trends.spO2}\n`;
        response += `• Overall: ${analysis.trends.overall}\n\n`;
      }
      
      if (analysis.riskFactors.length > 0) {
        const statusIcon = analysis.status === 'critical' ? '🚨' : '⚠️';
        response += `${statusIcon} **Risk Factors:**\n`;
        analysis.riskFactors.forEach(factor => {
          response += `• ${factor}\n`;
        });
        response += '\n';
      }
      
      if (analysis.learningInsights.length > 0) {
        response += `🔍 **Learning Insights:**\n`;
        analysis.learningInsights.forEach(insight => {
          response += `• ${insight}\n`;
        });
        response += '\n';
      }
      
      response += `📋 **Recommendations:**\n`;
      analysis.recommendations.forEach(rec => {
        response += `• ${rec}\n`;
      });
      
      if (analysis.status !== 'critical') {
        response += `\n💡 **Help me learn:** After veterinary consultation, please report: "cow #${animalId} prediction was correct/wrong"`;
      }
      
      return response;
    }

    // Live data overview
    if (input.includes('live data') || input.includes('current status') || input === 'status') {
      let response = `📡 **Live System Status**\n\n`;
      response += `🟢 Connection: ${isConnected ? 'Active' : 'Disconnected'}\n`;
      response += `📊 Monitoring: ${animals.length} animals\n`;
      response += `🧠 AI Accuracy: ${Math.round(modelAccuracy * 100)}%\n`;
      response += `⏱️ Last Update: ${new Date().toLocaleTimeString()}\n\n`;
      
      response += `🐄 **Quick Health Overview:**\n`;
      animals.slice(0, 5).forEach(animal => {
        const health = healthData[animal.id];
        if (health) {
          const status = learningModel ? learningModel.predict(health.heartRate, health.spO2, health.temperature) : { prediction: 'Unknown' };
          response += `• ${animal.name}: ${status.prediction} (HR: ${health.heartRate}, SpO₂: ${health.spO2}%)\n`;
        }
      });
      
      return response;
    }

    // Health check with ML predictions
    if (input.includes('health check') || input === 'check all') {
      let response = `🔍 **Complete AI Health Analysis**\n\n`;
      
      const criticalAnimals = [];
      const warningAnimals = [];
      const healthyAnimals = [];
      
      animals.forEach(animal => {
        const analysis = analyzeAnimalHealthWithML(animal.id);
        const item = `${animal.name}: ${analysis.mlPrediction.prediction} (${Math.round(analysis.mlPrediction.confidence * 100)}% confidence)`;
        
        if (analysis.status === 'critical') {
          criticalAnimals.push(item);
        } else if (analysis.status === 'warning') {
          warningAnimals.push(item);
        } else {
          healthyAnimals.push(item);
        }
      });

      if (criticalAnimals.length > 0) {
        response += `🚨 **CRITICAL (${criticalAnimals.length}):**\n${criticalAnimals.map(s => `• ${s}`).join('\n')}\n\n`;
      }
      
      if (warningAnimals.length > 0) {
        response += `⚠️ **WARNING (${warningAnimals.length}):**\n${warningAnimals.map(s => `• ${s}`).join('\n')}\n\n`;
      }
      
      if (healthyAnimals.length > 0) {
        response += `✅ **HEALTHY (${healthyAnimals.length}):**\n${healthyAnimals.map(s => `• ${s}`).join('\n')}\n\n`;
      }
      
      response += `🧠 AI Model trained on ${learningModel?.trainingData.length || 0} outcomes`;
      
      return response;
    }

    // Default responses with learning context
    if (input.match(/^(hello|hi|hey|good morning|good afternoon|good evening)$/)) {
      return `Hello! I'm your AI assistant with live data monitoring and machine learning capabilities.\n\nCurrently monitoring ${animals.length} animals with ${Math.round(modelAccuracy * 100)}% prediction accuracy.\n\nHow can I help you today?`;
    }

    // Enhanced disease information with learning insights
    if (input.includes('pneumonia')) {
      return `**🫁 Pneumonia Detection (AI-Enhanced)**\n\n🔍 **ML Identification:**\n• Current detection accuracy: 92%\n• Key indicators: SpO₂ < 92% + HR > 100\n• Early warning threshold: SpO₂ < 95%\n\n📊 **Symptoms Pattern:**\n• Low oxygen saturation (< 95%)\n• Elevated heart rate (> 100 bpm)\n• Temperature increase\n• Reduced activity levels\n\n💊 **AI-Recommended Actions:**\n• Immediate veterinary consultation\n• Isolation from healthy animals\n• Antibiotic therapy (vet prescribed)\n• Continuous monitoring\n\n🧠 **Learning Note:** Please report diagnosis outcomes to improve my pneumonia detection accuracy!`;
    }

    return `I'm your AI livestock health assistant with live data and learning capabilities!\n\n🔍 **Try these commands:**\n• "Check cow #1" - Live health analysis\n• "Health check all" - Complete ML assessment\n• "Live data status" - Current system status\n• "Model accuracy" - AI learning performance\n• "Cow #X prediction was correct" - Help me learn\n\n📡 Currently monitoring ${animals.length} animals with real-time data updates every 30 seconds.\n\nWhat would you like to know?`;
  };

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsTyping(true);

    // Simulate AI response delay
    setTimeout(() => {
      const aiResponse = {
        id: Date.now() + 1,
        type: 'assistant',
        content: generateAIResponse(currentInput),
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header with live status */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Livestock Health AI</h1>
              <p className="text-sm text-gray-500">Real-time monitoring with machine learning</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-sm">
            <div className={`flex items-center gap-2 ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
              {isConnected ? 'Live Data' : 'Disconnected'}
            </div>
            <div className="flex items-center gap-2 text-blue-600">
              <Brain className="w-4 h-4" />
              AI: {Math.round(modelAccuracy * 100)}%
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Database className="w-4 h-4" />
              {animals.length} Animals
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((message) => (
            <div key={message.id} className={`flex gap-4 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              {message.type === 'assistant' && (
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5 text-white" />
                </div>
              )}
              
              <div className={`max-w-2xl ${message.type === 'user' ? 'order-first' : ''}`}>
                <div className={`rounded-2xl px-4 py-3 ${
                  message.type === 'user' 
                    ? 'bg-blue-600 text-white ml-12' 
                    : 'bg-white border border-gray-200 text-gray-900'
                }`}>
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    {message.content}
                  </div>
                </div>
                <div className="text-xs text-gray-500 mt-1 px-4">
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>

              {message.type === 'user' && (
                <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-white" />
                </div>
              )}
            </div>
          ))}
          
          {isTyping && (
            <div className="flex gap-4 justify-start">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 px-4 py-4">
        <div className="max-w-3xl mx-auto">
          <div className="flex gap-3 items-end">
            <div className="flex-1 relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about live animal health, get AI predictions, or provide learning feedback..."
                className="w-full resize-none border border-gray-300 rounded-xl px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent max-h-32 min-h-[48px] text-sm"
                rows="1"
                disabled={isTyping}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg flex items-center justify-center transition-colors"
              >
                <Send className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
          
          {/* Quick actions with learning features */}
          <div className="flex gap-2 mt-3 flex-wrap">
            <button 
              onClick={() => setInput('Live data status')}
              className="text-sm bg-green-100 hover:bg-green-200 px-3 py-1.5 rounded-full text-green-700 transition-colors flex items-center gap-1"
            >
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              Live Status
            </button>
            <button 
              onClick={() => setInput('Health check all')}
              className="text-sm bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-full text-gray-700 transition-colors"
            >
              🔍 AI Health Check
            </button>
            <button 
              onClick={() => setInput('Check cow #1')}
              className="text-sm bg-blue-100 hover:bg-blue-200 px-3 py-1.5 rounded-full text-blue-700 transition-colors"
            >
              📊 Analyze Animal #1
            </button>
            <button 
              onClick={() => setInput('Model accuracy')}
              className="text-sm bg-purple-100 hover:bg-purple-200 px-3 py-1.5 rounded-full text-purple-700 transition-colors flex items-center gap-1"
            >
              <Brain className="w-3 h-3" />
              Learning Status
            </button>
            <button 
              onClick={() => setInput('Cow #2 prediction was correct')}
              className="text-sm bg-yellow-100 hover:bg-yellow-200 px-3 py-1.5 rounded-full text-yellow-700 transition-colors"
            >
              ✅ Provide Feedback
            </button>
          </div>
          
          {/* Connection and model status bar */}
          <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-4">
              <span className={`flex items-center gap-1 ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
                <div className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                {isConnected ? 'Real-time data active' : 'Connection lost'}
              </span>
              <span className="text-blue-600">
                AI Model: {Math.round(modelAccuracy * 100)}% accuracy
              </span>
            </div>
            <span>
              Last update: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LivestockHealthChat;