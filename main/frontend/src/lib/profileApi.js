import api from './api';

export async function me() {
  return api.get("me/");
}

export async function updateProfile(payload) {
    return api.post("update-profile/", payload);
}
  
// LOOKUPS 
export async function getLookups() {
    return api.get("lookups/");
}

// PHOTOS 
export async function uploadPhoto(data) {
    return api.post("photos/", data);
}

export async function getPhotos() {
    return api.get("photos/");
}

export async function deletePhoto(photo_id) {
    return api.delete("photos/", { data: { photo_id } });
}

//PROMPTS 
export async function getPrompts() {
    return api.get("prompts/"); 
}

export async function getPromptResponses() {
    return api.get("prompts/responses/"); 
}

export async function savePromptResponse(data) {
    return api.post("prompts/responses/", data);
}

export async function getNextProfile(after) {
    const url = after ? `matches/next/?after=${after}` : "matches/next/";
    return api.get(url);
}

// REPORTS
export const getReportReasons = async () => {
    return api.get("report-reasons"); 
};

export const reportUser = async (userId, reasonId, description = "") => {
    return api.post("report", {
        reported: userId,
        reason: reasonId,
        description,
    });
};