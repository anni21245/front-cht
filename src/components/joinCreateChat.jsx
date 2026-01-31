import React, { useState } from "react";
import chatIcon from "../assets/chat.png";
import toast from "react-hot-toast";
import { createRoom as createRoomApi, joinChatApi } from "../service/RoomService";
import useChatContext from "../context/ChatContext";
import { useNavigate } from "react-router-dom";

const JoinCreateChat = () => {
  const [detail, setDetail] = useState({
    userName: "",
    roomId: "",
  });

  const {
    roomId,
    userName,
    connected,
    setRoomId,
    setCurrentUser,
    setConnected,
  } = useChatContext();

  const navigate = useNavigate();

  function handleFormInputChange(event) {
    setDetail({
      ...detail,
      [event.target.name]: event.target.value,
    });
  }

  function validateForm() {
    if (detail.roomId === "" || detail.userName === "") {
      toast.error("Invalid input!!");
      return false;
    }
    return true;
  }
  async function joinChat() {
    if (validateForm()) {
      try {
        const room = await joinChatApi(detail.roomId);
        toast.success("Joined...");
        setCurrentUser(detail.userName);
        setRoomId(room.roomId); // ✅ use 'room' instead of 'response'
        setConnected(true);
        navigate("/chat");
      } catch (error) {
        console.error("Error joining chat:", error);
        toast.error("Failed to join room");
      }
    }
  }
  

  async function handleCreateRoom() {
    if (validateForm()) {
      console.log(detail);
  
      try {
        const response = await createRoomApi(detail); // Pass full detail (roomId & userName)
        console.log("API response:", response);       // Log for debugging
  
        toast.success("Room created successfully");
  
        if (response && response.roomId) {
          setCurrentUser(detail.userName);
          setRoomId(response.roomId);  // ✅ from response directly
          setConnected(true);
          navigate("/chat");
        } else {
          toast.error("Invalid response from server");
          console.warn("Room creation failed: no roomId in response");
        }
      } catch (error) {
        console.log(error);
        console.log("Error in creating room");
        toast.error("Failed to create room");
      }
    }
  }
  

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 px-4">
      <div className="border p-8 w-full max-w-md rounded-xl shadow-lg bg-white dark:bg-gray-800">
        <div className="flex items-center justify-center p-4">
          <img src={chatIcon} className="w-16 mx-0" alt="Chat Icon" />
        </div>
        <h1 className="text-3xl font-bold text-center mb-6 text-gray-800 dark:text-white">
          Join or Create a Room
        </h1>

        {/* Name input */}
        <div className="mb-4">
          <label
            htmlFor="username"
            className="block font-medium mb-2 text-gray-700 dark:text-gray-300"
          >
            Your Name
          </label>
          <input
            onChange={handleFormInputChange}
            value={detail.userName}
            type="text"
            name="userName"
            id="username"
            placeholder="Enter your name"
            className="w-full dark:bg-gray-700 dark:text-white px-4 py-2 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Room input */}
        <div className="mb-6">
          <label
            htmlFor="room"
            className="block font-medium mb-2 text-gray-700 dark:text-gray-300"
          >
            Room Name
          </label>
          <input
            name="roomId"
            onChange={handleFormInputChange}
            value={detail.roomId}
            type="text"
            id="room"
            placeholder="Enter room name"
            className="w-full dark:bg-gray-700 dark:text-white px-4 py-2 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-between">
          <button
            onClick={joinChat}
            className="w-[48%] px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-800 transition-all"
          >
            Join Room
          </button>
          <button
            onClick={handleCreateRoom}
            className="w-[48%] px-4 py-2 bg-orange-500 text-white rounded-full hover:bg-orange-700 transition-all"
          >
            Create Room
          </button>
        </div>
      </div>
    </div>
  );
};

export default JoinCreateChat;
