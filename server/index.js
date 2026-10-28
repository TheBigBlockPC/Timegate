const express = require('express');
const cors = require('cors');
const db = require("./db")
const os = require('os');
const swaggerUi = require('swagger-ui-express');
const auth = require("./auth");
const aliases = require("./aliases");
const app = express();
const fs = require('fs');
const validation = require("./validation")
const middlewares = require("./middlewares")
const https = require("node:https");
function getMacFromIp(targetIp) {
  try {
    // Read the Linux kernel's ARP table directly
    const arpCache = fs.readFileSync('/proc/net/arp', 'utf8');
    const lines = arpCache.split('\n');

    for (let i = 1; i < lines.length; i++) {
      // Split by whitespace
      const columns = lines[i].split(/\s+/);
      
      // columns[0] = IP address, columns[3] = MAC address
      if (columns[0] === targetIp) {
        const mac = columns[3];
        return mac !== '00:00:00:00:00:00' ? mac : null;
      }
    }
  } catch (err) {
    console.error('Error reading ARP cache:', err.message);
  }
  return null;
}

app.use(cors());

db.init()
app.use(express.json());
// constants
const PORT = 3000

// routes
// MCU APIs
validation.documented_get(
    app,"/api/ping",
    "a ping endpoint",
    undefined,
    "MCU",
    {
        tyoe: "string",
        description: "a empty string"
    },
    false,[],
    (req, res)=>{
        res.status(200).send("")
    }
)
validation.validated_post(
    app, "/api/checkin",
    "A MCU only API endpoint for checking in",
    undefined,
    "MCU",
    {
        type:"object",
        required: ["uid", "time"],
        properties: {
            uid: {
                type: "string",
                description: "a HEX representation of the 32 bit card ID"
            },
            time: {
                type: "integer",
                description: "the UTC timestamp of the last checkin"
            }
        }
    },
    {
        type:"object",
        properties: {
            name: {
                type: "string",
                description: "the name"
            },
            status: {
                type: "string",
                description: "status information"
            }
        }
    },
    false,[],
    async (req, res)=>{
        let card_id = req.body["uid"]
        let timestamp = req.body["time"]
        let user_data = await db.get_User_from_card(card_id)

        console.log(getMacFromIp(req.socket.remoteAddress ))
        if(user_data == undefined){
            let alias = aliases.generate_alias(card_id)
            console.log(timestamp);
            console.log(alias)
            res.status(200).json({
                status: "new",
                name: alias
            })
        }else{
            let disabled = await db.get_disabled(user_data.uid)
            let archived = await db.get_archived(user_data.uid)
            if(disabled | archived){
                res.status(200).json({
                    status: "blocked",
                    name: "BLOCKIERT"
                })
                return
            }
            let checkin = !(await db.get_checkin_state(user_data.uid))
            db.add_checkin_event(user_data.uid,timestamp,checkin)
            console.log(timestamp);
            res.status(200).json({
                status: checkin ? "checkin" : "checkinout",
                name: user_data.name
            })
        }
    }
)

