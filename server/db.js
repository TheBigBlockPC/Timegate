const mariadb = require('mariadb');
const crypto = require('crypto');

const pool = mariadb.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    connectionLimit: 5
});

function hash_password(password){
    return crypto.createHash('sha256')
        .update(password)
        .digest('hex');
}

async function init(){
    pool.execute(
        "CREATE TABLE IF NOT EXISTS Users ("+
        "UserID UUID NOT NULL," +
        "Name TEXT NOT NULL," +
        "CardID TEXT," +
        "PasswordHash BINARY(32) NOT NULL," +
        "Role TEXT," +
        "Disabled BOOLEAN NOT NULL DEFAULT false,"+
        "Archived BOOLEAN NOT NULL DEFAULT false"+
        ");"
    )
    pool.execute(
        "CREATE TABLE IF NOT EXISTS Checkin ("+
        "UserID UUID NOT NULL," +
        "Timestamp TIMESTAMP NOT NULL," +
        "Checkin BOOLEAN NOT NULL" +
        ");"
    )
    pool.execute(
        "CREATE TABLE IF NOT EXISTS Log ("+
        "Modified_by UUID NOT NULL," +
        "Affected_user UUID NOT NULL," +
        "Edit_imestamp TIMESTAMP NOT NULL," +
        "Operation TEXT NOT NULL," +

        "Prev_Timestamp TIMESTAMP," +
        "Prev_Checkin BOOLEAN," +

        "Now_Timestamp TIMESTAMP," +
        "Now_Checkin BOOLEAN" +
        ");"
    )
    let res = await pool.query(
        "SELECT 1 FROM Users "+
        "WHERE Name=\"Admin\""
    )
    if(res.length == 0){
        console.log("no default admin, creating admin profile")
        await create_user("Admin",null,"admin")
    }

}

async function create_user(name,card_id,role){
    const user_id = crypto.randomUUID()
    const password_hash = hash_password(process.env.DEFAULT_PASSWORD)

    try {
        await pool.execute(
            "INSERT INTO Users (UserID, Name, CardID, PasswordHash, Role) "+
            "VALUES (?,?,?,UNHEX(?),?)",
            [user_id,name,card_id,password_hash,role]
        )
        return user_id
    } catch {
        return undefined
    }
}
async function login(username,password) {
    const password_hash = hash_password(password)
    let res = await pool.query(
        "SELECT UserID FROM Users "+
        "WHERE Name=? "+
        "AND PasswordHash=UNHEX(?)",
        [username,password_hash]
    )
    if(res.length == 0) return null
    return res[0].UserID
}

async function get_User_from_card(card_id){
    let res = await pool.query(
        "SELECT UserID, Name FROM Users "+
        "WHERE CardID=?",
        [card_id]
    )
    if(res.length == 0){
        return undefined
    }
    return {
        uid: res[0]["UserID"],
        name: res[0]["Name"]
    }
}

async function get_checkin_state(user_id){
    let current_date = new Date()
    let date = new Date(current_date.getFullYear(),current_date.getMonth(),current_date.getDate(),0,0,0,0)
    
    let res = await pool.query(
        "SELECT Checkin FROM Checkin "+
        "WHERE UserID=? "+
        "AND Timestamp > ?"+
        "ORDER BY Timestamp DESC",
        [user_id,date]
    )
    if(res.length == 0){
        return false
    }
    return res[0]["Checkin"]
}
async function add_checkin_event(user_id, timestamp, checkin){
    pool.execute(
        "INSERT INTO Checkin (UserID, Timestamp, Checkin) "+
        "VALUES (?, FROM_UNIXTIME(?), ?)",
        [user_id, timestamp, checkin]
    )
}

async function getEntriesInRange(user_id,start,end) {
    let res = await pool.query(
        " SELECT Timestamp, Checkin FROM Checkin " +
        "WHERE UserID = ? "+
        "AND Timestamp BETWEEN ? and ? "+
        "ORDER BY Timestamp ASC",
        [user_id,start,end]
    )
    let parsed_res = []
    res.forEach(element => {
        let checkin_date = new Date(element.Timestamp);
        parsed_res.push({
            Timestamp: checkin_date.getTime(),
            Checkin: element.Checkin == 1
        })
    });
    return parsed_res
}

async function get_checkins(user_id, date_val){
    let date = new Date(date_val);
    let next_day =  new Date(date.getTime() + 1 * 24 * 60 * 60 * 1000);

    let parsed_res = await getEntriesInRange(user_id,date,next_day)
    return parsed_res;
}

async function get_userid_from_name(name) {
    let res = await pool.query(
        "SELECT UserID from Users where Name=?;",
        [name]
    )
    return res[0].UserID;
}
async function get_all_users() {
    let res = await pool.query(
        "SELECT UserID, Name, Role, Disabled from Users WHERE !Archived;"
    )
    return res;
}

