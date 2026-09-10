const jwt = require('jsonwebtoken')

const server_secret = "super-secret-key"

function authenticate(username,password){
    if(username != "admin" && password != "admin") return undefined // replace with actual auth code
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