// frontend APIs
validation.validated_post(
    app,
    "/api/login","login API",
    undefined,
    "frontend",
    {
        type: "object",
        required: ["username", "password"],
        properties: {
            username: {
                type: "string"
            },
            password: {
                type: "string"
            }
        }
    },
    {
        type: "object",
        properties: {
            JWT: {
                type: "string",
                description: "the authentication key for the account, handle securely"
            }
        }
    },
    false,[],
    async (req, res)=>{
        let name = req.body["username"]
        let password = req.body["password"]
        let token = await auth.authenticate(name,password)
        if(token == null){
            res.status(401).json({
                "error":"wrong username or password"
            })
            return
        }
        res.status(200).json({
            JWT: token
        })
    }
)
validation.documented_get(
    app,
    "/api/get_userid","gets the userid",
    undefined,
    "frontend",
    {
        type:"object",
        properties:{
            id:{
                type:"string"
            }
        }
    },
    true,[middlewares.authenticate("*")],
    (req,res)=>{
        res.status(200).json({
            id:req.uid
        })
    }
)
validation.validated_post(
    app,
    "/api/checkins", "gives the timestamped checkins/outs",
    undefined,
    "frontend",
    {
        type:"object",
        required: ["timestamp","user_id"],
        properties: {
            timestamp:{
                type:"number"
            },
            user_id:{
                type:"string"
            }
        }
    },
    {
        type:"array",
        items:{
            type:"object",
            properties: {
                "Timestamp":{
                    type: "number"
                },
                "Checkin":{
                    type: "boolean"
                }
            }
        }
    },
    true,[middlewares.authenticate("*")],
    async (req,res)=>{
        let timestamp = req.body["timestamp"]
        let user_id = req.body["user_id"]
        let date = new Date(timestamp);//new Date(2026,8,28,0,0,0,0);
        let db_response = await db.get_checkins(user_id,date.getTime());
        res.status(200).json(db_response)
    }
)
validation.documented_get(
    app, 
    "/api/role", "gets your role",
    undefined,
    "frontend",
    {
        type:"object",
        properties: {
            "role":{
                type: "string"
            }
        }
    },
    true,[middlewares.authenticate("*")],
    async (req,res)=>{
        let uid = req.uid
        let role = await db.get_role(uid);
        res.status(200).json({
            "role":role
        })
    }
)

// admin APIs
validation.validated_post(
    app,
    "/api/create_user","creates a user",
    undefined,
    "admin",
    {
        type: "object",
        required: ["name", "role", "card_alias"],
        properties: {
            name: {
                type: "string"
            },
            role: {
                type: "string",
                description: "status: currently unused"
            },
            card_alias: {
                type: "string"
            }
        }
    },
    {
        type: "object",
        properties:{
            sucsessful:{
                type:"boolean"
            }
        }
    },
    true,[middlewares.authenticate("admin")],
    (req, res) => {
        let name = req.body["name"]
        let role = req.body["role"]
        let card_alias = req.body["card_alias"]
        let card_id = aliases.resolve_alias(card_alias)
        aliases.remove_alias(card_alias)
        if(card_id == undefined){
            res.status(200).json({
                sucsessful:false
            })
        }
        db.create_user(name,card_id,role)
        res.status(200).json({
            sucsessful:true
        })
    }
)
validation.documented_get(
    app,
    "/api/get_users","gets all users",
    undefined,
    "admin",
    {
        type:"array",
        items:{
            type:"object",
            properties: {
                "UserID":{
                    type: "string"
                },
                "Name":{
                    type: "string"
                }
            }
        }
    },
    true,[middlewares.authenticate("admin")],
    async (req,res) => {
        let data = await db.get_all_users()
        res.status(200).json(data)
    }
)
validation.documented_get(app,
    "/api/get_aliases","gets all card aliases",
    undefined,
    "admin",
    {
        type:"array",
        items:{
            type:"string"
        }
    },
    true,[middlewares.authenticate("admin")],
    (req,res)=>{
        let card_aliases = aliases.get_aliases()
        res.status(200).json(card_aliases)
    },
)
validation.validated_post(app,
    "/api/edit_user","edits a user",
    undefined,
    "admin",
    {
        type: "object",
        required: ["user_id","name", "role", "card_alias"],
        properties: {
            user_id: {
                type: "string"
            },
            name: {
                type: "string"
            },
            role: {
                type: "string",
                description: "status: currently unused"
            },
            card_alias: {
                type: "string"
            }
        }
    },
    {
        type: "object",
        properties:{
            sucsessful:{
                type:"boolean"
            }
        }
    },
    true,
    [middlewares.authenticate("admin")],
    async (req,res)=>{
        let uid = req.body["user_id"]
        let name = req.body["name"]
        let role = req.body["role"]
        let card_alias = req.body["card_alias"]
        let card_id=undefined
        if(card_alias=="null"){
            card_id=null
        }else if(card_alias=="keep"){
            card_id=await db.get_card(uid)
        }else{
            card_id=aliases.resolve_alias(card_alias)
            aliases.remove_alias(card_alias)
        }
        await db.update_user(uid,name,card_id,role)
        res.status(200).json({
            sucsessful:true
        })
    }
)
validation.validated_post(
    app,
    "/api/set_disabled","disables a account",
    undefined,
    "admin",
    {
        type: "object",
        required: ["user_id", "disabled"],
        properties: {
            "user_id":{
                type: "string"
            },
            "disabled":{
                type: "boolean"
            }
        }
    },
    {
        type: "object",
        properties:{
            sucsessful:{
                type:"boolean"
            }
        }
    },
    true, [middlewares.authenticate("admin")],
    async (req, res) => {
        let user_id = req.body["user_id"]
        let disabled = req.body["disabled"]
        
        await db.set_disabled(user_id,disabled)

        res.status(200).json({
            sucsessful:true
        })
    }
)
validation.validated_post(
    app,
    "/api/reset_password","resets the password of a user",
    undefined,
    "admin",
    {
        type:"object",
        required: ["user_id"],
        properties: {
            "user_id":{
                type: "string"
            }
        }
    },
    {
        type: "object",
        properties:{
            sucsessful:{
                type:"boolean"
            }
        }
    },
    true,[middlewares.authenticate("admin")],
    async (req, res) => {
        let user_id = req.body["user_id"]
        
        await db.set_password(user_id,process.env.DEFAULT_PASSWORD)

        res.status(200).json({
            sucsessful:true
        })
    }
)
validation.validated_post(
    app,
    "/api/set_archived","archives a account",
    undefined,
    "admin",
    {
        type: "object",
        required: ["user_id", "archived"],
        properties: {
            "user_id":{
                type: "string"
            },
            "archived":{
                type: "boolean"
            }
        }
    },
    {
        type: "object",
        properties:{
            sucsessful:{
                type:"boolean"
            }
        }
    },
    true, [middlewares.authenticate("admin")],
    async (req, res) => {
        let user_id = req.body["user_id"]
        let archived = req.body["archived"]
        
        await db.set_archived(user_id,archived)

        res.status(200).json({
            sucsessful:true
        })
    }
)
validation.documented_get(
    app,
    "/api/get_archived_users","gets all archived users",
    undefined,
    "admin",
    {
        type:"array",
        items:{
            type:"object",
            properties: {
                "UserID":{
                    type: "string"
                },
                "Name":{
                    type: "string"
                }
            }
        }
    },
    true,[middlewares.authenticate("admin")],
    async (req,res) => {
        let data = await db.get_all_archived_users()
        res.status(200).json(data)
    }
)

