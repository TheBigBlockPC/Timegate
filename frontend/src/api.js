const API_base = "http://192.168.61.92:3000/api"

export async function get_checkins(jwt,timestamp,user_ID){
    let checkins_res = await fetch(`${API_base}/checkins`, {
        cache: "no-store",
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            'Authorization': 'Bearer '+jwt
        },
        body: JSON.stringify({
            timestamp: timestamp,
            user_id: user_ID
        })
    })
    if(!checkins_res.ok) return undefined
    let checkins = await checkins_res.json()
    return checkins
}

export async function get_users(jwt){
    let users_res = await fetch(`${API_base}/get_users`, {
        cache: "no-store",
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            'Authorization': 'Bearer '+jwt
        }
    })
    if(!users_res.ok) return undefined
    let users = await users_res.json()
    return users
}

export async function get_userid(jwt){
    let uid_res = await fetch(`${API_base}/get_userid`, {
        cache: "no-store",
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            'Authorization': 'Bearer '+jwt
        }
    })
    if(!uid_res.ok) return undefined
    let uid = (await uid_res.json())["id"]
    return uid
}

export async function get_card_aliases(jwt){
    let cards_res = await fetch(`${API_base}/get_aliases`, {
        cache: "no-store",
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            'Authorization': 'Bearer '+jwt
        }
    })
    if(!cards_res.ok) return undefined
    let aliases = (await cards_res.json())
    return aliases
}

export async function create_user(jwt,name,role,card_alias){
    let create_res = await fetch(`${API_base}/create_user`, {
        cache: "no-store",
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            'Authorization': 'Bearer '+jwt
        },
        body: JSON.stringify({
            name: name,
            role: role,
            card_alias: card_alias
        })
    })
    if(!create_res.ok) return false
    return true
}

export async function edit_user(jwt,uid,name,role,card_alias){
    let create_res = await fetch(`${API_base}/edit_user`, {
        cache: "no-store",
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            'Authorization': 'Bearer '+jwt
        },
        body: JSON.stringify({
            user_id: uid,
            name: name,
            role: role,
            card_alias: card_alias
        })
    })
    if(!create_res.ok) return false
    return true
}

export async function set_user_disable(jwt,user_id,disabled){
    let create_res = await fetch(`${API_base}/set_disabled`, {
        cache: "no-store",
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            'Authorization': 'Bearer '+jwt
        },
        body: JSON.stringify({
            user_id: user_id,
            disabled: disabled
        })
    })
    if(!create_res.ok) return false
    return true
}

export async function reset_password(jwt,user_id){
    let create_res = await fetch(`${API_base}/reset_password`, {
        cache: "no-store",
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            'Authorization': 'Bearer '+jwt
        },
        body: JSON.stringify({
            user_id: user_id,
        })
    })
    if(!create_res.ok) return false
    return true
}

export async function set_user_archived(jwt,user_id,archived){
    let create_res = await fetch(`${API_base}/set_archived`, {
        cache: "no-store",
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            'Authorization': 'Bearer '+jwt
        },
        body: JSON.stringify({
            user_id: user_id,
            archived: archived
        })
    })
    if(!create_res.ok) return false
    return true
}

export async function get_archived_users(jwt){
    let users_res = await fetch(`${API_base}/get_archived_users`, {
        cache: "no-store",
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            'Authorization': 'Bearer '+jwt
        }
    })
    if(!users_res.ok) return undefined
    let users = await users_res.json()
    return users
}

export async function delete_checkin(jwt,user_id,timestamp) {
    let create_res = await fetch(`${API_base}/edit/delete`, {
        cache: "no-store",
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            'Authorization': 'Bearer '+jwt
        },
        body: JSON.stringify({
            user_id: user_id,
            timestamp: timestamp
        })
    })
    if(!create_res.ok) return false
    return true
}
export async function add_checkin(jwt,user_id,timestamp,checkin) {
    let create_res = await fetch(`${API_base}/edit/add`, {
        cache: "no-store",
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            'Authorization': 'Bearer '+jwt
        },
        body: JSON.stringify({
            user_id: user_id,
            timestamp: timestamp,
            checkin: checkin
        })
    })
    if(!create_res.ok) return false
    return true
}
export async function edit_checkin(jwt,user_id,source_timestamp,timestamp,checkin) {
    let create_res = await fetch(`${API_base}/edit/edit`, {
        cache: "no-store",
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            'Authorization': 'Bearer '+jwt
        },
        body: JSON.stringify({
            user_id: user_id,
            source_timestamp: source_timestamp,
            timestamp: timestamp,
            checkin: checkin
        })
    })
    if(!create_res.ok) return false
    return true
}

export async function get_role(jwt){
    let uid_res = await fetch(`${API_base}/role`, {
        cache: "no-store",
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            'Authorization': 'Bearer '+jwt
        }
    })
    if(!uid_res.ok) return undefined
    let role = (await uid_res.json())["role"]
    return role
}

export async function change_password(jwt,password){
    let create_res = await fetch(`${API_base}/change_password`, {
        cache: "no-store",
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            'Authorization': 'Bearer '+jwt
        },
        body: JSON.stringify({
            password: password
        })
    })
    if(!create_res.ok) return false
    return true
}