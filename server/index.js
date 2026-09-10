const express = require('express');
const db = require("./db")
const os = require('os');
const swaggerUi = require('swagger-ui-express');
const Ajv = require("ajv");
const auth = require("./auth");
const aliases = require("./aliases");

const app = express();
const ajv = new Ajv(); // Options can be passed here if needed

let paths = {}

function validated_post(app, path, sumary, description, input_schema, output_schema, callback, authenticate=false){
    //let name = path.split("/").slice(-1)[0]
    //let has_input_schema = typeof input_schema != undefined
    paths[path] = {
        "post":{
            sumary: sumary,
            description: ((typeof description == "undefined") ? sumary : description),
            requestBody: {
                required: true,
                content: {
                    "application/json": {
                        schema: input_schema
                    }
                }
            },
            security: authenticate ? [
                {
                    "bearerAuth": []
                }
            ]:undefined,
            responses:{
                "200":{
                    content: {
                        "application/json": {
                            schema: output_schema
                        }
                    }
                }
            }
        }
    }
    const validate = ajv.compile(input_schema);
    app.post(path,(req, res)=>{
        let body = req.body
        const valid = validate(body)
        if(authenticate){
            const authHeader = req.headers['authorization']
            if (!authHeader) {
                return res.status(401).json({ error: 'Authorization header is missing' });
            }
            const token = authHeader.split(' ')[1]; // Extract token (e.g., "Bearer <token>")
            if (!token) {
                return res.status(401).json({ error: 'Token is missing' });
            }
            const username = auth.get_user(token)
            if(username == undefined){
                return res.status(401).json({ error: 'Invallid or not authenticated token' });
            }
        }
        if(valid){
            callback(req,res)
        }else{
            res.status(400).json(validate.errors)
        }
    })
}
function documented_get(app, path, sumary, description, output_schema, callback){
    //let name = path.split("/").slice(-1)[0]
    //let has_input_schema = typeof input_schema != undefined
    paths[path] = {
        "get":{
            sumary: sumary,
            description: ((typeof description == "undefined") ? sumary : description),
            responses:{
                "200":{
                    content: {
                        "application/json": {
                            schema: output_schema
                        }
                    }
                }
            }
        }
    }
    app.get(path,callback)
}
db.init()
app.use(express.json());
// constants
const PORT = 3000

// routes
documented_get(
    app,"/api/ping",
    "a ping endpoint",
    undefined,
    {
        tyoe: "string",
        description: "a empty string"
    },
    (req, res)=>{
        res.status(200).send("")
    }
)

validated_post(
    app, "/api/checkin",
    "A MCU only API endpoint for checking in",
    undefined,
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
            checkin: {
                type: "bool",
                description: "true if checking in, false when checkin out"
            },
            name: {
                type: "string",
                description: "the name"
            }
        }
    },(req, res)=>{
        let UID = req.body["uid"]
        let timestamp = req.body["time"]
        let alias = aliases.generate_alias(UID)
        console.log(timestamp);
        console.log(alias)
        res.status(200).json({
            checkin: true,
            name: alias
        })
        
    }
)
validated_post(
    app,
    "/api/login","login API",
    undefined,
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
    (req, res)=>{
        let name = req.body["username"]
        let password = req.body["password"]
        let token = auth.authenticate(name,password)
        if(token == undefined){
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

validated_post(
    app,
    "/api/create_user","creates a user",
    undefined,
    {
        type: "object",
        required: ["name", "role", "hours", "card_alias"],
        properties: {
            name: {
                type: "string"
            },
            role: {
                type: "string",
                description: "status: currently unused"
            },
            hours: {
                type: "integer",
                description: "the daily work hours"
            },
            card_alias: {
                type: "string"
            }
        }
    },
    {
        type: "object",
        properties:{
            status:{
                type:"string"
            }
        }
    },
    (req, res) => {
        res.status(200).json({
            status:"sucsessful"
        })
    },
    true
)

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(
{
  "openapi": "3.0.3",
  "info": {
    "title": "Timagate API",
    "version": "1.0.0",
    "description": ""
  },
  "paths": paths,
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

app.listen(PORT,"0.0.0.0", () => {
    const ip = getLocalIP();
    console.log(`Server running at:`);
    console.log(`    Local:     https://localhost:${PORT}`);
    console.log(`    Network: http://${ip}:${PORT}`);
})