async function get_role(uid) {
    let res = await pool.query(
        "SELECT Role from Users where UserID=?;",
        [uid]
    )
    return res[0].Role;
}

async function get_card(user_id){
    let res = await pool.query(
        "SELECT CardID FROM Users "+
        "WHERE UserID=?",
        [user_id]
    )
    if(res.length == 0){
        return false
    }
    return res[0]["CardID"]
}

async function update_user(uid,name,card_id,role) {
    try {
        await pool.execute(
            "UPDATE Users SET Name=?, CardID=?, Role=? "+
            "WHERE UserID=?",
            [name,card_id,role,uid]
        )
        return true
    } catch {
        return false
    }
}

async function set_disabled(uid,disabled) {
    try {
        await pool.execute(
            "UPDATE Users SET Disabled=? "+
            "WHERE UserID=?",
            [disabled,uid]
        )
        return true
    } catch {
        return false
    }
}

async function get_disabled(uid) {
    let res = await pool.query(
        "SELECT Disabled from Users where UserID=?;",
        [uid]
    )
    return res[0].Disabled;
}

async function set_password(uid, password) {
    const password_hash = hash_password(password)
    try {
        await pool.execute(
            "UPDATE Users SET PasswordHash=UNHEX(?) "+
            "WHERE UserID=?",
            [password_hash,uid]
        )
        return true
    } catch {
        return false
    }
}

async function set_archived(uid,archived) {
    try {
        await pool.execute(
            "UPDATE Users SET Archived=? "+
            "WHERE UserID=?",
            [archived,uid]
        )
        return true
    } catch {
        return false
    }
}
async function get_archived(uid) {
    let res = await pool.query(
        "SELECT Archived from Users where UserID=?;",
        [uid]
    )
    return res[0].Archived;
}

async function get_all_archived_users() {
    let res = await pool.query(
        "SELECT UserID, Name, Role, Disabled from Users WHERE Archived;"
    )
    return res;
}

async function delete_checkin(user_id, timestamp) {
    try {
        await pool.execute(
            "DELETE FROM Checkin "+
            "WHERE UserID=? " +
            "AND Timestamp=FROM_UNIXTIME(?)",
            [user_id, timestamp]
        )
        return true
    } catch {
        return false
    }
}

async function edit_checkin_event(user_id, source_timestamp, timestamp, checkin){
    pool.execute(
        "UPDATE Checkin "+
        "SET Timestamp=FROM_UNIXTIME(?), Checkin=? "+
        "WHERE UserID=? AND Timestamp=FROM_UNIXTIME(?)",
        [timestamp,checkin,user_id,source_timestamp]
    )
}

async function log_action(
    modified_by, affected_user,
    operation,

    prev_timestamp, prev_checkin,
    timestamp, checkin

) {
    let edit_imestamp = Date.now()/1000
    if(prev_timestamp != null) prev_timestamp /= 1000
    if(timestamp != null) timestamp /= 1000
    await pool.execute(
        "INSERT INTO Log ("+
        "Modified_by," +
        "Affected_user," +
        "Edit_imestamp," +
        "Operation," +

        "Prev_Timestamp," +
        "Prev_Checkin," +

        "Now_Timestamp," +
        "Now_Checkin" +
        ") "+
        "VALUES (?,?,FROM_UNIXTIME(?),?,FROM_UNIXTIME(?),?,FROM_UNIXTIME(?),?)",
        [
            modified_by,affected_user,
            edit_imestamp, operation,
            prev_timestamp, prev_checkin,
            timestamp, checkin
        ]
    )
}

async function log_create(modified_by, affected_user, timestamp, checkin) {
    await log_action(modified_by,affected_user,"create",null,null,timestamp,checkin)
}
async function log_delete(modified_by, affected_user, timestamp, checkin) {
    await log_action(modified_by,affected_user,"delete",timestamp,checkin,null,null)
}
async function log_edit(
    modified_by, affected_user,

    prev_timestamp, prev_checkin,
    timestamp, checkin
) {
    await log_action(modified_by, affected_user, "edit", prev_timestamp, prev_checkin, timestamp, checkin)
}

async function get_is_checkin(uid,timestamp) {
    let res = await pool.query(
        "SELECT Checkin FROM Checkin WHERE UserID=? AND Timestamp=FROM_UNIXTIME(?);",
        [uid,timestamp/1000]
    )
    return res[0].Checkin;
}
module.exports = {
    init,
    create_user,
    login,
    get_User_from_card,
    get_checkin_state,
    add_checkin_event,
    get_checkins,
    get_userid_from_name,
    get_all_users,
    getEntriesInRange,
    get_role,
    get_card,
    get_disabled,
    update_user,
    set_disabled,
    set_password,
    get_archived,
    set_archived,
    get_all_archived_users,
    delete_checkin,
    edit_checkin_event,

    log_create, log_delete, log_edit,

    get_is_checkin
}