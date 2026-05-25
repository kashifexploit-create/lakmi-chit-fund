/**
 * ui.js - User Interface Controller
 * Orchestrates event handlers, screen swapping, top-ups, inputs, and interactive mascot bubbles.
 */

// Global Mascot Controller
window.Mascot = {
  container: null,
  speech: null,

  init() {
    this.container = document.getElementById("mascot-display-container");
    this.speech = document.getElementById("mascot-speech");
    this.update("IDLE");
  },

  say(text, expression = "IDLE") {
    if (this.speech) {
      this.speech.textContent = text;
    }
    this.update(expression);
  },

  update(expression) {
    if (this.container) {
      this.container.innerHTML = Coins.getMascotSVG(expression, 130);
    }
    // Also draw on auth page if present
    const authMascot = document.getElementById("auth-mascot-container");
    if (authMascot && expression === "IDLE") {
      authMascot.innerHTML = Coins.getMascotSVG("TOP_UP", 100);
    }
  }
};

const UI = {
  activeTopupAmount: 200,
  activePaymentMethod: "upi",

  init() {
    // Check session
    this.checkSession();
    this.setupAuthForms();
    this.setupGameUI();
    this.setupMascot();
  },

  checkSession() {
    const authScreen = document.getElementById("auth-screen");
    const gameScreen = document.getElementById("game-screen");

    if (Auth.isLoggedIn()) {
      authScreen.classList.add("hidden");
      gameScreen.classList.remove("hidden");
      
      // Load user details
      const user = Auth.getCurrentUser();
      document.getElementById("user-display-phone").textContent = user.phone;
      
      // Load SVG Assets into place
      document.getElementById("gold-icon-wrapper").innerHTML = Coins.getGoldCoinSVG(28);
      document.getElementById("plastic-icon-wrapper").innerHTML = Coins.getPlasticCoinSVG(28);
      document.getElementById("modal-coin-stamp").innerHTML = Coins.getGoldCoinSVG(60);

      // Initialize game
      Game.init();
      this.updateBalances();
      this.renderMyHistory();
      
      // Post Welcome Toast
      this.showToast(`Logged in successfully! Welcome to AeroLuxe! ✈️`, "info");
    } else {
      authScreen.classList.remove("hidden");
      gameScreen.classList.add("hidden");
      
      // Add static mascot on login screen
      const authMascot = document.getElementById("auth-mascot-container");
      if (authMascot) {
        authMascot.innerHTML = Coins.getMascotSVG("TOP_UP", 100);
      }
    }
  },

  setupAuthForms() {
    const toLogin = document.getElementById("to-login");
    const toSignup = document.getElementById("to-signup");
    const signupForm = document.getElementById("signup-form");
    const loginForm = document.getElementById("login-form");

    toLogin.addEventListener("click", (e) => {
      e.preventDefault();
      signupForm.classList.add("hidden");
      loginForm.classList.remove("hidden");
    });

    toSignup.addEventListener("click", (e) => {
      e.preventDefault();
      loginForm.classList.add("hidden");
      signupForm.classList.remove("hidden");
    });

    // Sign Up handler
    signupForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const phoneInput = document.getElementById("signup-phone");
      const passwordInput = document.getElementById("signup-password");
      const errorMsg = document.getElementById("signup-phone-error");

      errorMsg.style.display = "none";

      if (!Auth.validateIndianPhone(phoneInput.value)) {
        errorMsg.style.display = "block";
        return;
      }

      try {
        Auth.register(phoneInput.value, passwordInput.value);
        this.checkSession();
      } catch (err) {
        alert(err.message);
      }
    });

    // Login handler
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const phoneInput = document.getElementById("login-phone");
      const passwordInput = document.getElementById("login-password");
      const errorMsg = document.getElementById("login-phone-error");

      errorMsg.style.display = "none";

      if (!Auth.validateIndianPhone(phoneInput.value)) {
        errorMsg.style.display = "block";
        return;
      }

      try {
        Auth.login(phoneInput.value, passwordInput.value);
        this.checkSession();
      } catch (err) {
        alert(err.message);
      }
    });
  },

  setupGameUI() {
    // Currency Switch Toggle
    const toggle = document.getElementById("currency-mode-checkbox");
    const plasticLabel = document.querySelector(".plastic-label");
    const goldLabel = document.querySelector(".gold-label");

    toggle.addEventListener("change", (e) => {
      if (e.target.checked) {
        // Gold Mode active
        Game.activeCurrency = "gold";
        goldLabel.classList.add("active-mode");
        plasticLabel.classList.remove("active-mode");
        this.showToast("Switched to Gold Mode", "info");
      } else {
        // Plastic Mode active
        Game.activeCurrency = "plastic";
        plasticLabel.classList.add("active-mode");
        goldLabel.classList.remove("active-mode");
        this.showToast("Switched to Plastic Mode", "info");
      }
      this.updateBetActionButton();
      Game.generateFakeBets(); // Regenerate for active currency
    });

    // Sound Button
    const soundBtn = document.getElementById("btn-sound");
    soundBtn.addEventListener("click", () => {
      Game.soundEnabled = !Game.soundEnabled;
      if (Game.soundEnabled) {
        soundBtn.textContent = "🔊";
        this.showToast("Sound enabled", "info");
      } else {
        soundBtn.textContent = "🔇";
        Game.stopEngineDrone();
        this.showToast("Sound muted", "info");
      }
    });

    // Logout
    document.getElementById("btn-logout").addEventListener("click", () => {
      Auth.logout();
    });

    // Left Panel tabs
    const tabBtns = document.querySelectorAll(".tab-btn");
    tabBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        tabBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        
        const tab = btn.dataset.tab;
        if (tab === "all-bets") {
          document.getElementById("all-bets-tab").classList.remove("hidden");
          document.getElementById("my-bets-tab").classList.add("hidden");
        } else {
          document.getElementById("all-bets-tab").classList.add("hidden");
          document.getElementById("my-bets-tab").classList.remove("hidden");
        }
      });
    });

    // Bet stepper buttons
    const betInput = document.getElementById("bet-amount-input");
    document.getElementById("bet-minus").addEventListener("click", () => {
      let val = parseInt(betInput.value) || 10;
      val = Math.max(1, val - 10);
      betInput.value = val;
      Game.betAmount = val;
      this.updateBetActionButton();
    });

    document.getElementById("bet-plus").addEventListener("click", () => {
      let val = parseInt(betInput.value) || 10;
      val = val + 10;
      betInput.value = val;
      Game.betAmount = val;
      this.updateBetActionButton();
    });

    betInput.addEventListener("input", (e) => {
      let val = parseInt(e.target.value) || 1;
      Game.betAmount = Math.max(1, val);
      this.updateBetActionButton();
    });

    // Quick chip buttons
    const chips = document.querySelectorAll(".chip-btn");
    chips.forEach(chip => {
      chip.addEventListener("click", () => {
        const val = parseInt(chip.dataset.value);
        let curr = parseInt(betInput.value) || 0;
        betInput.value = curr + val;
        Game.betAmount = curr + val;
        this.updateBetActionButton();
      });
    });

    // Auto cash out setting toggle
    const autoEnable = document.getElementById("auto-cashout-enable");
    const autoValWrapper = document.getElementById("auto-cashout-value-wrapper");
    const autoValInput = document.getElementById("auto-cashout-value");

    autoEnable.addEventListener("change", (e) => {
      if (e.target.checked) {
        autoValWrapper.classList.remove("hidden");
        Game.hasAutoCashout = true;
        Game.autoCashoutLimit = parseFloat(autoValInput.value) || 2.0;
      } else {
        autoValWrapper.classList.add("hidden");
        Game.hasAutoCashout = false;
      }
    });

    autoValInput.addEventListener("input", (e) => {
      let val = parseFloat(e.target.value) || 1.01;
      Game.autoCashoutLimit = Math.max(1.01, val);
    });

    // Primary action button (PLACE BET / CASH OUT)
    const betBtn = document.getElementById("btn-bet-action");
    betBtn.addEventListener("click", () => {
      this.handleBetActionButtonClick();
    });

    // Top-up Modal setup
    const topupModal = document.getElementById("topup-modal");
    document.getElementById("btn-open-topup").addEventListener("click", () => {
      topupModal.classList.remove("hidden");
      this.resetTopupModal();
    });

    document.getElementById("btn-close-topup").addEventListener("click", () => {
      topupModal.classList.add("hidden");
    });

    // Close on click outside
    topupModal.addEventListener("click", (e) => {
      if (e.target === topupModal) {
        topupModal.classList.add("hidden");
      }
    });

    this.setupTopupOptions();
  },

  setupMascot() {
    window.Mascot.init();
  },

  updateBalances() {
    const user = Auth.getCurrentUser();
    if (!user) return;
    
    // Format with commas
    document.getElementById("gold-balance").textContent = user.goldBalance.toLocaleString();
    document.getElementById("plastic-balance").textContent = user.plasticBalance.toLocaleString();
  },

  updateBetActionButton() {
    const btn = document.getElementById("btn-bet-action");
    const label = btn.querySelector(".btn-action-label");
    const sub = btn.querySelector(".btn-action-sub");

    btn.className = "btn btn-action"; // reset
    btn.disabled = false;

    if (Game.state === "COUNTDOWN") {
      if (Game.betState === "PLACED" || Game.betState === "IN_ROUND") {
        btn.classList.add("btn-waiting");
        label.textContent = "WAITING...";
        sub.textContent = `${Game.betAmount} Coins`;
      } else {
        btn.classList.add("btn-bet");
        label.textContent = "PLACE BET";
        sub.textContent = `${Game.betAmount} Coins`;
      }
    } else if (Game.state === "FLYING") {
      if (Game.betState === "IN_ROUND") {
        btn.classList.add("btn-cashout");
        if (Game.activeCurrency === "gold") {
          btn.classList.add("btn-cashout-gold");
        } else {
          btn.classList.add("btn-cashout-plastic");
        }
        
        // Dynamically show cashout value
        const cashValue = Math.floor(Game.betAmount * Game.currentMultiplier);
        label.textContent = "CASH OUT";
        sub.textContent = `${cashValue} Coins`;
      } else if (Game.betState === "CASHED_OUT") {
        btn.classList.add("btn-waiting");
        btn.disabled = true;
        label.textContent = "CASHED OUT";
        sub.textContent = "";
      } else {
        btn.classList.add("btn-waiting");
        btn.disabled = true;
        label.textContent = "IN PROGRESS";
        sub.textContent = "";
      }
    } else if (Game.state === "CRASHED") {
      btn.classList.add("btn-waiting");
      btn.disabled = true;
      label.textContent = "CRASHED";
      sub.textContent = "";
    }
  },

  handleBetActionButtonClick() {
    const user = Auth.getCurrentUser();
    if (!user) return;

    if (Game.state === "COUNTDOWN") {
      if (Game.betState === "NONE") {
        // Place bet
        const amount = Game.betAmount;
        if (Game.activeCurrency === "gold") {
          if (user.goldBalance < amount) {
            this.showToast("Insufficient Gold Coins! Please Top Up.", "error");
            window.Mascot.say("Oops! You need more Gold coins. Click Top Up to add! 💰", "IDLE");
            return;
          }
          Auth.updateCurrentUser({ goldBalance: user.goldBalance - amount });
        } else {
          if (user.plasticBalance < amount) {
            this.showToast("Insufficient Plastic Coins!", "error");
            return;
          }
          Auth.updateCurrentUser({ plasticBalance: user.plasticBalance - amount });
        }

        Game.betState = "PLACED";
        this.updateBalances();
        this.updateBetActionButton();
        this.showToast("Bet Placed for next round!", "info");
      }
    } else if (Game.state === "FLYING") {
      if (Game.betState === "IN_ROUND") {
        Game.cashOut();
      }
    }
  },

  // Set up topup amount options click
  setupTopupOptions() {
    const cards = document.querySelectorAll(".topup-option-card");
    const payBtn = document.getElementById("btn-confirm-topup");

    cards.forEach(card => {
      card.addEventListener("click", () => {
        cards.forEach(c => c.classList.remove("selected"));
        card.classList.add("selected");
        
        const amount = parseInt(card.dataset.amount);
        this.activeTopupAmount = amount;
        payBtn.textContent = `Pay ₹${amount} Securely`;
      });
    });

    const paymentItems = document.querySelectorAll(".payment-method-item");
    paymentItems.forEach(item => {
      item.addEventListener("click", () => {
        paymentItems.forEach(pi => pi.classList.remove("selected"));
        item.classList.add("selected");
        
        this.activePaymentMethod = item.dataset.method;
      });
    });

    // Confirm button simulation
    payBtn.addEventListener("click", () => {
      this.runTopupSimulation();
    });
  },

  resetTopupModal() {
    document.getElementById("payment-simulation-flow").classList.add("hidden");
    document.getElementById("btn-confirm-topup").classList.remove("hidden");
    window.Mascot.say("Get gold coins to increase your level. French ancient design is premium! 👑", "IDLE");
  },

  runTopupSimulation() {
    const simFlow = document.getElementById("payment-simulation-flow");
    const payBtn = document.getElementById("btn-confirm-topup");
    const statusText = document.getElementById("payment-status-text");

    payBtn.classList.add("hidden");
    simFlow.classList.remove("hidden");
    
    statusText.textContent = `Connecting to payment gateway (Simulating ₹${this.activeTopupAmount} via ${this.activePaymentMethod.toUpperCase()})...`;
    window.Mascot.say("Verifying payment transaction... Please hold on! 🔐", "IDLE");

    setTimeout(() => {
      statusText.textContent = "Verifying UPI/Card request from India bank servers...";
    }, 1200);

    setTimeout(() => {
      // Complete transaction
      const user = Auth.getCurrentUser();
      if (user) {
        // 1 Rs = 10 Gold Coins
        const goldCredit = this.activeTopupAmount * 10;
        const newGold = user.goldBalance + goldCredit;
        Auth.updateCurrentUser({ goldBalance: newGold });
        
        this.updateBalances();
        document.getElementById("topup-modal").classList.add("hidden");
        
        this.showToast(`Top-up Success! Received ${goldCredit} Gold Coins! 👑`, "success");
        window.Mascot.say("Payment Successful! Your Gold Coins have been added. Let's win! 🏆", "TOP_UP");
      }
    }, 2800);
  },

  // Fake multiplayer bets updater
  updateFakeBetsList(isCrashEvent = false) {
    const list = document.getElementById("all-bets-list");
    if (!list) return;

    list.innerHTML = "";

    // Sort: Cashed out players first, then active
    const sorted = [...Game.fakeBets].sort((a, b) => {
      if (a.cashedOut && !b.cashedOut) return -1;
      if (!a.cashedOut && b.cashedOut) return 1;
      return 0;
    });

    sorted.forEach(fb => {
      const row = document.createElement("div");
      row.className = `bet-row ${fb.currency === "gold" ? "gold-row" : "plastic-row"}`;
      
      const icon = fb.currency === "gold" ? Coins.getGoldCoinSVG(14) : Coins.getPlasticCoinSVG(14);
      
      if (fb.cashedOut) {
        row.classList.add("win");
      } else if (isCrashEvent) {
        row.classList.add("loss");
      }

      const winPayout = fb.cashedOut ? Math.floor(fb.bet * fb.cashoutMultiplier) : 0;

      row.innerHTML = `
        <span class="bet-user">${fb.name}</span>
        <span class="bet-val">${icon} ${fb.bet}</span>
        <span class="bet-mult">${fb.cashedOut ? fb.cashoutMultiplier.toFixed(2) + "x" : "-"}</span>
        <span class="bet-cashout">${fb.cashedOut ? winPayout : (isCrashEvent ? "0" : "-")}</span>
      `;
      list.appendChild(row);
    });
  },

  // Render player history tab
  renderMyHistory() {
    const list = document.getElementById("my-bets-list");
    if (!list) return;

    list.innerHTML = "";
    const user = Auth.getCurrentUser();
    if (!user || !user.history || user.history.length === 0) {
      list.innerHTML = `<div style="text-align:center; padding: 20px; color: var(--text-muted); font-size:11px;">No game history found</div>`;
      return;
    }

    user.history.forEach(item => {
      const row = document.createElement("div");
      row.className = `bet-row my-bet-row ${item.won ? "win" : "loss"}`;
      
      const coinIcon = item.currency === "gold" ? Coins.getGoldCoinSVG(12) : Coins.getPlasticCoinSVG(12);

      row.innerHTML = `
        <span class="bet-user" style="font-size:11px;">${item.timestamp}</span>
        <span class="bet-user" style="text-transform: uppercase; font-size: 10px; font-weight:700;">${item.currency}</span>
        <span class="bet-val">${coinIcon} ${item.betAmount}</span>
        <span class="bet-cashout" style="text-align:right;">
          ${item.won ? `+${item.payout} (${item.multiplier.toFixed(2)}x)` : `-${item.betAmount}`}
        </span>
      `;
      list.appendChild(row);
    });
  },

  showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let icon = "ℹ️";
    if (type === "success") icon = "✅";
    if (type === "error") icon = "❌";

    toast.innerHTML = `
      <span>${icon}</span>
      <div class="toast-msg">${message}</div>
      <button class="toast-close">&times;</button>
    `;

    container.appendChild(toast);

    // Auto remove after 4s
    const timeout = setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(100%)";
      setTimeout(() => toast.remove(), 300);
    }, 4000);

    toast.querySelector(".toast-close").addEventListener("click", () => {
      clearTimeout(timeout);
      toast.remove();
    });
  }
};

// Start UI on page load
window.addEventListener("DOMContentLoaded", () => {
  UI.init();
});

// Update balances on custom event
window.addEventListener('userUpdated', () => {
  UI.updateBalances();
});

// Expose UI methods to global window for external access
window.UI = UI;
