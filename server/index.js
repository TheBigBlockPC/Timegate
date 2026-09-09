const express = require('express');
const db = require("./db")
const os = require('os');
const app = express();

console.log(process.env.DB_HOST)
db.init()
app.use(express.json());
// constants
const PORT = 3000

// routes
app.get("/api/ping",(req, res)=>{
    res.status(200).send("")
})

app.post("/api/checkin",(req, res)=>{
    let UID = req.body["uid"]
    let timestamp = req.body["time"]
    console.log(timestamp);
    res.status(200).json({
        checkin: req.body["uid"] == "3c840549",
        name: UID
    })
})

// start server
function getLocalIP() {
    const interfaces = os.networkInterfaces();

    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            // Skip internal (127.0.0.1) and non-IPv4
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

app.listen(PORT,"0.0.0.0", () => {
    const ip = getLocalIP();
    console.log(`Server running at:`);
    console.log(`    Local:     https://localhost:${PORT}`);
    console.log(`    Network: http://${ip}:${PORT}`);
})