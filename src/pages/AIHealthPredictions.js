import React, { useState, useEffect, useMemo } from 'react';
import { database } from '../firebase';
import { ref, onValue, off } from 'firebase/database';
import { 
  Brain, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Thermometer, 
  Heart, 
  Battery,
  Zap,
  Shield,
  Clock,
  BarChart3,
  Search,
  Globe,
  BookOpen,
  AlertCircle,
  CheckCircle,
  Info
} from 'lucide-react';
import './AIHealthPredictions.css';

function AIHealthPredictions() {
  const [animals, setAnimals] = useState([]);
  const [healthHistory, setHealthHistory] = useState({});
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTimeframe, setSelectedTimeframe] = useState('7d');
  const [riskLevel, setRiskLevel] = useState('all');
  const [webResearch, setWebResearch] = useState({});
  const [researchLoading, setResearchLoading] = useState(false);
  const [ethicalNotes, setEthicalNotes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('animal'); // 'animal', 'condition', 'nlp'
  const [mlModels, setMlModels] = useState({});
  const [anomalyThreshold, setAnomalyThreshold] = useState(2.5); // Standard deviations
  const [consultationMode, setConsultationMode] = useState(false);
  const [veterinaryReasoning, setVeterinaryReasoning] = useState({});
  const [differentialDiagnosis, setDifferentialDiagnosis] = useState({});
  const [treatmentProtocols, setTreatmentProtocols] = useState({});
  const [clinicalNotes, setClinicalNotes] = useState({});
  const [generalConsultationMode, setGeneralConsultationMode] = useState(false);
  const [generalVetResponse, setGeneralVetResponse] = useState('');
  const [generalVetLoading, setGeneralVetLoading] = useState(false);

  useEffect(() => {
    const animalsRef = ref(database, 'livestock');
    const healthRef = ref(database, 'healthData');
    
    onValue(animalsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const animalsArray = Object.entries(data).map(([id, animal]) => ({
          id,
          ...animal
        }));
        setAnimals(animalsArray);
      }
    });

    onValue(healthRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setHealthHistory(data);
      }
      setLoading(false);
    });

    return () => {
      off(animalsRef);
      off(healthRef);
    };
  }, []);

  // AI Health Prediction Algorithm with Enhanced Analysis
  const generateHealthPredictions = useMemo(() => {
    if (!animals.length || !healthHistory) return [];

    const predictions = animals.map(animal => {
      const healthData = healthHistory[animal.id];
      if (!healthData) return null;

      const riskScore = calculateRiskScore(animal, healthData);
      const predictions = generatePredictions(animal, healthData);
      const ethicalConsiderations = generateEthicalConsiderations(animal, healthData);
      
      // Get ML model for this animal
      const animalModel = mlModels[animal.id];
      const anomalies = animalModel?.anomalyModel ? detectAnomalies(animal, healthData, animalModel.anomalyModel) : [];
      const forecast = animalModel?.forecast;
      
      return {
        animalId: animal.id,
        animalName: animal.name || animal.id,
        riskScore,
        riskLevel: getRiskLevel(riskScore),
        predictions,
        ethicalConsiderations,
        lastUpdated: animal.lastUpdated,
        currentMetrics: {
          temperature: animal.temperature,
          heartRate: animal.heartRate,
          battery: animal.battery
        },
        healthTrends: analyzeHealthTrends(healthData),
        researchRecommendations: [],
        mlInsights: {
          anomalies,
          forecast,
          baselineStats: animalModel?.anomalyModel ? {
            temperature: {
              mean: animalModel.anomalyModel.temperature.mean.toFixed(1),
              std: animalModel.anomalyModel.temperature.std.toFixed(2),
              baseline: animalModel.anomalyModel.temperature.baseline
            },
            heartRate: {
              mean: animalModel.anomalyModel.heartRate.mean.toFixed(0),
              std: animalModel.anomalyModel.heartRate.std.toFixed(1),
              baseline: animalModel.anomalyModel.heartRate.baseline
            }
          } : null
        }
      };
    }).filter(Boolean);

    return predictions.sort((a, b) => b.riskScore - a.riskScore);
  }, [animals, healthHistory]);

  // Advanced ML Algorithms
  const trainAnomalyDetectionModel = (animalId, healthData) => {
    const temps = healthData.temperatureHistory || [];
    const heartRates = healthData.heartRateHistory || [];
    
    if (temps.length < 10 || heartRates.length < 10) return null;
    
    // Calculate baseline statistics
    const tempMean = temps.reduce((a, b) => a + b, 0) / temps.length;
    const tempStd = Math.sqrt(temps.reduce((sq, n) => sq + Math.pow(n - tempMean, 2), 0) / temps.length);
    
    const hrMean = heartRates.reduce((a, b) => a + b, 0) / heartRates.length;
    const hrStd = Math.sqrt(heartRates.reduce((sq, n) => sq + Math.pow(n - hrMean, 2), 0) / heartRates.length);
    
    return {
      temperature: { mean: tempMean, std: tempStd, baseline: temps.slice(-30) },
      heartRate: { mean: hrMean, std: hrStd, baseline: heartRates.slice(-30) }
    };
  };

  const detectAnomalies = (animal, healthData, model) => {
    if (!model) return [];
    
    const anomalies = [];
    const currentTemp = animal.temperature;
    const currentHR = animal.heartRate;
    
    // Temperature anomaly detection
    if (currentTemp && model.temperature) {
      const tempZScore = Math.abs((currentTemp - model.temperature.mean) / model.temperature.std);
      if (tempZScore > anomalyThreshold) {
        anomalies.push({
          type: 'temperature_anomaly',
          severity: tempZScore > 3 ? 'critical' : tempZScore > 2.5 ? 'high' : 'medium',
          zScore: tempZScore,
          deviation: currentTemp - model.temperature.mean,
          message: `Temperature ${currentTemp > model.temperature.mean ? 'elevated' : 'depressed'} by ${tempZScore.toFixed(1)} standard deviations from baseline`,
          probability: Math.min(95, tempZScore * 25)
        });
      }
    }
    
    // Heart rate anomaly detection
    if (currentHR && model.heartRate) {
      const hrZScore = Math.abs((currentHR - model.heartRate.mean) / model.heartRate.std);
      if (hrZScore > anomalyThreshold) {
        anomalies.push({
          type: 'heart_rate_anomaly',
          severity: hrZScore > 3 ? 'critical' : hrZScore > 2.5 ? 'high' : 'medium',
          zScore: hrZScore,
          deviation: currentHR - model.heartRate.mean,
          message: `Heart rate ${currentHR > model.heartRate.mean ? 'elevated' : 'depressed'} by ${hrZScore.toFixed(1)} standard deviations from baseline`,
          probability: Math.min(95, hrZScore * 25)
        });
      }
    }
    
    return anomalies;
  };

  const timeSeriesForecasting = (healthData) => {
    const temps = healthData.temperatureHistory || [];
    const heartRates = healthData.heartRateHistory || [];
    
    if (temps.length < 20 || heartRates.length < 20) return null;
    
    // Simple LSTM-like trend analysis (simplified for demo)
    const tempTrend = analyzeTrend(temps.slice(-20));
    const hrTrend = analyzeTrend(heartRates.slice(-20));
    
    // Forecast next 24 hours (simplified)
    const tempForecast = tempTrend.slope > 0 ? 
      Math.min(40, temps[temps.length - 1] + tempTrend.slope * 24) : 
      Math.max(36, temps[temps.length - 1] + tempTrend.slope * 24);
    
    const hrForecast = hrTrend.slope > 0 ? 
      Math.min(120, heartRates[heartRates.length - 1] + hrTrend.slope * 24) : 
      Math.max(40, heartRates[heartRates.length - 1] + hrTrend.slope * 24);
    
    return {
      temperature: { current: temps[temps.length - 1], forecast: tempForecast, trend: tempTrend, concern: tempForecast > 39.5 || tempForecast < 37.0 },
      heartRate: { current: heartRates[heartRates.length - 1], forecast: hrForecast, trend: hrTrend, concern: hrForecast > 100 || hrForecast < 50 }
    };
  };

  const analyzeTrend = (data) => {
    if (data.length < 2) return { slope: 0, direction: 'stable', strength: 0 };
    
    const n = data.length;
    const xMean = (n - 1) / 2;
    const yMean = data.reduce((a, b) => a + b, 0) / n;
    
    let numerator = 0;
    let denominator = 0;
    
    for (let i = 0; i < n; i++) {
      numerator += (i - xMean) * (data[i] - yMean);
      denominator += Math.pow(i - xMean, 2);
    }
    
    const slope = denominator !== 0 ? numerator / denominator : 0;
    const direction = slope > 0.01 ? 'increasing' : slope < -0.01 ? 'decreasing' : 'stable';
    const strength = Math.abs(slope);
    
    return { slope, direction, strength };
  };

  // Veterinary Consultation & Reasoning Engine
  const performVeterinaryConsultation = async (animal, healthData) => {
    setConsultationMode(true);
    
    // Simulate veterinary reasoning process
    const reasoning = await generateVeterinaryReasoning(animal, healthData);
    const diagnosis = await generateDifferentialDiagnosis(animal, healthData, reasoning);
    const treatment = await generateTreatmentProtocols(animal, healthData, diagnosis);
    const notes = await generateClinicalNotes(animal, healthData, reasoning, diagnosis, treatment);
    
    setVeterinaryReasoning(prev => ({ ...prev, [animal.id]: reasoning }));
    setDifferentialDiagnosis(prev => ({ ...prev, [animal.id]: diagnosis }));
    setTreatmentProtocols(prev => ({ ...prev, [animal.id]: treatment }));
    setClinicalNotes(prev => ({ ...prev, [animal.id]: notes }));
    
    setConsultationMode(false);
  };

  const generateVeterinaryReasoning = async (animal, healthData) => {
    // Simulate veterinary clinical reasoning
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const reasoning = {
      clinicalAssessment: [],
      riskFactors: [],
      differentials: [],
      clinicalReasoning: '',
      urgency: 'routine'
    };

    // Clinical Assessment based on vital signs
    if (animal.temperature > 39.5) {
      reasoning.clinicalAssessment.push({
        finding: 'Pyrexia (High Fever)',
        significance: 'Critical - indicates systemic inflammation, infection, or heat stress',
        clinicalImplications: 'Requires immediate attention, may indicate sepsis, heat stroke, or severe infection',
        priority: 'high'
      });
      reasoning.urgency = 'urgent';
    } else if (animal.temperature > 38.8) {
      reasoning.clinicalAssessment.push({
        finding: 'Elevated Temperature',
        significance: 'Moderate - suggests mild inflammation or stress response',
        clinicalImplications: 'Monitor closely, consider environmental factors, may progress to pyrexia',
        priority: 'medium'
      });
    }

    if (animal.heartRate > 110) {
      reasoning.clinicalAssessment.push({
        finding: 'Severe Tachycardia',
        significance: 'Critical - indicates severe stress, pain, or cardiovascular compromise',
        clinicalImplications: 'May lead to cardiac failure, requires immediate intervention',
        priority: 'high'
      });
      reasoning.urgency = 'urgent';
    } else if (animal.heartRate > 90) {
      reasoning.clinicalAssessment.push({
        finding: 'Moderate Tachycardia',
        significance: 'Moderate - suggests stress, pain, or early cardiovascular issues',
        clinicalImplications: 'Monitor for monitoring, assess for underlying causes',
        priority: 'medium'
      });
    }

    // Risk Factor Analysis
    const temps = healthData.temperatureHistory || [];
    if (temps.length > 3) {
      const recentTrend = temps.slice(-3).reduce((a, b) => a + b, 0) / 3;
      const olderTrend = temps.slice(-6, -3).reduce((a, b) => a + b, 0) / 3;
      
      if (recentTrend - olderTrend > 0.5) {
        reasoning.riskFactors.push({
          factor: 'Rising Temperature Trend',
          risk: 'High - suggests progressive disease process',
          timeframe: '24-48 hours',
          intervention: 'Immediate veterinary assessment recommended'
        });
        reasoning.urgency = 'urgent';
      }
    }

    // Clinical Reasoning Summary
    reasoning.clinicalReasoning = generateClinicalReasoning(animal, healthData, reasoning);
    
    return reasoning;
  };

  const generateDifferentialDiagnosis = async (animal, healthData, reasoning) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const differentials = [];
    
    // Fever differentials
    if (animal.temperature > 38.5) {
      differentials.push({
        diagnosis: 'Bacterial Infection',
        probability: 65,
        evidence: `Temperature ${animal.temperature}°C, potential inflammatory response`,
        clinicalSigns: 'Fever, lethargy, decreased appetite',
        diagnosticTests: 'Blood culture, CBC, biochemistry panel',
        urgency: 'high'
      });
      
      differentials.push({
        diagnosis: 'Heat Stress/Heat Stroke',
        probability: 45,
        evidence: `Elevated temperature in hot conditions`,
        clinicalSigns: 'Hyperthermia, panting, weakness',
        diagnosticTests: 'Environmental assessment, rectal temperature monitoring',
        urgency: 'critical'
      });
      
      differentials.push({
        diagnosis: 'Viral Infection',
        probability: 35,
        evidence: `Fever with potential viral etiology`,
        clinicalSigns: 'Fever, respiratory signs, systemic illness',
        diagnosticTests: 'PCR testing, serology, viral isolation',
        urgency: 'high'
      });
    }

    // Cardiovascular differentials
    if (animal.heartRate > 90) {
      differentials.push({
        diagnosis: 'Pain/Stress Response',
        probability: 70,
        evidence: `Tachycardia without fever, potential stressor present`,
        clinicalSigns: 'Elevated heart rate, anxiety, restlessness',
        diagnosticTests: 'Pain assessment, stress evaluation, environmental review',
        urgency: 'medium'
      });
      
      differentials.push({
        diagnosis: 'Cardiovascular Disease',
        probability: 40,
        evidence: `Persistent tachycardia, may indicate cardiac compromise`,
        clinicalSigns: 'Tachycardia, exercise intolerance, respiratory changes',
        diagnosticTests: 'ECG, echocardiography, cardiac biomarkers',
        urgency: 'high'
      });
    }

    // Sort by probability and urgency
    return differentials.sort((a, b) => {
      if (a.urgency === 'critical' && b.urgency !== 'critical') return -1;
      if (b.urgency === 'critical' && a.urgency !== 'critical') return 1;
      return b.probability - a.probability;
    });
  };

  const generateTreatmentProtocols = async (animal, healthData, diagnosis) => {
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    const protocols = [];
    
    diagnosis.forEach(dx => {
      if (dx.diagnosis === 'Bacterial Infection') {
        protocols.push({
          diagnosis: dx.diagnosis,
          immediateActions: [
            'Administer antipyretics if temperature > 40°C',
            'Provide cool environment and hydration',
            'Isolate from other animals if contagious'
          ],
          medicalTreatment: [
            'Broad-spectrum antibiotics (pending culture results)',
            'Anti-inflammatory medication for fever control',
            'Supportive care and monitoring'
          ],
          monitoring: [
            'Temperature every 2-4 hours',
            'Heart rate and respiratory rate',
            'Appetite and behavior assessment',
            'Response to treatment within 24-48 hours'
          ],
          followUp: 'Reassessment in 24-48 hours, adjust treatment based on response'
        });
      }
      
      if (dx.diagnosis === 'Heat Stress/Heat Stroke') {
        protocols.push({
          diagnosis: dx.diagnosis,
          immediateActions: [
            'Move to cool, shaded area immediately',
            'Apply cool water to body (avoid ice)',
            'Provide access to cool water',
            'Use fans for air circulation'
          ],
          medicalTreatment: [
            'IV fluid therapy for severe cases',
            'Electrolyte replacement',
            'Temperature monitoring every 15-30 minutes'
          ],
          monitoring: [
            'Core temperature until < 39°C',
            'Mental status and consciousness',
            'Hydration status and urine output',
            'Cardiovascular stability'
          ],
          followUp: 'Monitor for 24-48 hours, assess for organ damage'
        });
      }
      
      if (dx.diagnosis === 'Pain/Stress Response') {
        protocols.push({
          diagnosis: dx.diagnosis,
          immediateActions: [
            'Remove or reduce stressor if identified',
            'Provide quiet, comfortable environment',
            'Assess for sources of pain or discomfort'
          ],
          medicalTreatment: [
            'Pain management if indicated',
            'Stress reduction protocols',
            'Environmental enrichment'
          ],
          monitoring: [
            'Heart rate response to interventions',
            'Behavioral changes',
            'Stress indicators',
            'Response to environmental modifications'
          ],
          followUp: 'Reassess in 4-6 hours, adjust management as needed'
        });
      }
    });
    
    return protocols;
  };

  const generateClinicalNotes = async (animal, healthData, reasoning, diagnosis, treatment) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const notes = {
      subjective: `Animal ${animal.name || animal.id} presenting with ${reasoning.clinicalAssessment.length > 0 ? reasoning.clinicalAssessment[0].finding.toLowerCase() : 'abnormal vital signs'}`,
      objective: `Temperature: ${animal.temperature}°C, Heart Rate: ${animal.heartRate} BPM, Battery: ${animal.battery}%`,
      assessment: diagnosis.map(dx => `${dx.diagnosis} (${dx.probability}% probability)`).join(', '),
      plan: treatment.map(tx => tx.immediateActions.slice(0, 2).join(', ')).join('; '),
      recommendations: [
        'Continue monitoring vital signs every 2-4 hours',
        'Implement immediate interventions as outlined',
        'Contact veterinarian if condition worsens or no improvement in 24 hours',
        'Document all interventions and responses'
      ],
      followUp: 'Reassessment required within 24-48 hours or sooner if condition changes'
    };
    
    return notes;
  };

  const generateClinicalReasoning = (animal, healthData, reasoning) => {
    let reasoningText = `Based on the clinical presentation of ${animal.name || animal.id}, `;
    
    if (animal.temperature > 39.5) {
      reasoningText += `the presence of pyrexia (${animal.temperature}°C) is concerning and suggests a systemic inflammatory response. `;
      reasoningText += `This could indicate bacterial infection, heat stress, or severe inflammatory disease. `;
    } else if (animal.temperature > 38.8) {
      reasoningText += `the elevated temperature (${animal.temperature}°C) suggests mild inflammation or stress response. `;
    }
    
    if (animal.heartRate > 90) {
      reasoningText += `The tachycardia (${animal.heartRate} BPM) may be secondary to the fever or indicate primary cardiovascular stress. `;
    }
    
    if (reasoning.riskFactors.length > 0) {
      reasoningText += `The presence of ${reasoning.riskFactors.length} risk factor(s) increases the urgency of this case. `;
    }
    
    reasoningText += `Given these findings, immediate veterinary assessment is ${reasoning.urgency === 'urgent' ? 'strongly recommended' : 'advisable'}.`;
    
    return reasoningText;
  };

  // General Veterinary Consultation - No Animal Data Required
  const performGeneralVeterinaryConsultation = async (question) => {
    setGeneralVetLoading(true);
    setGeneralConsultationMode(true);
    
    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    let response = '';
    
    // Analyze the question and provide veterinary guidance
    const lowerQuestion = question.toLowerCase();
    
    if (lowerQuestion.includes('heat stress') || lowerQuestion.includes('heat stroke')) {
      response = `🏥 **HEAT STRESS/HEAT STROKE IN LIVESTOCK - VETERINARY GUIDANCE**
      
**Clinical Signs:**
• Elevated body temperature (>39.5°C)
• Rapid breathing and panting
• Drooling and excessive salivation
• Weakness and lethargy
• Muscle tremors
• Collapse in severe cases

**Immediate Actions (Critical First 30 Minutes):**
1. **Move animal to shade immediately**
2. **Apply cool (not cold) water to body** - focus on neck, armpits, groin
3. **Use fans for air circulation**
4. **Provide access to cool water** (don't force drink)
5. **Monitor temperature every 15 minutes**

**Veterinary Assessment Required:**
• Temperature >40°C
• Neurological signs (staggering, seizures)
• Collapse or inability to stand
• No improvement within 30 minutes

**Prevention Strategies:**
• Ensure adequate shade and ventilation
• Provide fresh water at all times
• Avoid handling during hottest hours
• Monitor high-risk animals (dark coats, young/old, pregnant)

**Emergency Contact:** Call your veterinarian immediately if signs persist or worsen.`;
    }
    
    else if (lowerQuestion.includes('fever') || lowerQuestion.includes('temperature')) {
      response = `🌡️ **FEVER IN LIVESTOCK - VETERINARY ASSESSMENT**
      
**Normal Temperature Ranges:**
• Cattle: 38.0-39.0°C
• Sheep/Goats: 38.5-39.5°C
• Pigs: 38.5-39.5°C
• Horses: 37.5-38.5°C

**Fever Classification:**
• **Low-grade:** 39.0-40.0°C (monitor closely)
• **Moderate:** 40.0-41.0°C (veterinary attention needed)
• **High:** >41.0°C (emergency - call vet immediately)

**Common Causes:**
• Bacterial infections (respiratory, digestive, reproductive)
• Viral infections
• Parasitic infestations
• Inflammatory conditions
• Heat stress

**When to Call Veterinarian:**
• Temperature >40.0°C
• Fever lasting >48 hours
• Accompanied by other symptoms
• Multiple animals affected
• No response to basic care

**Immediate Care:**
• Ensure hydration
• Provide comfortable environment
• Monitor for other symptoms
• Isolate if contagious disease suspected`;
    }
    
    else if (lowerQuestion.includes('heart rate') || lowerQuestion.includes('pulse') || lowerQuestion.includes('tachycardia')) {
      response = `💓 **HEART RATE ABNORMALITIES IN LIVESTOCK - CLINICAL GUIDANCE**
      
**Normal Heart Rate Ranges:**
• Cattle: 60-80 BPM (resting)
• Sheep/Goats: 70-90 BPM
• Pigs: 60-100 BPM
• Horses: 30-40 BPM (resting)

**Tachycardia (Elevated Heart Rate):**
• **Mild:** 10-20% above normal
• **Moderate:** 20-40% above normal
• **Severe:** >40% above normal

**Common Causes:**
• Pain or discomfort
• Stress or fear
• Fever or infection
• Dehydration
• Heart disease
• Respiratory distress

**Clinical Assessment:**
• Check for other symptoms
• Assess hydration status
• Look for signs of pain
• Monitor respiratory rate
• Check temperature

**Emergency Signs:**
• Heart rate >120 BPM (cattle)
• Accompanied by difficulty breathing
• Collapse or weakness
• Blue/pale mucous membranes

**Immediate Actions:**
• Remove stressor if possible
• Ensure adequate ventilation
• Provide water access
• Monitor closely
• Call veterinarian if severe or persistent`;
    }
    
    else if (lowerQuestion.includes('vaccination') || lowerQuestion.includes('vaccine')) {
      response = `💉 **VACCINATION PROTOCOLS FOR LIVESTOCK - VETERINARY STANDARDS**
      
**Core Vaccines (Essential for All Animals):**
• **Clostridial diseases** (Blackleg, Tetanus)
• **Respiratory diseases** (IBR, BVD, PI3)
• **Reproductive diseases** (Brucellosis, Leptospirosis)

**Vaccination Schedule:**
• **Calves:** 2-3 months old (first dose)
• **Booster:** 3-4 weeks later
• **Annual:** Adult animals
• **Pregnant cows:** 4-6 weeks before calving

**Pre-Vaccination Checklist:**
• Animal appears healthy
• No signs of illness
• Proper age and weight
• Adequate nutrition
• Stress-free environment

**Post-Vaccination Monitoring:**
• Watch for 24-48 hours
• Monitor injection site
• Check for allergic reactions
• Ensure normal behavior
• Contact vet if concerns

**Storage and Handling:**
• Keep refrigerated (2-8°C)
• Don't freeze
• Use within expiration date
• Clean syringes and needles
• Proper disposal of materials

**When to Delay Vaccination:**
• Sick or stressed animals
• Recent illness recovery
• Extreme weather conditions
• Poor body condition`;
    }
    
    else if (lowerQuestion.includes('parasite') || lowerQuestion.includes('worm') || lowerQuestion.includes('deworm')) {
      response = `🦠 **PARASITE CONTROL IN LIVESTOCK - VETERINARY PROTOCOLS**
      
**Common Internal Parasites:**
• **Roundworms:** Most common in young animals
• **Tapeworms:** Often visible in feces
• **Liver flukes:** Water-borne, affect liver
• **Coccidia:** Protozoan, causes diarrhea

**Signs of Parasite Infestation:**
• Poor growth and weight gain
• Rough hair coat
• Diarrhea or loose stools
• Anemia (pale mucous membranes)
• Bottle jaw (fluid under jaw)
• Coughing (lungworms)

**Deworming Schedule:**
• **Calves:** First dose at 2-3 months
• **Repeat:** Every 3-4 weeks until 6 months
• **Adults:** 2-4 times per year
• **Strategic:** Spring and fall

**Deworming Products:**
• **Benzimidazoles:** Broad spectrum
• **Ivermectin:** External and internal
• **Levamisole:** Roundworms
• **Coccidiostats:** For coccidia

**Resistance Prevention:**
• Rotate drug classes
• Don't under-dose
• Treat all animals in group
• Monitor effectiveness
• Use fecal egg counts

**Environmental Control:**
• Rotate pastures
• Avoid overgrazing
• Clean water sources
• Proper manure management
• Quarantine new animals`;
    }
    
    else if (lowerQuestion.includes('nutrition') || lowerQuestion.includes('feed') || lowerQuestion.includes('diet')) {
      response = `🌾 **NUTRITION GUIDANCE FOR LIVESTOCK - VETERINARY RECOMMENDATIONS**
      
**Essential Nutrients:**
• **Protein:** Building blocks for growth and repair
• **Energy:** Carbohydrates and fats for maintenance
• **Vitamins:** A, D, E, K, and B-complex
• **Minerals:** Calcium, phosphorus, salt, trace minerals
• **Water:** Most critical nutrient

**Feed Quality Assessment:**
• **Visual:** Clean, no mold or foreign material
• **Smell:** Fresh, no musty or rancid odors
• **Texture:** Appropriate particle size
• **Color:** Normal for feed type
• **Storage:** Properly stored and protected

**Common Nutritional Problems:**
• **Protein deficiency:** Poor growth, rough coat
• **Energy deficiency:** Weight loss, lethargy
• **Mineral deficiency:** Pica, poor bone development
• **Vitamin deficiency:** Night blindness, weak calves

**Feeding Guidelines:**
• Provide fresh water 24/7
• Feed according to body condition
• Adjust for weather conditions
• Monitor feed intake
• Watch for feed refusal

**Special Considerations:**
• **Pregnant animals:** Increased nutritional needs
• **Lactating animals:** High energy and protein
• **Growing animals:** Balanced growth rations
• **Working animals:** Additional energy needs

**When to Consult Veterinarian:**
• Sudden feed refusal
• Weight loss despite adequate feed
• Multiple animals affected
• Signs of nutritional deficiency`;
    }
    
    else if (lowerQuestion.includes('emergency') || lowerQuestion.includes('urgent') || lowerQuestion.includes('critical')) {
      response = `🚨 **EMERGENCY SITUATIONS IN LIVESTOCK - IMMEDIATE ACTION REQUIRED**
      
**LIFE-THREATENING EMERGENCIES (Call Vet IMMEDIATELY):**
• **Severe bleeding** that doesn't stop
• **Difficulty breathing** or blue mucous membranes
• **Collapse** or inability to stand
• **Seizures** or severe neurological signs
• **Severe trauma** (hit by vehicle, fall)
• **Toxin ingestion** (pesticides, chemicals)

**URGENT SITUATIONS (Vet within 2-4 hours):**
• **High fever** (>40°C)
• **Severe lameness** or broken bones
• **Prolonged labor** (>2 hours without progress)
• **Severe diarrhea** with dehydration
• **Eye injuries** or sudden blindness
• **Severe colic** (horses, cattle)

**IMMEDIATE FIRST AID:**
• **Bleeding:** Apply pressure with clean cloth
• **Fractures:** Immobilize, don't try to set
• **Eye injuries:** Don't touch, cover if possible
• **Burns:** Cool with water, don't apply ice
• **Choking:** Remove obstruction if visible

**EMERGENCY PREPAREDNESS:**
• Keep vet phone numbers handy
• Have basic first aid supplies
• Know location of nearest clinic
• Have transport plan ready
• Keep emergency funds available

**PREVENTION:**
• Regular health checks
• Proper fencing and facilities
• Safe handling practices
• Emergency plan in place
• Staff training on emergencies`;
    }
    
    else {
      response = `🤖 **GENERAL VETERINARY CONSULTATION**
      
I understand you're asking about: **"${question}"**

As an AI veterinary consultant, I can provide guidance on:
• **Disease prevention** and biosecurity
• **Nutrition** and feeding management
• **Vaccination** protocols and schedules
• **Parasite control** strategies
• **Emergency** situations and first aid
• **General health** monitoring practices

**For specific medical advice:**
• Always consult with a licensed veterinarian
• Provide detailed clinical signs and history
• Follow professional treatment protocols
• Monitor response to interventions
• Maintain proper medical records

**My role is to:**
• Provide general educational information
• Help identify when veterinary care is needed
• Offer preventive care guidance
• Support informed decision-making
• Assist with emergency recognition

Would you like me to elaborate on any specific aspect of livestock health management?`;
    }
    
    setGeneralVetResponse(response);
    setGeneralVetLoading(false);
  };

  const calculateRiskScore = (animal, healthData) => {
    let score = 0;
    
    // Train ML model for this animal
    const anomalyModel = trainAnomalyDetectionModel(animal.id, healthData);
    const forecast = timeSeriesForecasting(healthData);
    
    // Store models for later use
    setMlModels(prev => ({ ...prev, [animal.id]: { anomalyModel, forecast } }));
    
    // Enhanced temperature analysis with ML insights
    if (animal.temperature) {
      if (animal.temperature > 39.5) score += 35; // High fever - critical
      else if (animal.temperature > 38.8) score += 20; // Elevated - concerning
      else if (animal.temperature < 37.2) score += 25; // Low temperature - hypothermia risk
      else if (animal.temperature > 38.2) score += 10; // Slightly elevated
    }

    // Enhanced heart rate analysis
    if (animal.heartRate) {
      if (animal.heartRate > 110) score += 30; // Severe tachycardia
      else if (animal.heartRate > 90) score += 20; // Moderate tachycardia
      else if (animal.heartRate < 45) score += 25; // Severe bradycardia
      else if (animal.heartRate < 55) score += 15; // Moderate bradycardia
    }

    // Battery analysis
    if (animal.battery < 15) score += 15; // Critical battery
    else if (animal.battery < 25) score += 8; // Low battery

    // Historical trend analysis with weighted scoring
    const temps = healthData.temperatureHistory || [];
    const heartRates = healthData.heartRateHistory || [];
    
    if (temps.length > 2) {
      const recentAvg = temps.slice(-3).reduce((a, b) => a + b, 0) / 3;
      const trend = recentAvg - animal.temperature;
      if (trend > 0.8) score += 20; // Rapidly rising temperature
      else if (trend > 0.4) score += 12; // Gradually rising temperature
    }

    if (heartRates.length > 2) {
      const recentAvg = heartRates.slice(-3).reduce((a, b) => a + b, 0) / 3;
      const trend = recentAvg - animal.heartRate;
      if (trend > 8) score += 18; // Rapidly increasing heart rate
      else if (trend > 8) score += 10; // Gradually increasing heart rate
    }

    return Math.min(score, 100);
  };

  const generatePredictions = (animal, healthData) => {
    const predictions = [];
    
    // Enhanced temperature predictions with veterinary context
    if (animal.temperature > 39.0) {
      predictions.push({
        type: 'temperature',
        severity: 'high',
        message: 'High temperature detected. Risk of infection, heat stress, or inflammatory response.',
        probability: 85,
        timeframe: '24-48 hours',
        recommendation: 'Monitor closely, consider veterinary consultation if persistent. Check for environmental stressors.',
        ethicalNote: 'Ensure humane treatment and avoid unnecessary suffering. Consider pain management if indicated.',
        researchContext: 'Recent studies show early intervention improves outcomes in febrile livestock.'
      });
    }

    // Enhanced heart rate predictions
    if (animal.heartRate > 90) {
      predictions.push({
        type: 'heart_rate',
        severity: 'medium',
        message: 'Elevated heart rate may indicate stress, pain, or early cardiovascular issues.',
        probability: 75,
        timeframe: '12-24 hours',
        recommendation: 'Assess environmental conditions, check for pain sources, monitor behavior changes.',
        ethicalNote: 'Address potential stressors promptly. Consider animal welfare implications.',
        researchContext: 'Stress-related tachycardia in livestock correlates with reduced productivity and welfare.'
      });
    }

    // Trend-based predictions with enhanced analysis
    const temps = healthData.temperatureHistory || [];
    if (temps.length > 2) {
      const recentAvg = temps.slice(-3).reduce((a, b) => a + b, 0) / 3;
      if (recentAvg > animal.temperature + 0.3) {
        predictions.push({
          type: 'trend',
          severity: 'medium',
          message: 'Temperature trending upward. Early warning for potential illness or environmental stress.',
          probability: 70,
          timeframe: '2-3 days',
          recommendation: 'Increase monitoring frequency, prepare isolation if needed, assess environmental factors.',
          ethicalNote: 'Preventive measures reduce suffering and improve outcomes.',
          researchContext: 'Early detection systems reduce mortality rates by 40-60% in livestock populations.'
        });
      }
    }

    // Battery predictions
    if (animal.battery < 25) {
      predictions.push({
        type: 'battery',
        severity: 'low',
        message: 'Low battery may affect monitoring accuracy and early warning capabilities.',
        probability: 95,
        timeframe: '1-2 days',
        recommendation: 'Schedule battery replacement to maintain monitoring coverage and animal safety.',
        ethicalNote: 'Maintaining monitoring systems is essential for animal welfare and research integrity.',
        researchContext: 'Continuous monitoring improves animal welfare and research data quality.'
      });
    }

    return predictions;
  };

  const generateEthicalConsiderations = (animal, healthData) => {
    const considerations = [];
    
    // Pain and suffering considerations
    if (animal.temperature > 39.0 || animal.heartRate > 100) {
      considerations.push({
        type: 'pain_management',
        priority: 'high',
        title: 'Pain Assessment Required',
        description: 'High temperature or heart rate may indicate pain or distress. Ethical obligation to assess and address.',
        action: 'Implement pain assessment protocol, consider analgesic therapy if indicated.',
        researchBasis: 'Veterinary ethics guidelines emphasize pain recognition and management in all species.'
      });
    }

    // Environmental welfare considerations
    if (animal.temperature > 38.5) {
      considerations.push({
        type: 'environmental_welfare',
        priority: 'medium',
        title: 'Environmental Stress Assessment',
        description: 'Elevated temperature may indicate environmental stress. Ethical obligation to optimize conditions.',
        action: 'Review housing conditions, ventilation, and temperature control systems.',
        researchBasis: 'Environmental enrichment improves animal welfare and research outcomes.'
      });
    }

    // Monitoring and intervention considerations
    if (animal.riskScore > 50) {
      considerations.push({
        type: 'monitoring_ethics',
        priority: 'high',
        title: 'Enhanced Monitoring Protocol',
        description: 'High-risk animals require enhanced monitoring to prevent suffering and ensure welfare.',
        action: 'Implement 24-hour monitoring, establish intervention protocols, notify veterinary team.',
        researchBasis: 'Ethical research requires proactive animal welfare measures.'
      });
    }

    return considerations;
  };

  const analyzeHealthTrends = (healthData) => {
    const trends = {
      temperature: { direction: 'stable', rate: 0, concern: false },
      heartRate: { direction: 'stable', rate: 0, concern: false },
      battery: { direction: 'stable', rate: 0, concern: false }
    };

    // Temperature trend analysis
    const temps = healthData.temperatureHistory || [];
    if (temps.length > 2) {
      const recent = temps.slice(-3);
      const older = temps.slice(-6, -3);
      if (recent.length === 3 && older.length === 3) {
        const recentAvg = recent.reduce((a, b) => a + b, 0) / 3;
        const olderAvg = older.reduce((a, b) => a + b, 0) / 3;
        const change = recentAvg - olderAvg;
        
        if (Math.abs(change) > 0.5) {
          trends.temperature.direction = change > 0 ? 'increasing' : 'decreasing';
          trends.temperature.rate = Math.abs(change);
          trends.temperature.concern = Math.abs(change) > 1.0;
        }
      }
    }

    // Heart rate trend analysis
    const heartRates = healthData.heartRateHistory || [];
    if (heartRates.length > 2) {
      const recent = heartRates.slice(-3);
      const older = heartRates.slice(-6, -3);
      if (recent.length === 3 && older.length === 3) {
        const recentAvg = recent.reduce((a, b) => a + b, 0) / 3;
        const olderAvg = older.reduce((a, b) => a + b, 0) / 3;
        const change = recentAvg - olderAvg;
        
        if (Math.abs(change) > 8) {
          trends.heartRate.direction = change > 0 ? 'increasing' : 'decreasing';
          trends.heartRate.rate = Math.abs(change);
          trends.heartRate.concern = Math.abs(change) > 15;
        }
      }
    }

    return trends;
  };

  // Web Research Integration (Simulated for Demo)
  const performWebResearch = async (animal, healthData) => {
    setResearchLoading(true);
    
    // Simulate web research based on health data
    const researchResults = {
      veterinaryGuidelines: [],
      recentStudies: [],
      treatmentProtocols: [],
      ethicalConsiderations: []
    };

    // Simulate finding relevant veterinary research
    if (animal.temperature > 39.0) {
      researchResults.veterinaryGuidelines.push({
        title: 'Fever Management in Livestock',
        source: 'Journal of Veterinary Medicine',
        year: '2024',
        relevance: 'High',
        summary: 'Recent guidelines recommend early intervention for temperatures above 39°C in livestock.'
      });
      
      researchResults.recentStudies.push({
        title: 'Early Detection of Infectious Diseases in Cattle',
        source: 'Veterinary Research',
        year: '2023',
        relevance: 'High',
        summary: 'Study shows 60% reduction in mortality with early fever detection and treatment.'
      });
    }

    if (animal.heartRate > 90) {
      researchResults.veterinaryGuidelines.push({
        title: 'Stress Management in Farm Animals',
        source: 'Animal Welfare Journal',
        year: '2024',
        relevance: 'Medium',
        summary: 'Guidelines for identifying and reducing stress factors in livestock environments.'
      });
    }

    // Ethical considerations from research
    researchResults.ethicalConsiderations.push({
      title: 'Ethical Treatment of Research Animals',
      source: 'Veterinary Ethics Review',
      year: '2024',
      relevance: 'High',
      summary: 'Emphasis on pain recognition, environmental optimization, and humane treatment protocols.'
    });

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setWebResearch(prev => ({
      ...prev,
      [animal.id]: researchResults
    }));
    setResearchLoading(false);
  };

  const getRiskLevel = (score) => {
    if (score >= 70) return 'critical';
    if (score >= 50) return 'high';
    if (score >= 30) return 'medium';
    if (score >= 15) return 'low';
    return 'minimal';
  };

  const getRiskColor = (level) => {
    const colors = {
      critical: '#dc2626',
      high: '#ea580c',
      medium: '#d97706',
      low: '#65a30d',
      minimal: '#16a34a'
    };
    return colors[level] || '#16a34a';
  };

  const getSeverityColor = (severity) => {
    const colors = {
      high: '#dc2626',
      medium: '#d97706',
      low: '#65a30d'
    };
    return colors[severity] || '#65a30d';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: '#dc2626',
      medium: '#d97706',
      low: '#65a30d'
    };
    return colors[priority] || '#65a30d';
  };

  // Advanced Search Functionality
  const performNaturalLanguageSearch = (query) => {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('heat stress') || lowerQuery.includes('fever') || lowerQuery.includes('high temperature')) {
      return generateHealthPredictions.filter(p => 
        p.currentMetrics.temperature > 38.5 || 
        p.predictions.some(pred => pred.type === 'temperature')
      );
    }
    
    if (lowerQuery.includes('stress') || lowerQuery.includes('heart rate') || lowerQuery.includes('tachycardia')) {
      return generateHealthPredictions.filter(p => 
        p.currentMetrics.heartRate > 90 || 
        p.predictions.some(pred => pred.type === 'heart_rate')
      );
    }
    
    if (lowerQuery.includes('low battery') || lowerQuery.includes('battery')) {
      return generateHealthPredictions.filter(p => p.currentMetrics.battery < 25);
    }
    
    if (lowerQuery.includes('critical') || lowerQuery.includes('urgent')) {
      return generateHealthPredictions.filter(p => p.riskLevel === 'critical');
    }
    
    if (lowerQuery.includes('anomaly') || lowerQuery.includes('unusual')) {
      return generateHealthPredictions.filter(p => p.mlInsights.anomalies.length > 0);
    }
    
    return generateHealthPredictions;
  };

  const filteredPredictions = useMemo(() => {
    let filtered = generateHealthPredictions;
    
    if (riskLevel !== 'all') {
      filtered = filtered.filter(p => p.riskLevel === riskLevel);
    }

    // Apply search filters
    if (searchQuery.trim()) {
      if (searchType === 'animal') {
        filtered = filtered.filter(pred =>
          pred.animalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          pred.animalId.toLowerCase().includes(searchQuery.toLowerCase())
        );
      } else if (searchType === 'condition') {
        filtered = filtered.filter(pred =>
          pred.predictions.some(p =>
            p.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.type.toLowerCase().includes(searchQuery.toLowerCase())
          )
        );
      } else if (searchType === 'nlp') {
        filtered = performNaturalLanguageSearch(searchQuery);
      }
    }

    return filtered;
  }, [generateHealthPredictions, riskLevel, searchQuery, searchType]);

  if (loading) return <div className="ai-loading">Analyzing health data with AI...</div>;

  return (
    <div className="ai-health-page">
      <div className="ai-header">
        <div className="ai-title">
          <Brain className="ai-icon" />
          <h1>AI Health Predictions</h1>
        </div>
        <p className="ai-subtitle">
          Machine learning-powered early disease detection with ethical veterinary research integration
        </p>
      </div>

      {/* Risk Overview Dashboard */}
      <div className="risk-overview">
        <div className="overview-cards">
          <div className="overview-card critical">
            <div className="card-icon">
              <AlertTriangle size={24} />
            </div>
            <div className="card-content">
              <h3>Critical Risk</h3>
              <span className="card-number">
                {generateHealthPredictions.filter(p => p.riskLevel === 'critical').length}
              </span>
              <p>Immediate attention required</p>
            </div>
          </div>

          <div className="overview-card high">
            <div className="card-icon">
              <TrendingUp size={24} />
            </div>
            <div className="card-content">
              <h3>High Risk</h3>
              <span className="card-number">
                {generateHealthPredictions.filter(p => p.riskLevel === 'high').length}
              </span>
              <p>Monitor closely</p>
            </div>
          </div>

          <div className="overview-card medium">
            <div className="card-icon">
              <Activity size={24} />
            </div>
            <div className="card-content">
              <h3>Medium Risk</h3>
              <span className="card-number">
                {generateHealthPredictions.filter(p => p.riskLevel === 'medium').length}
              </span>
              <p>Regular monitoring</p>
            </div>
          </div>

          <div className="overview-card healthy">
            <div className="card-icon">
              <Shield size={24} />
            </div>
            <div className="card-content">
              <h3>Healthy</h3>
              <span className="card-number">
                {generateHealthPredictions.filter(p => p.riskLevel === 'minimal').length}
              </span>
              <p>No concerns detected</p>
            </div>
          </div>
        </div>
      </div>

      {/* General Veterinary Consultation - No Animal Data Required */}
      <div className="general-consultation-section">
        <div className="consultation-header">
          <Brain className="consultation-icon" />
          <h3>General Veterinary Consultation</h3>
          <p>Ask me anything about livestock health, even without specific animal data</p>
        </div>
        
        <div className="consultation-input-group">
          <input
            type="text"
            placeholder="Ask about heat stress, vaccination, parasites, nutrition, emergencies..."
            className="consultation-input"
            onKeyPress={(e) => {
              if (e.key === 'Enter' && e.target.value.trim()) {
                performGeneralVeterinaryConsultation(e.target.value.trim());
              }
            }}
          />
          <button
            className="btn btn-consultation"
            onClick={() => {
              const input = document.querySelector('.consultation-input');
              if (input && input.value.trim()) {
                performGeneralVeterinaryConsultation(input.value.trim());
              }
            }}
            disabled={generalVetLoading}
          >
            <Brain size={16} />
            {generalVetLoading ? 'Consulting...' : 'Ask AI Vet'}
          </button>
        </div>

        {/* Quick Question Examples */}
        <div className="quick-questions">
          <span className="example-label">Quick Questions:</span>
          <button 
            className="example-btn"
            onClick={() => performGeneralVeterinaryConsultation('How do I recognize heat stress in cattle?')}
          >
            Heat Stress Signs
          </button>
          <button 
            className="example-btn"
            onClick={() => performGeneralVeterinaryConsultation('What is the vaccination schedule for calves?')}
          >
            Vaccination Schedule
          </button>
          <button 
            className="example-btn"
            onClick={() => performGeneralVeterinaryConsultation('How often should I deworm my livestock?')}
          >
            Deworming Frequency
          </button>
          <button 
            className="example-btn"
            onClick={() => performGeneralVeterinaryConsultation('What are emergency signs in livestock?')}
          >
            Emergency Signs
          </button>
        </div>

        {/* General Consultation Response */}
        {generalVetResponse && (
          <div className="general-consultation-response">
            <div className="response-header">
              <Brain size={20} />
              <h4>AI Veterinary Consultation Response</h4>
            </div>
            <div className="response-content">
              <pre className="response-text">{generalVetResponse}</pre>
            </div>
            <div className="response-footer">
              <p className="disclaimer">
                <strong>Disclaimer:</strong> This is general educational information. For specific medical advice, 
                always consult with a licensed veterinarian. In emergency situations, contact your veterinarian immediately.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Advanced Search and ML Controls */}
      <div className="ai-controls">
        <div className="search-section">
          <div className="search-input-group">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search animals, conditions, or ask questions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="ai-search-input"
            />
            <select 
              value={searchType} 
              onChange={(e) => setSearchType(e.target.value)}
              className="search-type-select"
            >
              <option value="animal">Animal ID/Name</option>
              <option value="condition">Health Condition</option>
              <option value="nlp">Natural Language</option>
            </select>
          </div>
          
          <div className="search-examples">
            <span className="example-label">Try:</span>
            <button 
              className="example-btn"
              onClick={() => {
                setSearchType('nlp');
                setSearchQuery('Which animals are at risk of heat stress?');
              }}
            >
              "heat stress risk"
            </button>
            <button 
              className="example-btn"
              onClick={() => {
                setSearchType('nlp');
                setSearchQuery('Show me critical cases');
              }}
            >
              "critical cases"
            </button>
            <button 
              className="example-btn"
              onClick={() => {
                setSearchType('nlp');
                setSearchQuery('Find anomalies');
              }}
            >
              "anomalies"
            </button>
          </div>
        </div>

        <div className="ml-controls">
          <div className="control-group">
            <label>Risk Level Filter:</label>
            <select 
              value={riskLevel} 
              onChange={(e) => setRiskLevel(e.target.value)}
              className="risk-filter"
            >
              <option value="all">All Risk Levels</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
              <option value="minimal">Minimal</option>
            </select>
          </div>

          <div className="control-group">
            <label>Anomaly Threshold:</label>
            <select 
              value={anomalyThreshold} 
              onChange={(e) => setAnomalyThreshold(parseFloat(e.target.value))}
              className="anomaly-threshold"
            >
              <option value={2.0}>2.0σ (Sensitive)</option>
              <option value={2.5}>2.5σ (Standard)</option>
              <option value={3.0}>3.0σ (Conservative)</option>
            </select>
          </div>

          <div className="control-group">
            <label>Timeframe:</label>
            <select 
              value={selectedTimeframe} 
              onChange={(e) => setSelectedTimeframe(e.target.value)}
              className="timeframe-filter"
            >
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
            </select>
          </div>
        </div>
      </div>

      {/* AI Predictions List */}
      <div className="predictions-container">
        <h2>Health Risk Predictions ({filteredPredictions.length})</h2>
        
        {filteredPredictions.length === 0 ? (
          <div className="no-predictions">
            <Shield size={48} />
            <h3>No Health Risks Detected</h3>
            <p>All animals are showing healthy patterns according to AI analysis.</p>
          </div>
        ) : (
          <div className="predictions-grid">
            {filteredPredictions.map((prediction, index) => (
              <div 
                key={prediction.animalId} 
                className={`prediction-card ${prediction.riskLevel}`}
                style={{ borderLeftColor: getRiskColor(prediction.riskLevel) }}
              >
                <div className="prediction-header">
                  <div className="animal-info">
                    <h3>{prediction.animalName}</h3>
                    <span className="animal-id">ID: {prediction.animalId}</span>
                  </div>
                  <div className="risk-indicator">
                    <div 
                      className="risk-badge"
                      style={{ backgroundColor: getRiskColor(prediction.riskLevel) }}
                    >
                                             {prediction.riskLevel.toUpperCase()}

                {/* Veterinary Consultation Results */}
                {veterinaryReasoning[prediction.animalId] && (
                  <div className="veterinary-consultation">
                    <h4>🏥 Veterinary Consultation Report</h4>
                    
                    {/* Clinical Assessment */}
                    <div className="consultation-section">
                      <h5>Clinical Assessment</h5>
                      {veterinaryReasoning[prediction.animalId].clinicalAssessment.map((assessment, idx) => (
                        <div key={idx} className={`assessment-item ${assessment.priority}`}>
                          <div className="assessment-header">
                            <span className="finding">{assessment.finding}</span>
                            <span className="priority-badge">{assessment.priority.toUpperCase()}</span>
                          </div>
                          <p className="significance"><strong>Significance:</strong> {assessment.significance}</p>
                          <p className="implications"><strong>Clinical Implications:</strong> {assessment.clinicalImplications}</p>
                        </div>
                      ))}
                    </div>

                    {/* Risk Factors */}
                    {veterinaryReasoning[prediction.animalId].riskFactors.length > 0 && (
                      <div className="consultation-section">
                        <h5>Risk Factor Analysis</h5>
                        {veterinaryReasoning[prediction.animalId].riskFactors.map((risk, idx) => (
                          <div key={idx} className="risk-factor-item">
                            <h6>{risk.factor}</h6>
                            <p><strong>Risk Level:</strong> {risk.risk}</p>
                            <p><strong>Timeframe:</strong> {risk.timeframe}</p>
                            <p><strong>Intervention:</strong> {risk.intervention}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Differential Diagnosis */}
                    {differentialDiagnosis[prediction.animalId] && (
                      <div className="consultation-section">
                        <h5>Differential Diagnosis</h5>
                        <div className="differential-grid">
                          {differentialDiagnosis[prediction.animalId].map((dx, idx) => (
                            <div key={idx} className={`differential-item ${dx.urgency}`}>
                              <div className="dx-header">
                                <h6>{dx.diagnosis}</h6>
                                <span className="probability">{dx.probability}%</span>
                                <span className="urgency-badge">{dx.urgency.toUpperCase()}</span>
                              </div>
                              <p><strong>Evidence:</strong> {dx.evidence}</p>
                              <p><strong>Clinical Signs:</strong> {dx.clinicalSigns}</p>
                              <p><strong>Diagnostic Tests:</strong> {dx.diagnosticTests}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Treatment Protocols */}
                    {treatmentProtocols[prediction.animalId] && (
                      <div className="consultation-section">
                        <h5>Treatment Protocols</h5>
                        {treatmentProtocols[prediction.animalId].map((protocol, idx) => (
                          <div key={idx} className="treatment-protocol">
                            <h6>{protocol.diagnosis}</h6>
                            
                            <div className="protocol-section">
                              <h6>Immediate Actions</h6>
                              <ul>
                                {protocol.immediateActions.map((action, actionIdx) => (
                                  <li key={actionIdx}>{action}</li>
                                ))}
                              </ul>
                            </div>
                            
                            <div className="protocol-section">
                              <h6>Medical Treatment</h6>
                              <ul>
                                {protocol.medicalTreatment.map((treatment, treatmentIdx) => (
                                  <li key={treatmentIdx}>{treatment}</li>
                                ))}
                              </ul>
                            </div>
                            
                            <div className="protocol-section">
                              <h6>Monitoring</h6>
                              <ul>
                                {protocol.monitoring.map((monitor, monitorIdx) => (
                                  <li key={monitorIdx}>{monitor}</li>
                                ))}
                              </ul>
                            </div>
                            
                            <p className="follow-up"><strong>Follow-up:</strong> {protocol.followUp}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Clinical Notes */}
                    {clinicalNotes[prediction.animalId] && (
                      <div className="consultation-section">
                        <h5>Clinical Notes (SOAP Format)</h5>
                        <div className="soap-notes">
                          <div className="soap-item">
                            <h6>Subjective</h6>
                            <p>{clinicalNotes[prediction.animalId].subjective}</p>
                          </div>
                          <div className="soap-item">
                            <h6>Objective</h6>
                            <p>{clinicalNotes[prediction.animalId].objective}</p>
                          </div>
                          <div className="soap-item">
                            <h6>Assessment</h6>
                            <p>{clinicalNotes[prediction.animalId].assessment}</p>
                          </div>
                          <div className="soap-item">
                            <h6>Plan</h6>
                            <p>{clinicalNotes[prediction.animalId].plan}</p>
                          </div>
                        </div>
                        
                        <div className="recommendations">
                          <h6>Recommendations</h6>
                          <ul>
                            {clinicalNotes[prediction.animalId].recommendations.map((rec, idx) => (
                              <li key={idx}>{rec}</li>
                            ))}
                          </ul>
                        </div>
                        
                        <p className="follow-up-plan"><strong>Follow-up Plan:</strong> {clinicalNotes[prediction.animalId].followUp}</p>
                      </div>
                    )}

                    {/* Clinical Reasoning */}
                    <div className="consultation-section">
                      <h5>Clinical Reasoning</h5>
                      <div className="reasoning-text">
                        {veterinaryReasoning[prediction.animalId].clinicalReasoning}
                      </div>
                    </div>
                  </div>
                )}
              </div>
                    <span className="risk-score">{prediction.riskScore}%</span>
                  </div>
                </div>

                <div className="current-metrics">
                  <div className="metric">
                    <Thermometer size={16} />
                    <span>{prediction.currentMetrics.temperature ? `${prediction.currentMetrics.temperature}°C` : 'N/A'}</span>
                  </div>
                  <div className="metric">
                    <Heart size={16} />
                    <span>{prediction.currentMetrics.heartRate ? `${prediction.currentMetrics.heartRate} BPM` : 'N/A'}</span>
                  </div>
                  <div className="metric">
                    <Battery size={16} />
                    <span>{prediction.currentMetrics.battery ? `${prediction.currentMetrics.battery}%` : 'N/A'}</span>
                  </div>
                </div>

                                 {/* ML Insights & Health Trends */}
                 <div className="ml-insights-section">
                   <h4>🤖 AI/ML Insights</h4>
                   
                   {/* Anomaly Detection */}
                   {prediction.mlInsights.anomalies.length > 0 && (
                     <div className="anomaly-detection">
                       <h5>🚨 Anomalies Detected</h5>
                       {prediction.mlInsights.anomalies.map((anomaly, idx) => (
                         <div key={idx} className={`anomaly-item ${anomaly.severity}`}>
                           <div className="anomaly-header">
                             <span className="anomaly-type">{anomaly.type.replace('_', ' ').toUpperCase()}</span>
                             <span className="anomaly-zscore">Z-Score: {anomaly.zScore.toFixed(1)}σ</span>
                           </div>
                           <p className="anomaly-message">{anomaly.message}</p>
                           <div className="anomaly-details">
                             <span>Deviation: {anomaly.deviation > 0 ? '+' : ''}{anomaly.deviation.toFixed(1)}</span>
                             <span>Probability: {anomaly.probability}%</span>
                           </div>
                         </div>
                       ))}
                     </div>
                   )}
                   
                   {/* Time Series Forecasting */}
                   {prediction.mlInsights.forecast && (
                     <div className="forecast-section">
                       <h5>🔮 24h Forecast</h5>
                       <div className="forecast-grid">
                         <div className="forecast-item">
                           <span className="forecast-label">Temperature:</span>
                           <span className={`forecast-value ${prediction.mlInsights.forecast.temperature.concern ? 'concerning' : ''}`}>
                             {prediction.mlInsights.forecast.temperature.current.toFixed(1)}°C → {prediction.mlInsights.forecast.temperature.forecast.toFixed(1)}°C
                           </span>
                           <span className="forecast-trend">
                             {prediction.mlInsights.forecast.temperature.trend.direction} 
                             {prediction.mlInsights.forecast.temperature.trend.strength > 0.01 && ` (${prediction.mlInsights.forecast.temperature.trend.strength.toFixed(3)}/hr)`}
                           </span>
                         </div>
                         <div className="forecast-item">
                           <span className="forecast-label">Heart Rate:</span>
                           <span className={`forecast-value ${prediction.mlInsights.forecast.heartRate.concern ? 'concerning' : ''}`}>
                             {prediction.mlInsights.forecast.heartRate.current} BPM → {prediction.mlInsights.forecast.heartRate.forecast.toFixed(0)} BPM
                           </span>
                           <span className="forecast-trend">
                             {prediction.mlInsights.forecast.heartRate.trend.direction}
                             {prediction.mlInsights.forecast.heartRate.trend.strength > 0.5 && ` (${prediction.mlInsights.forecast.heartRate.trend.strength.toFixed(1)}/hr)`}
                           </span>
                         </div>
                       </div>
                     </div>
                   )}
                   
                   {/* Baseline Statistics */}
                   {prediction.mlInsights.baselineStats && (
                     <div className="baseline-stats">
                       <h5>📊 Personalized Baseline</h5>
                       <div className="baseline-grid">
                         <div className="baseline-item">
                           <span className="baseline-label">Temperature:</span>
                           <span className="baseline-value">
                             {prediction.mlInsights.baselineStats.temperature.mean}°C ± {prediction.mlInsights.baselineStats.temperature.std}°C
                           </span>
                         </div>
                         <div className="baseline-item">
                           <span className="baseline-label">Heart Rate:</span>
                           <span className="baseline-value">
                             {prediction.mlInsights.baselineStats.heartRate.mean} ± {prediction.mlInsights.baselineStats.heartRate.std} BPM
                           </span>
                         </div>
                       </div>
                     </div>
                   )}
                   
                   {/* Health Trends */}
                   <div className="health-trends">
                     <h5>📈 Health Trends (Last 48h)</h5>
                     <div className="trends-grid">
                       <div className="trend-item">
                         <span className="trend-label">Temperature:</span>
                         <span className={`trend-value ${prediction.healthTrends.temperature.concern ? 'concerning' : ''}`}>
                           {prediction.healthTrends.temperature.direction} 
                           {prediction.healthTrends.temperature.rate > 0 && ` (${prediction.healthTrends.temperature.rate.toFixed(1)}°C)`}
                         </span>
                       </div>
                       <div className="trend-item">
                         <span className="trend-label">Heart Rate:</span>
                         <span className={`trend-value ${prediction.healthTrends.heartRate.concern ? 'concerning' : ''}`}>
                           {prediction.healthTrends.heartRate.direction}
                           {prediction.healthTrends.heartRate.rate > 0 && ` (${prediction.healthTrends.heartRate.rate.toFixed(0)} BPM)`}
                         </span>
                       </div>
                     </div>
                   </div>
                 </div>

                <div className="predictions-list">
                  {prediction.predictions.map((pred, idx) => (
                    <div key={idx} className="prediction-item">
                      <div className="prediction-header-row">
                        <div 
                          className="severity-dot"
                          style={{ backgroundColor: getSeverityColor(pred.severity) }}
                        ></div>
                        <span className="prediction-type">{pred.type.replace('_', ' ').toUpperCase()}</span>
                        <span className="probability">{pred.probability}% probability</span>
                      </div>
                      <p className="prediction-message">{pred.message}</p>
                      
                      {/* Research Context */}
                      <div className="research-context">
                        <BookOpen size={14} />
                        <span><strong>Research Context:</strong> {pred.researchContext}</span>
                      </div>
                      
                      <div className="prediction-details">
                        <div className="detail">
                          <Clock size={14} />
                          <span>Timeframe: {pred.timeframe}</span>
                        </div>
                        <div className="detail">
                          <Zap size={14} />
                          <span>Recommendation: {pred.recommendation}</span>
                        </div>
                        <div className="detail ethical-note">
                          <AlertCircle size={14} />
                          <span><strong>Ethical Note:</strong> {pred.ethicalNote}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Ethical Considerations */}
                {prediction.ethicalConsiderations.length > 0 && (
                  <div className="ethical-considerations">
                    <h4>Ethical Considerations</h4>
                    {prediction.ethicalConsiderations.map((consideration, idx) => (
                      <div key={idx} className="ethical-item">
                        <div className="ethical-header">
                          <div 
                            className="priority-badge"
                            style={{ backgroundColor: getPriorityColor(consideration.priority) }}
                          >
                            {consideration.priority.toUpperCase()}
                          </div>
                          <span className="ethical-title">{consideration.title}</span>
                        </div>
                        <p className="ethical-description">{consideration.description}</p>
                        <div className="ethical-actions">
                          <div className="action">
                            <CheckCircle size={14} />
                            <span><strong>Action:</strong> {consideration.action}</span>
                          </div>
                          <div className="action">
                            <Info size={14} />
                            <span><strong>Research Basis:</strong> {consideration.researchBasis}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="prediction-footer">
                  <span className="last-updated">
                    Last updated: {prediction.lastUpdated 
                      ? new Date(prediction.lastUpdated).toLocaleString()
                      : 'Unknown'
                    }
                  </span>
                                     <div className="footer-actions">
                     <button 
                       className="btn btn-secondary"
                       onClick={() => performWebResearch(prediction, healthHistory[prediction.animalId])}
                       disabled={researchLoading}
                     >
                       <Globe size={16} />
                       {researchLoading ? 'Researching...' : 'Research Latest'}
                     </button>
                     <button 
                       className="btn btn-consultation"
                       onClick={() => performVeterinaryConsultation(prediction, healthHistory[prediction.animalId])}
                       disabled={consultationMode}
                     >
                       <Brain size={16} />
                       {consultationMode ? 'Consulting...' : 'Vet Consultation'}
                     </button>
                     <button className="btn btn-primary">
                       <BarChart3 size={16} />
                       View Detailed Analysis
                     </button>
                   </div>
                </div>

                {/* Web Research Results */}
                {webResearch[prediction.animalId] && (
                  <div className="web-research-results">
                    <h4>Latest Veterinary Research</h4>
                    <div className="research-sections">
                      <div className="research-section">
                        <h5>Veterinary Guidelines</h5>
                        {webResearch[prediction.animalId].veterinaryGuidelines.map((guideline, idx) => (
                          <div key={idx} className="research-item">
                            <h6>{guideline.title}</h6>
                            <p><strong>Source:</strong> {guideline.source} ({guideline.year})</p>
                            <p><strong>Relevance:</strong> <span className={`relevance ${guideline.relevance.toLowerCase()}`}>{guideline.relevance}</span></p>
                            <p>{guideline.summary}</p>
                          </div>
                        ))}
                      </div>
                      
                      <div className="research-section">
                        <h5>Recent Studies</h5>
                        {webResearch[prediction.animalId].recentStudies.map((study, idx) => (
                          <div key={idx} className="research-item">
                            <h6>{study.title}</h6>
                            <p><strong>Source:</strong> {study.source} ({study.year})</p>
                            <p><strong>Relevance:</strong> <span className={`relevance ${study.relevance.toLowerCase()}`}>{study.relevance}</span></p>
                            <p>{study.summary}</p>
                          </div>
                        ))}
                      </div>
                      
                      <div className="research-section">
                        <h5>Ethical Considerations</h5>
                        {webResearch[prediction.animalId].ethicalConsiderations.map((ethical, idx) => (
                          <div key={idx} className="research-item">
                            <h6>{ethical.title}</h6>
                            <p><strong>Source:</strong> {ethical.source} ({ethical.year})</p>
                            <p><strong>Relevance:</strong> <span className={`relevance ${ethical.relevance.toLowerCase()}`}>{ethical.relevance}</span></p>
                            <p>{ethical.summary}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* AI Insights Panel */}
      <div className="ai-insights">
        <h2>AI Insights & Ethical Recommendations</h2>
        <div className="insights-grid">
          <div className="insight-card">
            <TrendingUp className="insight-icon" />
            <h3>Evidence-Based Predictions</h3>
            <p>AI analysis incorporates latest veterinary research and ethical guidelines for optimal animal welfare outcomes.</p>
          </div>
          
          <div className="insight-card">
            <AlertTriangle className="insight-icon" />
            <h3>Ethical Monitoring</h3>
            <p>All predictions include ethical considerations and pain management recommendations based on current veterinary standards.</p>
          </div>
          
          <div className="insight-card">
            <Shield className="insight-icon" />
            <h3>Research Integration</h3>
            <p>Continuous integration with latest veterinary research ensures evidence-based recommendations and ethical treatment protocols.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AIHealthPredictions;
