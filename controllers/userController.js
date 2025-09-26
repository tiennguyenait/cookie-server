import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const usersFile = path.join(__dirname, '../users.json');


const readUsers = () => {
    if (!fs.existsSync(usersFile)) return [];
    const data = fs.readFileSync(usersFile, 'utf-8');
    return JSON.parse(data);
};

const writeUsers = (users) => {
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
};

export const getAllUsers = (req, res) => {
    const users = readUsers();
    console.log('Retrieved users:', users);
    res.json(users);
};

export const getUserByUsername = (req, res) => {
    const users = readUsers();
    const user = users.find(u => u.username === req.params.username);
    console.log('Retrieved user:', user);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
};

export const createUser = (req, res) => {
    const users = readUsers();
    const { username, email, type, moderatingUsers, deviceID, cookie, country } = req.body;
    const id = Date.now().toString();
    const newUser = { id, username, email, type, moderatingUsers, deviceID, cookie, country };
    users.push(newUser);
    writeUsers(users);
    res.status(201).json(newUser);
};

export const updateUser = (req, res) => {
    const users = readUsers();
    const userIdx = users.findIndex(u => u.username === req.params.username);
    if (userIdx === -1) return res.status(404).json({ message: 'User not found' });
    const { email, type, moderatingUsers, deviceID, cookie, country } = req.body;
    users[userIdx] = { ...users[userIdx], email, type, moderatingUsers, deviceID, cookie, country };
    writeUsers(users);
    res.json(users[userIdx]);
};

export const deleteUser = (req, res) => {
    const users = readUsers();
    const userIdx = users.findIndex(u => u.username === req.params.username);
    if (userIdx === -1) return res.status(404).json({ message: 'User not found' });
    const deleted = users.splice(userIdx, 1);
    writeUsers(users);
    res.json(deleted[0]);
};
