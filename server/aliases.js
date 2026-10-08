
const TEMP_ALIAS_TTL = 60*5
let temp_aliases = []

function generateCrockfordBase32(length) {
    const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
    const array = new Uint32Array(length);
    crypto.getRandomValues(array);
    
    let result = "";
    for (let i = 0; i < length; i++) {
        result += alphabet[array[i] % 32];
    }
    return result;
}

function generate_alias(card_id){
    let alias = generateCrockfordBase32(4)
    let now = Math.floor(Date.now() / 1000)

    temp_aliases.push({
        data: card_id,
        ttl: now + TEMP_ALIAS_TTL,
        alias: alias
    })
    return alias
}

function resolve_alias(alias){
    for(let i=0;i<temp_aliases.length;i++){
        let temp_alias = temp_aliases[i]
        if(temp_alias.alias == alias){
            return temp_alias.data
        }
    }
    return undefined
}

function get_aliases(){
    let aliases = []
    temp_aliases.forEach(alias => {
        aliases.push(alias.alias)
    })
    return aliases
}

function remove_alias(target_alias){
    temp_aliases = temp_aliases.filter(alias => alias.alias != target_alias)
}

setInterval(()=>{
    let now = Math.floor(Date.now() / 1000)
    temp_aliases = temp_aliases.filter(alias => alias.ttl > now)
},10000)

module.exports = {
    generate_alias,
    resolve_alias,
    get_aliases,
    remove_alias
}