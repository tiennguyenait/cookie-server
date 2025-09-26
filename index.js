import express from 'express';
import userRoutes from './routes/userRoutes.js';
import os from 'os';
import logRequest from './middleware/logRequest.js';
import https from 'https';

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(logRequest);
app.use('/users', userRoutes);

app.get('/', (req, res) => {
    res.send('User CRUD API is running');
});

function getPublicIP() {
    https.get('https://api.ipify.org?format=json', (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
            const ip = JSON.parse(data).ip;
            console.log(`Your public IP is: ${ip}`);
            console.log(`Access from outside: http://${ip}:${PORT}/`);
        });
    }).on('error', (err) => {
        console.log('Could not get public IP:', err.message);
    });
}

app.listen(PORT, '0.0.0.0', () => {
    const interfaces = os.networkInterfaces();
    const ips = [];
    for (const name of Object.keys(interfaces)) {
        for (const net of interfaces[name]) {
            if (net.family === 'IPv4' && !net.internal) {
                ips.push(net.address);
            }
        }
    }
    console.log(`Server is running on port ${PORT} and accessible from external network.`);
    console.log('You can access the server at:');
    ips.forEach(ip => {
        console.log(`  http://${ip}:${PORT}/`);
    });
    getPublicIP();
});
