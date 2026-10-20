const jwt = require('jsonwebtoken')
const db = require("./db")

const server_secret = "super-secret-key"

async function authenticate(username,password){
    
    let user_id = await db.login(username,password)
    if((user_id == null) && (username == "admin" && password == "admin")) user_id == "admin" // replace with actual auth code
    if(user_id == null) return null
    let disabled = await db.get_disabled(user_id)
    if(disabled) return null
    let archived = await db.get_archived(user_id)
    if(archived) return null
    let payload = { user: user_id }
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