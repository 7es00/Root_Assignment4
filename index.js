const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const USERS_FILE = path.join(__dirname, 'users.json');

// Middleware to parse JSON bodies
app.use(express.json());

// Helper function to read users from JSON file
function readUsers() {
  try {
    const data = fs.readFileSync(USERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

// Helper function to write users to JSON file
function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

// Helper function to get next available ID
function getNextId(users) {
  if (users.length === 0) return 1;
  return Math.max(...users.map(user => user.id)) + 1;
}

// 1. POST /user - Add a new user
app.post('/user', (req, res) => {
  const { name, age, email } = req.body;
  
  if (!name || !age || !email) {
    return res.status(400).json({ message: 'Missing required fields: name, age, email' });
  }

  const users = readUsers();
  
  // Check if email already exists
  const emailExists = users.some(user => user.email === email);
  if (emailExists) {
    return res.json({ message: 'Email already exists.' });
  }

  // Add new user
  const newUser = {
    id: getNextId(users),
    name,
    age,
    email
  };

  users.push(newUser);
  writeUsers(users);

  res.json({ message: 'User added successfully.' });
});

// 2. PATCH /user/:id - Update user by ID
app.patch('/user/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const updates = req.body;

  const users = readUsers();
  const userIndex = users.findIndex(user => user.id === userId);

  if (userIndex === -1) {
    return res.json({ message: 'User ID not found.' });
  }

  // Update user fields
  if (updates.name !== undefined) {
    users[userIndex].name = updates.name;
    writeUsers(users);
    return res.json({ message: 'User name updated successfully.' });
  }
  if (updates.age !== undefined) {
    users[userIndex].age = updates.age;
    writeUsers(users);
    return res.json({ message: 'User age updated successfully.' });
  }
  if (updates.email !== undefined) {
    users[userIndex].email = updates.email;
    writeUsers(users);
    return res.json({ message: 'User email updated successfully.' });
  }

  res.json({ message: 'No valid fields to update.' });
});

// 3. DELETE /user[/:id] - Delete user by ID (from params or body)
app.delete('/user/:id?', (req, res) => {
  const userId = parseInt(req.params.id || req.body.id);

  if (!userId || isNaN(userId)) {
    return res.status(400).json({ message: 'User ID is required.' });
  }

  const users = readUsers();
  const userIndex = users.findIndex(user => user.id === userId);

  if (userIndex === -1) {
    return res.json({ message: 'User ID not found.' });
  }

  users.splice(userIndex, 1);
  writeUsers(users);

  res.json({ message: 'User deleted successfully.' });
});

// 4. GET /user/getByName - Get user by name (query parameter)
app.get('/user/getByName', (req, res) => {
  const name = req.query.name;

  if (!name) {
    return res.status(400).json({ message: 'Name query parameter is required.' });
  }

  const users = readUsers();
  const user = users.find(u => u.name.toLowerCase() === name.toLowerCase());

  if (!user) {
    return res.json({ message: 'User name not found.' });
  }

  res.json(user);
});

// 5. GET /user - Get all users
app.get('/user', (req, res) => {
  const users = readUsers();
  res.json(users);
});

// 6. GET /user/filter - Filter users by minimum age
app.get('/user/filter', (req, res) => {
  const minAge = parseInt(req.query.minAge);

  if (!minAge || isNaN(minAge)) {
    return res.status(400).json({ message: 'minAge query parameter is required and must be a number.' });
  }

  const users = readUsers();
  const filteredUsers = users.filter(user => user.age >= minAge);

  if (filteredUsers.length === 0) {
    return res.json({ message: 'no user found' });
  }

  res.json(filteredUsers);
});

// 7. GET /user/:id - Get user by ID
app.get('/user/:id', (req, res) => {
  const userId = parseInt(req.params.id);

  const users = readUsers();
  const user = users.find(u => u.id === userId);

  if (!user) {
    return res.json({ message: 'User not found.' });
  }

  res.json(user);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
