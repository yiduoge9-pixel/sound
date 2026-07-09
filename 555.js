// Based on Weiss (2022) "Embodied Algorithmic Optimization" critical implementation

let currentEmotion = null;
let particles = [];
let moodHistory = [];
let dataPoints = 1;
let startTime;
let algorithmRating = "";
let currentAdvice = "";
let optimizationLog = [];
let lastDataUpdate = 0;
let dataUpdateInterval = 3000; // Update data every 3 seconds

// ====== Audio Control (Happy: Toggle + Pause) ======
let audioHappy1, audioHappy2, audioSad, audioAngry, audioAnxious;
let happyToggle = false; // false -> next play happy1；true -> next play happy2

function bindAudioElements() {
  audioHappy1 = document.getElementById('audioHappy1');
  audioHappy2 = document.getElementById('audioHappy2');
  audioSad = document.getElementById('audioSad');
  audioAngry = document.getElementById('audioAngry');
  audioAnxious = document.getElementById('audioAnxious');
}

function stopAllAudio() {
  const list = [audioHappy1, audioHappy2, audioSad, audioAngry, audioAnxious];
  list.forEach(a => {
    if (!a) return;
    a.pause();
    a.currentTime = 0;
  });
}

//Other moods: Pause the same audio again; switching moods will stop other audio from playing.
function toggleSingleAudio(audio) {
  if (!audio) return;

  if (!audio.paused) {
    audio.pause();
    return;
  }

  stopAllAudio();
  audio.currentTime = 0;
  audio.play();
}

function toggleHappyAudio() {
  if (!audioHappy1 || !audioHappy2) return;

  // If happy1 or happy2 is playing: click again to pause (without switching).
  if (!audioHappy1.paused) {
    audioHappy1.pause();
    return;
  }
  if (!audioHappy2.paused) {
    audioHappy2.pause()
    return;
  }

  //Neither was playing: This time I clicked start playing and switched between them.
  const next = happyToggle ? audioHappy2 : audioHappy1;

  stopAllAudio(); 
  next.currentTime = 0;
  next.play();

  // The scrolling only occurs when "playing begins," so pausing won't cause it to skip.
  happyToggle = !happyToggle;
}

function setBackground(emotion) {
  document.body.className = '';
  document.body.classList.add(emotion + '-bg');
}

// Let the following explanation only display the current emotion and synchronize it with the animation.
function updateEmotionDescription(emotion) {
  const desc = document.getElementById('emotionDescription');
  if (!desc) return;

  // delete active
  const paragraphs = desc.querySelectorAll('p');
  paragraphs.forEach(p => p.classList.remove('active'));

  // close placeholder
  const placeholder = desc.querySelector('.placeholder');
  if (placeholder) placeholder.style.display = 'none';

  // Open the line corresponding to the current emotion.
  const current = desc.querySelector(`p[data-emotion="${emotion}"]`);
  if (current) current.classList.add('active');
}


function handleEmotionClick(emotion) {
 
  if (emotion === 'happy') toggleHappyAudio();
  else if (emotion === 'sad') toggleSingleAudio(audioSad);
  else if (emotion === 'angry') toggleSingleAudio(audioAngry);
  else if (emotion === 'anxious') toggleSingleAudio(audioAnxious);

  // background change
  setBackground(emotion);

  // p5 motion system
  setEmotion(emotion);

  // Text descriptions switch synchronously
  updateEmotionDescription(emotion);
}