validation.validated_post(
    app,
    "/api/edit/delete","deletes a checkin entry",
    undefined,
    "admin",
    {
        type:"object",
        required: ["user_id", "timestamp"],
        properties:{
            "user_id":{
                type:"string"
            },
            "timestamp":{
                type:"integer"
            }
        }
    },
    {
        type: "object",
        properties:{
            sucsessful:{
                type:"boolean"
            }
        }
    },
    true,[middlewares.authenticate("admin")],
    async (req, res) => {
        let affected_user = req.body["user_id"]
        let modified_by = req.uid
        let timestamp = req.body["timestamp"]
        
        let last_state = await db.get_is_checkin(affected_user,timestamp)
        await db.delete_checkin(affected_user,timestamp/1000)
        await db.log_delete(modified_by,affected_user,timestamp,last_state)
        res.status(200).json({
            sucsessful:true
        })
    }
)
validation.validated_post(
    app,
    "/api/edit/add","adds a checkin entry",
    undefined,
    "admin",
    {
        type:"object",
        required: ["user_id", "timestamp","checkin"],
        properties:{
            "user_id":{
                type:"string"
            },
            "timestamp":{
                type:"integer"
            },
            "chackin":{
                type:"boolean"
            }
        }
    },
    {
        type: "object",
        properties:{
            sucsessful:{
                type:"boolean"
            }
        }
    },
    true,[middlewares.authenticate("admin")],
    async (req, res) => {
        let affected_user = req.body["user_id"]
        let modified_by = req.uid
        let timestamp = req.body["timestamp"]
        let checkin = req.body["checkin"]
        await db.add_checkin_event(affected_user,timestamp/1000,checkin)
        await db.log_create(modified_by,affected_user,timestamp,checkin)
        res.status(200).json({
            sucsessful:true
        })
    }
)
validation.validated_post(
    app,
    "/api/edit/edit","editss a checkin entry",
    undefined,
    "admin",
    {
        type:"object",
        required: ["user_id", "source_timestamp","timestamp","checkin"],
        properties:{
            "user_id":{
                type:"string"
            },
            "source_timestamp":{
                type:"integer"
            },
            "timestamp":{
                type:"integer"
            },
            "chackin":{
                type:"boolean"
            }
        }
    },
    {
        type: "object",
        properties:{
            sucsessful:{
                type:"boolean"
            }
        }
    },
    true,[middlewares.authenticate("admin")],
    async (req, res) => {
        let affected_user = req.body["user_id"]
        let modified_by = req.uid
        let source_timestamp = req.body["source_timestamp"]
        let timestamp = req.body["timestamp"]
        let checkin = req.body["checkin"]

        let last_state = await db.get_is_checkin(affected_user,source_timestamp)
        
        await db.edit_checkin_event(affected_user,source_timestamp/1000,timestamp/1000,checkin)
        await db.log_edit(modified_by,affected_user,source_timestamp,last_state,timestamp,checkin)
        res.status(200).json({
            sucsessful:true
        })
    }
)

