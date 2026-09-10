const jwt = require('jsonwebtoken')

const server_secret = "super secret key"

function authenticate(username,password){
    if(username != "admin" && password != "admin") return undefined // replace with actual auth code
    const token = jwt.sign({ username: username }, server_secret, { expiresIn: '1h' });
    return token
}

function get_user(token){
    if(!token) return undefined
    try {
        let data = jwt.verify(token, process.env.SECRET_KEY);
        return data.username
    } catch {
        return undefined
    }
}
module.exports = {
    authenticate,
    get_user
}