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
        "PasswordHash BINARY(32) NOT NULL" +
        ");"
    )
    pool.execute(
        "CREATE TABLE IF NOT EXISTS Checkin ("+
        "UserID UUID NOT NULL," +
        "Timestamp TIMESTAMP NOT NULL," +
        "Checkin BOOLEAN NOT NULL" +
        ");"
    )
}

async function create_user(name,card_id){
    const user_id = crypto.randomUUID()
    const password_hash = hash_password(process.env.DEFAULT_PASSWORD)

    try {
        await pool.execute(
            "INSERT INTO Users (UserID, Name, CardID, PasswordHash) "+
            "VALUES (?,?,?,UNHEX(?))",
            [user_id,name,card_id,password_hash]
        )
        return user_id
    } catch {
        return undefined
    }
}
async function login(username,password) {
    const password_hash = hash_password(password)
    let res = await pool.query(
        "SELECT EXISTS("+
        "SELECT * FROM Users "+
        "WHERE Name=? "+
        "AND PasswordHash=UNHEX(?)"+
        ") AS Status",
        [username,password_hash]
    )
    let found_account = res[0].Status == 1
    return found_account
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
    let res = await pool.query(
        "SELECT Checkin FROM Checkin "+
        "WHERE UserID=? "+
        "ORDER BY Timestamp DESC",
        [user_id]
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

module.exports = {
    init,
    create_user,
    login,
    get_User_from_card,
    get_checkin_state,
    add_checkin_event
}