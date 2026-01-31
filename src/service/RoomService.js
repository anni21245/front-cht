import { httpClient } from "../config/AxiosHelper";

// Create a new chat room
export const createRoom = async (roomData) => {
  try {
    const response = await httpClient.post("/api/v1/rooms", roomData);
    return response.data;
  } catch (error) {
    console.error("Failed to create room:", error);
    throw error;
  }
};

// Join an existing chat room
export const joinChatApi = async (roomId) => {
  try {
    const response = await httpClient.get(`/api/v1/rooms/${roomId}`);
    return response.data;
  } catch (error) {
    console.error("Failed to join chat:", error);
    throw error;
  }
};

// ✅ Fetch messages from a specific room (corrected path)
export const getMessages = async (roomId, size = 50, page = 0) => {
  try {
    const response = await httpClient.get(`/api/v1/rooms/${roomId}/messages?size=${size}&page=${page}`);
    return response.data;
  } catch (error) {
    console.error("Failed to load messages:", error);
    throw error;
  }
};