function setup() {
  let canvas = createCanvas(600, 400);
  canvas.parent('p5-canvas');
  background(240);
  textAlign(CENTER, CENTER);
  textSize(14);
  text("Waiting for emotional input...", width / 2, height / 2);

  startTime = millis();

  // connect music
  bindAudioElements();

  // conect button
  const happyBtn = document.getElementById('happy');
  const sadBtn = document.getElementById('sad');
  const angryBtn = document.getElementById('angry');
  const anxiousBtn = document.getElementById('anxious');

  if (happyBtn) happyBtn.addEventListener('click', () => handleEmotionClick('happy'));
  if (sadBtn) sadBtn.addEventListener('click', () => handleEmotionClick('sad'));
  if (angryBtn) angryBtn.addEventListener('click', () => handleEmotionClick('angry'));
  if (anxiousBtn) anxiousBtn.addEventListener('click', () => handleEmotionClick('anxious'));

  // Add canvas click event (particle effects)
  canvas.mousePressed(createParticles);

  // Initial log
  addToLog("System Startup", "Emotional Algorithm Optimizer has been initialized");
}

function draw() {
  background(240);

  if (currentEmotion === null) {
    drawWaitingInterface();
  } else {
    drawAlgorithmAnalysis();

    if (currentEmotion === 'happy') {
      drawHappy();
      algorithmRating = "✓ Emotional State: Positive - Meets Social Standards";
    } else if (currentEmotion === 'sad') {
      drawSad();
      algorithmRating = "⚠ Emotional State: Negative - Optimization Recommended";
    } else if (currentEmotion === 'angry') {
      drawAngry();
      algorithmRating = "✗ Emotional State: Dangerous - Immediate Intervention Required";
    } else if (currentEmotion === 'anxious') {
      drawAnxious();
      algorithmRating = "⚠ Emotional State: Unstable - Continuous Monitoring";
    }

    updateParticles();
    currentAdvice = provideAlgorithmicAdvice();
  }

  updateStatistics();
  simulateDataCollection();
  updateAlgorithmOutput();
}

function drawWaitingInterface() {
  fill(100);
  textSize(16);
  text("Emotional Algorithm Optimization System", width/2, height/2 - 40);
  textSize(12);
  text("Please select emotional state to begin algorithm analysis", width/2, height/2 - 20);

  // Draw scanning animation
  let scanY = (frameCount * 2) % height;
  stroke(0, 150, 255, 100);
  strokeWeight(2);
  line(0, scanY, width, scanY);

  // Show system running status
  fill(80);
  textSize(10);
  text(`System Running: ${floor((millis() - startTime) / 1000)}s | Ready`, width/2, height/2 + 20);

  // Simulate system activity points
  for(let i = 0; i < 3; i++) {
    let x = width/2 - 20 + i * 15;
    let alpha = sin(frameCount * 0.1 + i) * 127 + 128;
    fill(0, 150, 255, alpha);
    ellipse(x, height/2 + 40, 4, 4);
  }
}

function drawAlgorithmAnalysis() {
  // Draw data flow background
  drawDataFlowBackground();

  // Draw algorithm monitoring interface
  fill(50);
  noStroke();
  textSize(10);
  text("Real-time Emotional Data Analysis...", width/2, 20);

  // Draw data collection indicator
  drawDataCollectionIndicator();
}

function drawDataFlowBackground() {
  // Simulate data flow animation
  for(let i = 0; i < 20; i++) {
    let x = (frameCount * 1 + i * 30) % (width + 100) - 50;
    stroke(200, 200, 255, 50);
    strokeWeight(1);
    line(x, 0, x, height);
  }
}


function drawDataCollectionIndicator() {
  
  let pulse = sin(frameCount * 0.1) * 8 + 15;

  
  fill(255, 50, 50, 150 + sin(frameCount * 0.2) * 50);
  noStroke();
  ellipse(30, 30, pulse, pulse);

  for(let i = 0; i < 3; i++) {
    let dotX = 15 + (frameCount * 0.5 + i * 8) % 30;
    fill(255, 0, 0, 100);
    ellipse(dotX, 30, 2, 2);
  }
}

