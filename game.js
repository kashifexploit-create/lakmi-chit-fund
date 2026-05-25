/**
 * game.js - Core Aviator Engine & Flight Loop
 * Handles flight calculations, canvas animations, sound synthesis, fake online bets, and coin algorithms.
 */

const Game = {
  // Canvas Elements
  canvas: null,
  ctx: null,
  animationFrameId: null,

  // Game configuration
  countdownDuration: 5000, // 5 seconds countdown
  fps: 60,
  
  // Game States: "COUNTDOWN", "FLYING", "CRASHED"
  state: "COUNTDOWN",
  countdownStartTime: 0,
  flightStartTime: 0,
  crashMultiplier: 1.0,
  currentMultiplier: 1.0,
  
  // Flight physics
  planeX: 50,
  planeY: 400,
  planeTargetX: 50,
  planeTargetY: 400,
  trailPoints: [],
  stars: [],
  explosions: [],

  // User Betting States
  activeCurrency: "gold", // "gold" or "plastic"
  betState: "NONE", // "NONE", "PLACED", "IN_ROUND", "CASHED_OUT"
  betAmount: 10,
  hasAutoCashout: false,
  autoCashoutLimit: 2.0,
  userPlacedBetThisRound: false,
  
  // Audio state
  soundEnabled: true,
  audioCtx: null,
  engineOscillator: null,
  engineGainNode: null,

  // Multiplier history list (last 15 crashes)
  crashHistory: [],

  // Fake multiplayer bets
  fakeBets: [],

  init() {
    this.canvas = document.getElementById("flight-canvas");
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext("2d");
    
    // Set fixed canvas rendering resolution
    this.canvas.width = 800;
    this.canvas.height = 400;

    // Load static starfield background
    this.initStars();

    // Load initial crash history
    this.loadCrashHistory();

    // Start Main Game Loop
    this.startNewRound();
    this.animate();
  },

  initStars() {
    this.stars = [];
    for (let i = 0; i < 60; i++) {
      this.stars.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * (this.canvas.height - 50),
        size: Math.random() * 2,
        speed: Math.random() * 1.5 + 0.5
      });
    }
  },

  loadCrashHistory() {
    // Generate initial history to populate top bar
    this.crashHistory = [1.32, 2.54, 1.05, 1.88, 10.45, 1.15, 3.12, 1.02, 5.40, 1.45];
    this.renderCrashHistory();
  },

  renderCrashHistory() {
    const row = document.getElementById("multiplier-history-row");
    if (!row) return;
    row.innerHTML = "";
    
    // Take last 15 elements
    const history = this.crashHistory.slice(-15).reverse();
    history.forEach(mult => {
      const chip = document.createElement("div");
      chip.className = "hist-chip";
      if (mult < 1.5) {
        chip.classList.add("low");
      } else if (mult < 10) {
        chip.classList.add("mid");
      } else {
        chip.classList.add("high");
      }
      chip.textContent = mult.toFixed(2) + "x";
      row.appendChild(chip);
    });
  },

  // Calculate target crash multiplier based on user's coins and algorithms
  calculateCrashPoint() {
    const user = Auth.getCurrentUser();
    if (!user) return 1.0;

    if (this.activeCurrency === "gold") {
      // Gold Currency Rigged Progression
      const rounds = user.goldRoundsPlayed || 0;
      let crashPoint = 1.0;

      if (rounds >= 0 && rounds < 3) {
        // First 3 rounds: High Win rate
        crashPoint = Math.random() * 5.0 + 3.0; // 3.00x - 8.00x
      } else if (rounds >= 3 && rounds < 6) {
        // Next 3 rounds: Losses (crashing early)
        crashPoint = Math.random() * 0.08 + 1.00; // 1.00x - 1.08x
      } else if (rounds >= 6 && rounds < 11) {
        // Next 5 rounds: Wins
        crashPoint = Math.random() * 4.5 + 2.5; // 2.50x - 7.00x
      } else if (rounds >= 11 && rounds < 18) {
        // Next 7 rounds: Losses
        crashPoint = Math.random() * 0.08 + 1.00; // 1.00x - 1.08x
      } else if (rounds >= 18 && rounds < 20) {
        // Next 2 rounds: Wins
        crashPoint = Math.random() * 3.0 + 2.0; // 2.00x - 5.00x
      } else {
        // Post 20 rounds: 10 games block -> 8 losses (80%), 2 wins (20%)
        const roll = Math.random();
        if (roll < 0.8) {
          // Loss
          crashPoint = Math.random() * 0.15 + 1.00; // 1.00x - 1.15x
        } else {
          // Win
          crashPoint = Math.random() * 6.0 + 2.0; // 2.00x - 8.00x
        }
      }

      // Increment total rounds played
      Auth.updateCurrentUser({ goldRoundsPlayed: rounds + 1 });
      return parseFloat(crashPoint.toFixed(2));

    } else {
      // Plastic Currency: Practice mode with 75% win rate in 10 games
      const roll = Math.random();
      let crashPoint = 1.0;
      if (roll < 0.75) {
        // Win rate high
        crashPoint = Math.random() * 12.0 + 1.8; // 1.80x - 13.80x
      } else {
        // Loss
        crashPoint = Math.random() * 0.12 + 1.00; // 1.00x - 1.12x
      }
      return parseFloat(crashPoint.toFixed(2));
    }
  },

  startNewRound() {
    this.state = "COUNTDOWN";
    this.countdownStartTime = Date.now();
    this.currentMultiplier = 1.0;
    this.trailPoints = [];
    this.explosions = [];
    
    // Auto-refund or setup state
    if (this.betState === "PLACED") {
      this.betState = "IN_ROUND";
      this.userPlacedBetThisRound = true;
    } else {
      this.betState = "NONE";
      this.userPlacedBetThisRound = false;
    }

    // Determine crash point
    this.crashMultiplier = this.calculateCrashPoint();
    console.log(`[Engine] Calculated Crash Multiplier for next round: ${this.crashMultiplier}x`);

    // Reset plane physics positions
    this.planeX = 50;
    this.planeY = 320;
    this.planeTargetX = 50;
    this.planeTargetY = 320;

    // Generate simulated bets for multiplayer immersion
    this.generateFakeBets();

    // Trigger mascot reaction to countdown
    if (window.Mascot) {
      window.Mascot.say("Next flight taking off soon! Place your bets! 🛫", "IDLE");
    }

    // Update UI elements
    const statusText = document.getElementById("game-status-text");
    if (statusText) statusText.textContent = "WAITING FOR NEXT ROUND";
    
    const ticker = document.getElementById("multiplier-ticker");
    if (ticker) {
      ticker.classList.remove("crash-flash");
      ticker.textContent = "1.00x";
      ticker.classList.add("hidden");
    }

    const countdownBar = document.getElementById("countdown-container");
    if (countdownBar) countdownBar.classList.remove("hidden");

    this.playCountdownSound();
  },

  launchFlight() {
    this.state = "FLYING";
    this.flightStartTime = Date.now();
    
    const countdownBar = document.getElementById("countdown-container");
    if (countdownBar) countdownBar.classList.add("hidden");

    const statusText = document.getElementById("game-status-text");
    if (statusText) statusText.textContent = "";

    const ticker = document.getElementById("multiplier-ticker");
    if (ticker) ticker.classList.remove("hidden");

    // Play engine takeoff sound
    this.playTakeoffSound();
    this.startEngineDrone();

    if (window.Mascot) {
      window.Mascot.say("We are off! Keep your eyes on the multiplier! 🚀", "TAKE_OFF");
    }

    // Trigger update on betting action button
    if (window.UI) {
      window.UI.updateBetActionButton();
    }
  },

  triggerCrash() {
    this.state = "CRASHED";
    this.stopEngineDrone();
    this.playExplosionSound();

    const ticker = document.getElementById("multiplier-ticker");
    if (ticker) {
      ticker.textContent = `${this.currentMultiplier.toFixed(2)}x`;
      ticker.classList.add("crash-flash");
    }

    const statusText = document.getElementById("game-status-text");
    if (statusText) {
      statusText.innerHTML = `<span style="color: var(--accent-red); font-weight: 900;">FLEW AWAY at ${this.currentMultiplier.toFixed(2)}x</span>`;
    }

    // Process user loss if still in play
    if (this.betState === "IN_ROUND") {
      this.betState = "NONE";
      
      // Update UI Toast
      if (window.UI) {
        window.UI.showToast(`Lost ${this.betAmount} ${this.activeCurrency} coins!`, "error");
      }

      if (window.Mascot) {
        window.Mascot.say("Oh no! The plane flew away! We'll get 'em next time. 💥", "LOSE");
      }
      
      // Save loss record
      this.recordUserBet(this.betAmount, this.currentMultiplier, false);
    } else if (this.betState === "CASHED_OUT") {
      // User already won before crash
      if (window.Mascot) {
        window.Mascot.say("Wow, perfect cashout timing! Outstanding! 🏆", "WIN");
      }
    } else {
      if (window.Mascot) {
        window.Mascot.say("The plane crashed. Get ready for the next round!", "IDLE");
      }
    }

    // Add particle explosion at plane coordinates
    this.spawnExplosion(this.planeX, this.planeY);

    // Save to global history
    this.crashHistory.push(this.currentMultiplier);
    this.renderCrashHistory();

    // Trigger UI updates
    if (window.UI) {
      window.UI.updateBetActionButton();
      window.UI.updateFakeBetsList(true); // Mark all remaining fake players as crashed
    }

    // Wait 3 seconds, then start new round
    setTimeout(() => {
      this.startNewRound();
    }, 3000);
  },

  cashOut() {
    if (this.state !== "FLYING" || this.betState !== "IN_ROUND") return;

    this.betState = "CASHED_OUT";
    const winAmount = Math.floor(this.betAmount * this.currentMultiplier);
    
    // Play cashout chime
    this.playCashoutSound();

    const user = Auth.getCurrentUser();
    if (user) {
      if (this.activeCurrency === "gold") {
        const newBal = user.goldBalance + winAmount;
        Auth.updateCurrentUser({ goldBalance: newBal });
      } else {
        const newBal = user.plasticBalance + winAmount;
        Auth.updateCurrentUser({ plasticBalance: newBal });
      }
    }

    if (window.UI) {
      window.UI.showToast(`Cashed out at ${this.currentMultiplier.toFixed(2)}x! Won ${winAmount} coins! 🎉`, "success");
      window.UI.updateBalances();
      window.UI.updateBetActionButton();
    }

    if (window.Mascot) {
      window.Mascot.say(`Great win! You made +${winAmount} coins! 💰`, "WIN");
    }

    // Record user history
    this.recordUserBet(this.betAmount, this.currentMultiplier, true, winAmount);
  },

  recordUserBet(amount, multiplier, won, profit = 0) {
    const user = Auth.getCurrentUser();
    if (!user) return;

    const historyRecord = {
      timestamp: new Date().toLocaleTimeString(),
      currency: this.activeCurrency,
      betAmount: amount,
      multiplier: multiplier,
      won: won,
      payout: won ? profit : 0
    };

    const userHist = user.history || [];
    userHist.unshift(historyRecord);
    
    Auth.updateCurrentUser({ history: userHist.slice(0, 50) }); // keep last 50
    if (window.UI) {
      window.UI.renderMyHistory();
    }
  },

  // Synthesize game sounds via HTML5 Web Audio API
  getAudioContext() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    // Resume context if suspended (Chrome user interaction rules)
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  },

  playCountdownSound() {
    if (!this.soundEnabled) return;
    try {
      const ctx = this.getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, ctx.currentTime); // Low beep
      
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch (e) { console.warn("Audio fail", e); }
  },

  playTakeoffSound() {
    if (!this.soundEnabled) return;
    try {
      const ctx = this.getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "triangle";
      osc.frequency.setValueAtTime(200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 1.2);
      
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 1.2);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch (e) { console.warn(e); }
  },

  startEngineDrone() {
    if (!this.soundEnabled) return;
    try {
      const ctx = this.getAudioContext();
      this.engineOscillator = ctx.createOscillator();
      this.engineGainNode = ctx.createGain();
      
      this.engineOscillator.type = "sawtooth";
      this.engineOscillator.frequency.setValueAtTime(90, ctx.currentTime); // Low growl
      
      // Filter for smoother engine noise
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(150, ctx.currentTime);

      this.engineGainNode.gain.setValueAtTime(0.03, ctx.currentTime);
      
      this.engineOscillator.connect(filter);
      filter.connect(this.engineGainNode);
      this.engineGainNode.connect(ctx.destination);
      
      this.engineOscillator.start();
    } catch (e) { console.warn(e); }
  },

  updateEngineDronePitch(mult) {
    if (!this.soundEnabled || !this.engineOscillator) return;
    try {
      const ctx = this.getAudioContext();
      // Increase engine pitch slightly as multiplier climbs
      const targetFreq = 90 + Math.min(mult * 15, 200);
      this.engineOscillator.frequency.linearRampToValueAtTime(targetFreq, ctx.currentTime + 0.1);
    } catch (e) {}
  },

  stopEngineDrone() {
    if (this.engineOscillator) {
      try {
        this.engineOscillator.stop();
        this.engineOscillator.disconnect();
      } catch (e) {}
      this.engineOscillator = null;
    }
  },

  playCashoutSound() {
    if (!this.soundEnabled) return;
    try {
      const ctx = this.getAudioContext();
      
      // Beautiful chime (Arpeggio major chord)
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
        
        gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.4);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.08);
        osc.stop(ctx.currentTime + idx * 0.08 + 0.4);
      });
    } catch (e) {}
  },

  playExplosionSound() {
    if (!this.soundEnabled) return;
    try {
      const ctx = this.getAudioContext();
      
      // Noise buffer for explosion
      const bufferSize = ctx.sampleRate * 1.5;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1000, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(10, ctx.currentTime + 1.2);
      
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      
      noise.start();
      noise.stop(ctx.currentTime + 1.5);
    } catch (e) {}
  },

  // Fake multiplayer bet list generation
  generateFakeBets() {
    this.fakeBets = [];
    const firstNames = ["Arjun", "Neha", "Rahul", "Priya", "Aarav", "Ananya", "Amit", "Kiran", "Vijay", "Rohit", "Sneha", "Vikram", "Deepika", "Kabir", "Meera"];
    const lastInitials = ["K.", "S.", "M.", "A.", "P.", "R.", "G.", "J.", "V.", "C."];
    
    const count = Math.floor(Math.random() * 8) + 8; // 8-15 active bets
    for (let i = 0; i < count; i++) {
      const name = `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastInitials[Math.floor(Math.random() * lastInitials.length)]}`;
      const currency = Math.random() > 0.3 ? this.activeCurrency : (this.activeCurrency === "gold" ? "plastic" : "gold");
      const bet = currency === "gold" ? (Math.floor(Math.random() * 9) + 1) * 10 : (Math.floor(Math.random() * 15) + 5) * 50;
      
      // Decide if and when they cash out
      const cashoutMultiplier = Math.random() > 0.35 ? (Math.random() * (this.crashMultiplier - 1.05) + 1.05) : null;
      
      this.fakeBets.push({
        name,
        currency,
        bet,
        cashoutMultiplier: cashoutMultiplier ? parseFloat(cashoutMultiplier.toFixed(2)) : null,
        cashedOut: false
      });
    }

    if (window.UI) {
      window.UI.updateFakeBetsList();
    }
  },

  updateFakeBetsCashout(currentMult) {
    let listChanged = false;
    this.fakeBets.forEach(fb => {
      if (!fb.cashedOut && fb.cashoutMultiplier && currentMult >= fb.cashoutMultiplier) {
        fb.cashedOut = true;
        listChanged = true;
      }
    });

    if (listChanged && window.UI) {
      window.UI.updateFakeBetsList();
    }
  },

  // Canvas particle explosion on crash
  spawnExplosion(x, y) {
    this.explosions = [];
    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 2;
      this.explosions.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 4 + 2,
        color: i % 2 === 0 ? "var(--accent-red)" : (i % 3 === 0 ? "var(--accent-gold)" : "#ffae00"),
        alpha: 1,
        decay: Math.random() * 0.03 + 0.015
      });
    }
  },

  // Draw the customized retro aviation plane
  drawPlane(x, y) {
    this.ctx.save();
    this.ctx.translate(x, y);

    // Subtle propeller spin rotate
    const propSpin = (Date.now() / 20) % (Math.PI * 2);

    // Draw jet flame trail at left side
    if (this.state === "FLYING") {
      const gradient = this.ctx.createLinearGradient(-30, 0, -15, 0);
      gradient.addColorStop(0, "rgba(255, 59, 48, 0)");
      gradient.addColorStop(0.5, "rgba(255, 179, 0, 0.8)");
      gradient.addColorStop(1, "rgba(255, 59, 48, 0.9)");
      this.ctx.fillStyle = gradient;
      this.ctx.beginPath();
      this.ctx.moveTo(-15, -4);
      this.ctx.lineTo(-30 - Math.random() * 10, 0);
      this.ctx.lineTo(-15, 4);
      this.ctx.closePath();
      this.ctx.fill();
    }

    // Wings shadow / back wing
    this.ctx.fillStyle = "#8a0c0c";
    this.ctx.beginPath();
    this.ctx.moveTo(-8, -12);
    this.ctx.lineTo(-18, -25);
    this.ctx.lineTo(-10, -25);
    this.ctx.lineTo(2, -12);
    this.ctx.closePath();
    this.ctx.fill();

    // Fuselage / body (Metallic red cylinder)
    const bodyGrad = this.ctx.createLinearGradient(0, -10, 0, 10);
    bodyGrad.addColorStop(0, "#ff5252");
    bodyGrad.addColorStop(0.5, "#e01b1b");
    bodyGrad.addColorStop(1, "#8f0d0d");
    this.ctx.fillStyle = bodyGrad;
    this.ctx.beginPath();
    this.ctx.moveTo(-20, 0);
    this.ctx.quadraticCurveTo(-20, -10, -5, -10);
    this.ctx.lineTo(12, -7);
    this.ctx.quadraticCurveTo(22, 0, 22, 0);
    this.ctx.quadraticCurveTo(22, 0, 12, 7);
    this.ctx.lineTo(-5, 10);
    this.ctx.quadraticCurveTo(-20, 10, -20, 0);
    this.ctx.closePath();
    this.ctx.fill();

    // Tail fin (Rudder)
    this.ctx.fillStyle = "#e01b1b";
    this.ctx.beginPath();
    this.ctx.moveTo(-15, -7);
    this.ctx.lineTo(-24, -20);
    this.ctx.lineTo(-18, -20);
    this.ctx.lineTo(-8, -9);
    this.ctx.closePath();
    this.ctx.fill();
    // Yellow stripe on fin
    this.ctx.strokeStyle = "var(--accent-gold)";
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(-21, -20);
    this.ctx.lineTo(-14, -8);
    this.ctx.stroke();

    // Canopy (Cockpit windshield - Glass cyan gradient)
    const glassGrad = this.ctx.createLinearGradient(0, -8, 8, 0);
    glassGrad.addColorStop(0, "#80f1ff");
    glassGrad.addColorStop(1, "#00a2cc");
    this.ctx.fillStyle = glassGrad;
    this.ctx.beginPath();
    this.ctx.moveTo(0, -7);
    this.ctx.quadraticCurveTo(8, -7, 10, -2);
    this.ctx.lineTo(2, -2);
    this.ctx.closePath();
    this.ctx.fill();

    // Main Wings (Foreground)
    const wingGrad = this.ctx.createLinearGradient(0, 0, 0, 25);
    wingGrad.addColorStop(0, "#ff4444");
    wingGrad.addColorStop(1, "#ac0f0f");
    this.ctx.fillStyle = wingGrad;
    this.ctx.beginPath();
    this.ctx.moveTo(-4, 2);
    this.ctx.lineTo(-12, 23);
    this.ctx.lineTo(-2, 23);
    this.ctx.lineTo(8, 2);
    this.ctx.closePath();
    this.ctx.fill();

    // Front Nose Cap (Gold)
    this.ctx.fillStyle = "var(--accent-gold)";
    this.ctx.beginPath();
    this.ctx.arc(20, 0, 4, -Math.PI/2, Math.PI/2);
    this.ctx.fill();

    // Spin Propeller Blades
    this.ctx.save();
    this.ctx.translate(22, 0);
    this.ctx.rotate(propSpin);
    this.ctx.strokeStyle = "#eee";
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(0, -14);
    this.ctx.lineTo(0, 14);
    this.ctx.stroke();
    // Blade tips
    this.ctx.fillStyle = "var(--accent-gold)";
    this.ctx.beginPath();
    this.ctx.arc(0, -14, 2, 0, Math.PI * 2);
    this.ctx.arc(0, 14, 2, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    this.ctx.restore();
  },

  // Main Canvas Drawing Loop
  animate() {
    this.animationFrameId = requestAnimationFrame(() => this.animate());
    
    // Clear canvas
    this.ctx.fillStyle = "#06090e";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw background grid lines scrolling
    this.drawGrid();

    // Draw background flying stars
    this.drawStars();

    if (this.state === "COUNTDOWN") {
      const elapsed = Date.now() - this.countdownStartTime;
      const progress = Math.max(0, 1 - (elapsed / this.countdownDuration));
      
      // Update countdown bar
      const countdownBar = document.getElementById("countdown-progress");
      if (countdownBar) {
        countdownBar.style.width = (progress * 100) + "%";
      }

      if (elapsed >= this.countdownDuration) {
        this.launchFlight();
      }

      // Draw stationary plane at start pad
      this.drawPlane(80, 320);

    } else if (this.state === "FLYING") {
      const elapsed = (Date.now() - this.flightStartTime) / 1000;
      
      // Standard Aviator flight exponential curve growth
      // Ticker starts slow, speeds up
      this.currentMultiplier = 1.0 + 0.05 * Math.pow(elapsed, 1.45);
      
      // Check if auto-cashout is reached
      if (this.betState === "IN_ROUND" && this.hasAutoCashout && this.currentMultiplier >= this.autoCashoutLimit) {
        // Auto cash out triggers
        this.cashOut();
      }

      // Update fake player cashout behaviors
      this.updateFakeBetsCashout(this.currentMultiplier);

      // Update engine drone sound frequency
      this.updateEngineDronePitch(this.currentMultiplier);

      // Check for crash condition
      if (this.currentMultiplier >= this.crashMultiplier) {
        this.currentMultiplier = this.crashMultiplier;
        this.triggerCrash();
      } else {
        // Update multiplier text in UI
        const ticker = document.getElementById("multiplier-ticker");
        if (ticker) {
          ticker.textContent = this.currentMultiplier.toFixed(2) + "x";
          // Subtle shake if multiplier is very high (> 5.00x)
          if (this.currentMultiplier > 5.0) {
            ticker.style.scale = 1.0 + Math.sin(Date.now() / 50) * 0.02;
          } else {
            ticker.style.scale = 1.0;
          }
        }
      }

      // Physics: Map elapsed time to canvas coordinates
      // Y climbs up, X shifts right slightly, caps flight boundary
      this.planeX = 80 + Math.min(elapsed * 55, 550); 
      this.planeY = 320 - Math.min(Math.pow(elapsed, 1.3) * 20, 220);

      // Append trail points for canvas drawing
      this.trailPoints.push({ x: this.planeX, y: this.planeY });

      // Draw flight line trail
      this.drawFlightTrail();

      // Draw plane sprite
      this.drawPlane(this.planeX, this.planeY);

    } else if (this.state === "CRASHED") {
      // Draw static flight trail
      this.drawFlightTrail();

      // Draw explosion particles
      this.drawExplosions();
    }
  },

  drawGrid() {
    this.ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
    this.ctx.lineWidth = 1;

    // Moving grid offset based on flight state
    const elapsed = this.state === "FLYING" ? (Date.now() - this.flightStartTime) / 1000 : 0;
    const gridOffset = (elapsed * 120) % 80;

    // Vertical lines
    for (let x = -gridOffset; x < this.canvas.width; x += 80) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }

    // Horizontal lines
    const yGridOffset = (elapsed * 50) % 60;
    for (let y = yGridOffset; y < this.canvas.height; y += 60) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
      this.ctx.stroke();
    }

    // Bottom Land Border line
    this.ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(0, 340);
    this.ctx.lineTo(this.canvas.width, 340);
    this.ctx.stroke();
  },

  drawStars() {
    this.ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
    const flightSpeed = this.state === "FLYING" ? 6 : 0.5;

    this.stars.forEach(star => {
      // Scroll stars left
      star.x -= star.speed * flightSpeed;
      if (star.x < 0) {
        star.x = this.canvas.width;
        star.y = Math.random() * (this.canvas.height - 60);
      }
      this.ctx.beginPath();
      this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      this.ctx.fill();
    });
  },

  drawFlightTrail() {
    if (this.trailPoints.length < 2) return;

    this.ctx.save();
    // Shadow glow effect
    this.ctx.shadowBlur = 15;
    this.ctx.shadowColor = "rgba(255, 59, 48, 0.5)";

    const gradient = this.ctx.createLinearGradient(80, 320, this.planeX, this.planeY);
    gradient.addColorStop(0, "rgba(0, 122, 255, 0.3)"); // start cyan
    gradient.addColorStop(0.5, "rgba(255, 179, 0, 0.7)"); // gold mid
    gradient.addColorStop(1, "var(--accent-red)"); // red edge

    this.ctx.strokeStyle = gradient;
    this.ctx.lineWidth = 4.5;
    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";

    this.ctx.beginPath();
    this.ctx.moveTo(this.trailPoints[0].x, this.trailPoints[0].y);
    for (let i = 1; i < this.trailPoints.length; i++) {
      this.ctx.lineTo(this.trailPoints[i].x, this.trailPoints[i].y);
    }
    this.ctx.stroke();
    this.ctx.restore();
    
    // Draw path fill under plane
    this.ctx.fillStyle = "rgba(255, 59, 48, 0.05)";
    this.ctx.beginPath();
    this.ctx.moveTo(80, 340);
    for (let i = 0; i < this.trailPoints.length; i++) {
      this.ctx.lineTo(this.trailPoints[i].x, this.trailPoints[i].y);
    }
    this.ctx.lineTo(this.planeX, 340);
    this.ctx.closePath();
    this.ctx.fill();
  },

  drawExplosions() {
    this.explosions.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08; // gravity drop
      p.alpha -= p.decay;
      if (p.alpha < 0) p.alpha = 0;

      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = p.alpha;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fill();
    });
    this.ctx.globalAlpha = 1.0; // reset
  }
};
