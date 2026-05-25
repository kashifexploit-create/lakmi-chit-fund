/**
 * auth.js - User Authentication and Session Management
 * Restricts access to India phone numbers (+91) and provides demo/bonus currency
 */

const Auth = {
  USERS_KEY: 'aeroluxe_users',
  SESSION_KEY: 'aeroluxe_session',

  // Initialize DB if not exists
  init() {
    if (!localStorage.getItem(this.USERS_KEY)) {
      localStorage.setItem(this.USERS_KEY, JSON.stringify({}));
    }
  },

  // Validate Indian Phone Number (10 digits, starting with 6, 7, 8, or 9)
  validateIndianPhone(phone) {
    const regex = /^[6-9]\d{9}$/;
    return regex.test(phone);
  },

  // Get all registered users
  getUsers() {
    this.init();
    return JSON.parse(localStorage.getItem(this.USERS_KEY));
  },

  // Save users object
  saveUsers(users) {
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
  },

  // Register a new user
  register(phone, password) {
    if (!this.validateIndianPhone(phone)) {
      throw new Error("Invalid Indian mobile number. Must be 10 digits starting with 6-9.");
    }
    if (password.length < 6) {
      throw new Error("Password must be at least 6 characters long.");
    }

    const users = this.getUsers();
    const formattedPhone = `+91${phone}`;

    if (users[formattedPhone]) {
      throw new Error("An account is already registered with this phone number.");
    }

    // Create user document with starting bonuses
    const newUser = {
      phone: formattedPhone,
      password: password, // In a real app, hash this
      goldBalance: 1000, // 1000 Gold Coins bonus
      plasticBalance: 100000, // 1 Lakh (100,000) Plastic Coins
      goldRoundsPlayed: 0,
      history: []
    };

    users[formattedPhone] = newUser;
    this.saveUsers(users);

    // Auto-login
    this.login(phone, password);
    return newUser;
  },

  // Log in existing user
  login(phone, password) {
    if (!this.validateIndianPhone(phone)) {
      throw new Error("Invalid Indian mobile number.");
    }

    const users = this.getUsers();
    const formattedPhone = `+91${phone}`;

    const user = users[formattedPhone];
    if (!user || user.password !== password) {
      throw new Error("Invalid phone number or password.");
    }

    // Set active session
    localStorage.setItem(this.SESSION_KEY, formattedPhone);
    return user;
  },

  // Check if user is logged in
  isLoggedIn() {
    return localStorage.getItem(this.SESSION_KEY) !== null;
  },

  // Get logged in user data
  getCurrentUser() {
    const activePhone = localStorage.getItem(this.SESSION_KEY);
    if (!activePhone) return null;

    const users = this.getUsers();
    return users[activePhone] || null;
  },

  // Update current user details (wallet, history, statistics)
  updateCurrentUser(updatedData) {
    const activePhone = localStorage.getItem(this.SESSION_KEY);
    if (!activePhone) return;

    const users = this.getUsers();
    if (users[activePhone]) {
      users[activePhone] = { ...users[activePhone], ...updatedData };
      this.saveUsers(users);
      
      // Dispatch event to notify UI/Game modules about user updates
      window.dispatchEvent(new CustomEvent('userUpdated', { detail: users[activePhone] }));
    }
  },

  // Log out active user
  logout() {
    localStorage.removeItem(this.SESSION_KEY);
    window.location.reload();
  }
};

// Initialize DB immediately
Auth.init();