function setEmotion(emotion) {
  currentEmotion = emotion;
  background(240);

  // Simulate data collection (reflecting Weiss's algorithmic optimization concept)
  let emotionData = {
    emotion: emotion,
    timestamp: new Date(),
    intensity: random(0.5, 1.0).toFixed(2),
    algorithmScore: calculateAlgorithmScore(emotion),
    optimizationRequired: emotion === 'sad' || emotion === 'angry' || emotion === 'anxious'
  };

  moodHistory.push(emotionData);
  dataPoints++;

  // Add initial system data point log
  if (dataPoints === 2) {
    addToLog("Data System", "User interaction data stream activated");
    addToLog("Monitoring", "Started real-time emotional data analysis");
  }

  // Add log
  addToLog("Emotional Input", `Detected ${emotion} emotion | Intensity: ${emotionData.intensity} | Algorithm Score: ${emotionData.algorithmScore}`);

  // If "negative" emotion, add optimization log
  if (emotionData.optimizationRequired) {
    addToLog("Optimization Suggestion", generateOptimizationLog(emotion));
  }
}

function calculateAlgorithmScore(emotion) {
  // Simulate algorithm "scoring" of emotions (critiquing algorithmic optimization)
  const scores = {
    'happy': 'A+ (92/100)',
    'sad': 'C- (68/100)',
    'angry': 'D (55/100)',
    'anxious': 'C (72/100)'
  };
  return scores[emotion] || 'N/A';
}

function generateOptimizationLog(emotion) {
  const optimizations = {
    'sad': "Activated emotion enhancement protocol: Recommended social interaction, music therapy",
    'angry': "Activated calmness protocol: Recommended deep breathing, temporary isolation",
    'anxious': "Activated stability protocol: Recommended meditation, reduced stimulus input"
  };
  return optimizations[emotion] || "Emotional state stable, no optimization needed";
}

function addToLog(type, message) {
  const timestamp = new Date().toLocaleTimeString();
  optimizationLog.push({ type, message, timestamp });

  
  let logElement = document.getElementById('optimizationLog');
  if (!logElement) {
    return; 
  }

  let logEntry = document.createElement('div');
  logEntry.className = 'log-entry';
  logEntry.innerHTML = `<span class="timestamp">[${timestamp}]</span> ${type}: ${message}`;
  logElement.appendChild(logEntry);

  // Limit log count
  if (optimizationLog.length > 8) {
    optimizationLog.shift();
    logElement.removeChild(logElement.firstChild);
  }

  // Auto scroll to bottom
  logElement.scrollTop = logElement.scrollHeight;
}

function provideAlgorithmicAdvice() {
  if (!currentEmotion) return "";

  const recommendations = {
    'happy': "✓ Excellent state! Continue current emotional pattern",
    'sad': "💡 Optimization suggestion: Engage in social activities (Algorithm recommends: 15-minute outdoor walk)",
    'angry': "🚨 Urgent optimization: Execute calmness procedure (Algorithm recommends: 4-7-8 breathing method)",
    'anxious': "⚠️ Monitoring suggestion: Reduce stimulus input (Algorithm recommends: 10-minute meditation)"
  };

  return recommendations[currentEmotion] || "Analyzing...";
}

function updateAlgorithmOutput() {
 
  let ratingElement = document.getElementById('algorithmRating');
  if (ratingElement) ratingElement.innerHTML = algorithmRating;

  let adviceElement = document.getElementById('currentAdvice');
  if (adviceElement) adviceElement.innerHTML = currentAdvice;
}

function updateStatistics() {
  // Update data points display
  let dataPointsElement = document.getElementById('dataPoints');
  if (dataPointsElement) dataPointsElement.innerHTML = dataPoints;

  // Update analysis duration
  let analysisTimeElement = document.getElementById('analysisTime');
  if (analysisTimeElement) {
    let elapsed = Math.floor((millis() - startTime) / 1000);
    analysisTimeElement.innerHTML = elapsed + "s";
  }

  // Update suggestions count
  let suggestionsElement = document.getElementById('suggestionsCount');
  if (suggestionsElement) {
    let suggestionCount = moodHistory.filter(m => m.optimizationRequired).length;
    suggestionsElement.innerHTML = suggestionCount;
  }
}

