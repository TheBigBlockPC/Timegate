const jwt = require('jsonwebtoken')
const db = require("./db")

const server_secret = "super-secret-key"

async function authenticate(username,password){
    
    let found_account = await db.login(username,password) != null
    if(!found_account && !(username == "admin" && password == "admin")) return undefined // replace with actual auth code
    let payload = { user: username }
    const token = jwt.sign(payload, server_secret, { expiresIn: '1h' });
    return token
}

function get_user(token){
    if(!token) return undefined
    try {
        let data = jwt.verify(token, server_secret);
        return data.user
    } catch {
        return undefined
    }
}
module.exports = {
    authenticate,
    get_user
}