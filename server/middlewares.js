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
        let disabled = await db.get_disabled(uid);
        if(disabled){
            return res.status(401).json({ error: 'No permission' });
        }
        let archived = await db.get_archived(uid)
        if(archived){
            return res.status(401).json({ error: 'No permission' });
        }
        let role = await db.get_role(uid);
        let permissions_entry = Permissions[role.toLowerCase()]
        if(!(permissions_entry.includes(role_val.toLowerCase()))){
            return res.status(401).json({ error: 'No permission' });
        }
        next();
    }
}

function authenticate_get(role_val){
    return async (req, res, next) => {
        const { token } = req.query;
        if(!token){
            return res.status(401).json({ error: 'missing token' });
        }
        let uid = auth.get_user(token)
        if(uid == undefined){
            return res.status(401).json({ error: 'Invallid or not authenticated token' });
        }
        req.uid = uid
        let disabled = await db.get_disabled(uid);
        if(disabled){
            return res.status(401).json({ error: 'No permission' });
        }
        let archived = await db.get_archived(uid)
        if(archived){
            return res.status(401).json({ error: 'No permission' });
        }
        let role = await db.get_role(uid);
        let permissions_entry = Permissions[role.toLowerCase()]
        if(!(permissions_entry.includes(role_val.toLowerCase()))){
            return res.status(401).json({ error: 'No permission' });
        }
        next();
    }
}

module.exports = {
    authenticate,
    authenticate_get
}