function simulateDataCollection() {
  // Automatically add a data point every 3 seconds, simulating background data collection
  let currentTime = millis();
  if (currentTime - lastDataUpdate > dataUpdateInterval && dataPoints > 0) {
    dataPoints++;
    lastDataUpdate = currentTime;

    // Randomly simulate some data activity
    if (random() < 0.3) { // 30% chance to trigger optimization suggestion
      let suggestionsElement = document.getElementById('suggestionsCount');
      if (suggestionsElement) {
        let currentCount = parseInt(suggestionsElement.innerHTML);
        suggestionsElement.innerHTML = currentCount + 1;
      }

      addToLog("Data Monitoring", "Detected emotional fluctuations, generating new optimization suggestions");
    }

    // Occasionally add system logs
    if (random() < 0.2) {
      const systemMessages = [
        "Data flow analysis in progress...",
        "Emotional pattern recognition running",
        "Algorithm optimization process continuing",
        "Biometric data synchronization",
        "Neural network emotional analysis in progress",
        "Behavioral pattern data collection"
      ];
      addToLog("System", systemMessages[floor(random(systemMessages.length))]);
    }
  }
}

// Particle system functions
function createParticles() {
  for (let i = 0; i < 10; i++) {
    particles.push({
      x: mouseX,
      y: mouseY,
      vx: random(-2, 2),
      vy: random(-2, 2),
      life: 255,
      color: getParticleColor()
    });
  }
}

function getParticleColor() {
  if (currentEmotion === 'happy') return [255, 255, 0, 100];
  if (currentEmotion === 'sad') return [0, 0, 255, 100];
  if (currentEmotion === 'angry') return [255, 0, 0, 100];
  if (currentEmotion === 'anxious') return [150, 0, 150, 100];
  return [255, 255, 255, 100];
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life -= 3;

    fill(p.color[0], p.color[1], p.color[2], p.life);
    noStroke();
    ellipse(p.x, p.y, 8, 8);

    if (p.life <= 0) {
      particles.splice(i, 1);
    }
  }
}

// Original visualization functions
function drawHappy() {
  fill(255, 255, 0, 50);
  noStroke();
  for (let i = 0; i < 5; i++) {
    ellipse(random(width), random(height), 50, 50);
  }

  stroke(0, 150, 0);
  strokeWeight(4);
  let centerX = width / 2;
  let centerY = height / 2;
  line(centerX, centerY + 20, centerX, centerY - 30);
  line(centerX, centerY - 30, centerX - 10, centerY - 20);
  line(centerX, centerY - 30, centerX + 10, centerY - 20);
}

function drawSad() {
  fill(0, 0, 255, 100);
  noStroke();
  for (let i = 0; i < 10; i++) {
    let y = (frameCount * 2 + i * 40) % (height + 100);
    drawTeardrop(width / 2 + i * 20 - 90, y - 50, 10);
  }
}

function drawTeardrop(x, y, size) {
  beginShape();
  vertex(x, y - size * 2);
  bezierVertex(x - size, y - size, x - size, y + size, x, y + size * 1.5);
  bezierVertex(x + size, y + size, x + size, y - size, x, y - size * 2);
  endShape(CLOSE);
}

function drawAngry() {
  fill(255, 0, 0, 150);
  noStroke();
  let shakeX = random(-3, 3);
  let shakeY = random(-3, 3);
  let centerX = width / 2 + shakeX;
  let centerY = height / 2 + shakeY;
  triangle(
    centerX - 30, centerY - 20,
    centerX + 30, centerY - 20,
    centerX, centerY + 40
  );
}

function drawAnxious() {
  noFill();
  stroke(150, 0, 150, 100);
  strokeWeight(2);
  for (let i = 0; i < 20; i++) {
    let x = random(width);
    let y = random(height);
    line(x, y, x + random(-10, 10), y + random(-10, 10));
  }
}
