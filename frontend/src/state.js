let login_JWT=null;

export function getJWT(){
    return login_JWT
}
export function setJWT(token){
    login_JWT = token;
}