// user account API
validation.validated_post(
    app,
    "/api/change_password","changes the password of the current account",
    undefined,
    "user",
    {
        type: "object",
        properties: {
            "password":{
                type:"string"
            }
        }
    },
    {
        type: "object",
        properties:{
            sucsessful:{
                type:"boolean"
            }
        }
    },
    true,[middlewares.authenticate("*")],
    async (req, res) => {
        let uid = req.uid
        let password = req.body["password"]
        await db.set_password(uid,password)
        res.status(200).json({
            sucsessful:true
        })
    }
)

app.get("/api/export/download",middlewares.authenticate_get("admin"),async (req,res)=>{
    const { start,end,uid } = req.query;
    const start_timestamp = new Date(Number(start))
    const end_timestamp = new Date(Number(end))
    let data = await db.getEntriesInRange(uid,start_timestamp,end_timestamp)
    
    let csv_string = "\"Datum\";\"Uhrzeit\";\"kommen/gehen\"\n"
    data.forEach(entry=>{
        let date = new Date(entry.Timestamp)
        let date_string = date.toLocaleString("de-DE", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        });
        let time_string = date.toLocaleString("de-DE", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
        });
        csv_string += "\""+date_string+"\";\""+time_string+"\";\""
        if(entry.Checkin){
            csv_string += "kommen"
        }else{
            csv_string += "gehen"
        }
        csv_string += "\"\n"
    })
    res
        .status(200)
        .setHeader("Content-Disposition", 'attachment; filename="export.csv"')
        .type("text/plain")
        .send(csv_string)
})

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(
{
    "openapi": "3.0.3",
    "info": {
        "title": "Timagate API",
        "version": "1.0.0",
        "description": ""
    },
    "paths": validation.get_documentation(),
    components:{
        securitySchemes:{
            bearerAuth:{
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT"
            }
        }
    }
},
{
    swaggerOptions: {
        defaultModelExpandDepth: 5, 
    }
}
));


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

app.use(express.static("./dist"))

const options = {
    key: fs.readFileSync("./certs/key.pem"),
    cert: fs.readFileSync("./certs/cert.pem"),
};

https.createServer(options, app).listen(PORT,"0.0.0.0", () => {
    const ip = getLocalIP();
    console.log(`Server running at:`);
    console.log(`    Local:     https://localhost:${PORT}`);
    console.log(`    Network: http://${ip}:${PORT}`);
})