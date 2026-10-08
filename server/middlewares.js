const auth = require("./auth");
const db = require("./db")

const Permissions = {
    "admin": ["admin","azubi","*"],
    "azubi": ["azubi","*"],
    "*": ["*"]
}

function authenticate(role_val){
    return async (req, res, next) => {
        let uid = auth.get_user(req.token)
        if(uid == undefined){
            return res.status(401).json({ error: 'Invallid or not authenticated token' });
        }
        req.uid = uid
        let role = await db.get_role(uid);
        console.log(role)
        let permissions_entry = Permissions[role.toLowerCase()]
        if(!(permissions_entry.includes(role_val.toLowerCase()))){
            return res.status(401).json({ error: 'No permission' });
        }
        next();
    }
}

module.exports = {
    authenticate
}