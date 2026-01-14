"use strict";

const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");

const USERS_FILE = path.join(__dirname, "users.json");
const SALT_ROUNDS = 10;

// Ensure users.json exists
function ensureUsersFile() {
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify({}, null, 2));
  }
}

// Load users from file
function loadUsers() {
  ensureUsersFile();
  const data = fs.readFileSync(USERS_FILE, "utf8");
  return JSON.parse(data);
}

// Save users to file
function saveUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

/**
 * Save user credentials (hash password before storing)
 * @param {string} userId - The user's unique identifier
 * @param {string} password - The plain text password
 */
async function saveUserCredentials(userId, password) {
  const users = loadUsers();
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  users[userId] = {
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  saveUsers(users);
  console.log(`Credentials saved for user: ${userId}`);
}

/**
 * Verify user password
 * @param {string} userId - The user's unique identifier
 * @param {string} password - The plain text password to verify
 * @returns {Promise<boolean>} - True if password matches, false otherwise
 */
async function verifyPassword(userId, password) {
  const users = loadUsers();

  if (!users[userId]) {
    console.log(`User ${userId} not found in auth store`);
    return false;
  }

  const isValid = await bcrypt.compare(password, users[userId].passwordHash);
  return isValid;
}

/**
 * Check if user exists in auth store
 * @param {string} userId - The user's unique identifier
 * @returns {boolean} - True if user exists
 */
function userExists(userId) {
  const users = loadUsers();
  return !!users[userId];
}

module.exports = {
  saveUserCredentials,
  verifyPassword,
  userExists,
};
