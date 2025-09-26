import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import geoip from 'geoip-lite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const logFile = path.join(__dirname, '../request_logs.json');

const getClientIp = (req) => {
    return req.headers['x-forwarded-for'] || req.connection.remoteAddress || req.socket.remoteAddress || null;
};

const getTimeZone = () => {
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
        return 'Unknown';
    }
};

const logRequest = (req, res, next) => {
    const ip = getClientIp(req);
    const geo = geoip.lookup(ip);
    console.log({ geo })
    const timeZone = getTimeZone();
    const logEntry = {
        ip,
        location: geo ? geo.city + ', ' + geo.country : 'Unknown',
        timeZone,
        url: req.originalUrl,
        method: req.method,
        timestamp: new Date().toISOString()
    };
    let logs;
    if (fs.existsSync(logFile)) {
        try {
            logs = JSON.parse(fs.readFileSync(logFile, 'utf-8'));
        } catch {
            logs = [];
        }
    } else {
        logs = [];
    }
    logs.push(logEntry);
    fs.writeFileSync(logFile, JSON.stringify(logs, null, 2));
    next();
};

export default logRequest;
