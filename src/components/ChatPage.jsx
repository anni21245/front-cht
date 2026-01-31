import React, { useEffect, useRef, useState } from "react";
import { MdAttachFile, MdSend } from "react-icons/md";
import useChatContext from "../context/ChatContext";
import { useNavigate } from "react-router";
import { baseURL } from "../config/AxiosHelper";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import toast from "react-hot-toast";
import { getMessages } from "../service/RoomService";
import { timeAgo } from "../config/helper";

const ChatPage = () => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [stompClient, setStompClient] = useState(null);

  const {
    roomId,
    currentUser,
    connected,
    setConnected,
    setRoomId,
    setCurrentUser,
  } = useChatContext();

  const navigate = useNavigate();
  const chatBoxRef = useRef();

  // Redirect if not connected
  useEffect(() => {
    if (!connected || !roomId || !currentUser) {
      navigate("/");
    }
  }, [connected, roomId, currentUser, navigate]);

  // Load initial messages
  useEffect(() => {
    async function loadMessages() {
      try {
        const data = await getMessages(roomId);
        setMessages(data);
      } catch (error) {
        console.error("Error loading messages", error);
        toast.error("Failed to load messages");
      }
    }
    if (roomId) loadMessages();
  }, [roomId]);

  // Auto scroll
  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTo({
        top: chatBoxRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  const handleLogout = () => {
    if (stompClient?.connected) stompClient.deactivate();
    setConnected(false);
    setRoomId("");
    setCurrentUser("");
    navigate("/");
  };

  // WebSocket connection
  useEffect(() => {
    const socket = new SockJS(`${baseURL}/chat`);
    const client = new Client({
      webSocketFactory: () => socket,
      onConnect: () => {
        setStompClient(client);
        toast.success("Connected to WebSocket");

        client.subscribe(`/topic/room/${roomId}`, (msg) => {
          const newMsg = JSON.parse(msg.body);
          setMessages((prev) => {
            const isDuplicate =
              prev.length &&
              prev[prev.length - 1].sender === newMsg.sender &&
              prev[prev.length - 1].content === newMsg.content;
            return isDuplicate ? prev : [...prev, newMsg];
          });
        });
      },
      onStompError: (frame) => {
        console.error("STOMP Error:", frame);
        toast.error("WebSocket error");
      },
    });

    client.activate();
    return () => {
      if (client.connected) client.deactivate();
    };
  }, [roomId]);

  const sendMessage = () => {
    if (stompClient && input.trim()) {
      const msg = { sender: currentUser, content: input, roomId };
      stompClient.publish({
        destination: `/app/sendMessage/${roomId}`,
        body: JSON.stringify(msg),
      });
      setInput("");
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100 dark:bg-gray-900">
      {/* Header */}
      <header className="flex justify-between items-center bg-white dark:bg-gray-900 dark:text-white shadow px-6 py-4">
        <div>
          <h1 className="text-xl font-semibold">
            Room: <span className="text-blue-500">{roomId || "Unknown"}</span>
          </h1>
        </div>
        <div>
          <h1 className="text-xl font-semibold">
            User: <span className="text-green-400">{currentUser || "Guest"}</span>
          </h1>
        </div>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-700 text-white px-4 py-2 rounded-full transition"
        >
          Leave Room
        </button>
      </header>

      {/* Chat messages */}
      <main
        ref={chatBoxRef}
        className="flex-1 overflow-auto px-6 py-4 space-y-2 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-200 dark:scrollbar-track-gray-800"
      >
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.sender === currentUser ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-xs p-3 rounded-xl shadow ${
                message.sender === currentUser
                  ? "bg-green-900 text-white"
                  : "bg-gray-700 text-white"
              }`}
            >
              <div className="flex items-start gap-2">
                <img
                  className="h-10 w-10 rounded-full"
                  src="/src/assets/54b19ada-d53e-4ee9-8882-9dfed1bf1396.jpg"
                  alt=""
                />
                <div className="flex flex-col">
                  <p className="font-bold text-sm">{message.sender}</p>
                  <p>{message.content}</p>
                  <p className="text-xs text-gray-300 dark:text-gray-400">
                    {timeAgo(message.timeStamp)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </main>

      {/* Input bar */}
      <div className="bg-white dark:bg-gray-900 px-6 py-3 border-t dark:border-gray-700">
        <div className="flex items-center gap-2 max-w-4xl mx-auto">
          <input
            type="text"
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 px-4 py-2 rounded-full border dark:border-gray-700 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button className="bg-purple-600 hover:bg-purple-700 p-3 rounded-full text-white">
            <MdAttachFile size={20} />
          </button>
          <button
            onClick={sendMessage}
            className="bg-green-600 hover:bg-green-700 p-3 rounded-full text-white"
          >
            <MdSend size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;

/*
import React, { useEffect, useRef, useState } from "react";
import { MdAttachFile, MdSend } from "react-icons/md";
import useChatContext from "../context/ChatContext";
import { useNavigate } from "react-router";
import { baseURL } from "../config/AxiosHelper";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import toast from "react-hot-toast";
import { getMessages } from "../service/RoomService";
import { timeAgo } from "../config/helper";

const ChatPage = () => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [stompClient, setStompClient] = useState(null);

  const {
    roomId,
    currentUser,
    connected,
    setConnected,
    setRoomId,
    setCurrentUser,
  } = useChatContext();

  const navigate = useNavigate();
  const chatBoxRef = useRef();

  useEffect(() => {
    if (!connected || !roomId || !currentUser) {
      navigate("/");
    }
  }, [connected, roomId, currentUser, navigate]);

  useEffect(() => {
    async function loadMessages() {
      try {
        const data = await getMessages(roomId);
        setMessages(data);
      } catch (error) {
        console.error("Error loading messages", error);
        toast.error("Failed to load messages");
      }
    }
    if (roomId) loadMessages();
  }, [roomId]);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scroll({
        top: chatBoxRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  const handleLogout = () => {
    if (stompClient?.connected) {
      stompClient.deactivate();
    }
    setConnected(false);
    setRoomId("");
    setCurrentUser("");
    navigate("/");
  };

  useEffect(() => {
    const socket = new SockJS(`${baseURL}/chat`);
    const client = new Client({
      webSocketFactory: () => socket,
      onConnect: () => {
        setStompClient(client);
        toast.success("Connected to WebSocket");

        client.subscribe(`/topic/room/${roomId}`, (msg) => {
          const newMsg = JSON.parse(msg.body);
          setMessages((prev) => {
            const isDuplicate =
              prev.length &&
              prev[prev.length - 1].sender === newMsg.sender &&
              prev[prev.length - 1].content === newMsg.content;
            return isDuplicate ? prev : [...prev, newMsg];
          });
        });
      },
      onStompError: (frame) => {
        console.error("STOMP Error:", frame);
        toast.error("WebSocket error");
      },
    });

    client.activate();

    return () => {
      if (client.connected) client.deactivate();
    };
  }, [roomId]);

  const sendMessage = () => {
    if (stompClient && input.trim()) {
      const msg = {
        sender: currentUser,
        content: input,
        roomId,
      };

      stompClient.publish({
        destination: `/app/sendMessage/${roomId}`,
        body: JSON.stringify(msg),
      });

      setInput("");
    }
  };

  return (
    <div>
      <header className="dark:border-gray-700 w-full border py-5 shadow flex justify-around items-center bg-white dark:bg-gray-900 dark:text-white">
        <div>
          <h1 className="text-xl font-semibold">
            Room: <span>{roomId || "Unknown"}</span>
          </h1>
        </div>
        <div>
          <h1 className="text-xl font-semibold">
            User: <span>{currentUser || "Guest"}</span>
          </h1>
        </div>
        <div>
          <button
            onClick={handleLogout}
            className="dark:bg-red-500 dark:hover:bg-red-700 bg-red-500 hover:bg-red-700 text-white px-3 py-2 rounded-full transition"
          >
            Leave Room
          </button>
        </div>
      </header>

      <div className="w-full max-w-4xl mx-auto">
        <main
          ref={chatBoxRef}
          className="pt-1 px-4 border dark:border-slate-500 h-screen overflow-auto"
        >
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.sender === currentUser ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`my-2 ${message.sender === currentUser ? "bg-green-900" : "bg-gray-700"} p-2 max-w-xs rounded`}
              >
                <div className="flex flex-row">
                  <img className="h-10 w-10" src="https://avatar.iran.liara.run/public/7" alt="" />
                  <div className="flex flex-col gap-1 ml-2">
                    <p className="text-sm font-bold">{message.sender}</p>
                    <p>{message.content}</p>
                    <p className="text-xs text-gray-400">{timeAgo(message.timeStamp)}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </main>
      </div>

      <div className="fixed bottom-2 w-full px-1.5 mr-9">
        <div className=" ml-5 h-full px-6 py-2 flex items-center justify-between gap-4 rounded-2xl shadow-lg border border-gray-300 dark:border-gray-700 w-full max-w-4xl mx-auto dark:bg-gray-900 bg-white transition-all">
          <input
            type="text"
            placeholder="Type your message here ..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="dark:border-gray-700 w-full dark:bg-gray-900 px-3 py-2 rounded h-full focus:ring-0"
          />
          <div className="flex gap-1">
            <button className="dark:bg-purple-600 h-10 w-15 flex justify-center items-center rounded-full">
              <MdAttachFile size={20} />
            </button>
            <button
              onClick={sendMessage}
              className="dark:bg-green-600 h-10 w-15 flex justify-center items-center rounded-full"
            >
              <MdSend size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
*/