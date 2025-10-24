// // Token helpers for authentication

let accessToken = sessionStorage.getItem("access") || null;
export function getToken() {
  return accessToken; 
}

export function setToken(token) {
  accessToken=token; 
  try{sessionStorage.setItem("access", token);
} catch{} 
}

export function removeToken() {
  accessToken=null;
  try{
    sessionStorage.removeItem("access"); 
  } catch {} 
}
