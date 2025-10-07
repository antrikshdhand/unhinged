// Token helpers for authentication
let accessToken = null;

export function getToken() {
  return accessToken;
}

export function setToken(token) {
  accessToken=token;
}

export function removeToken() {
  accessToken=null;
}
