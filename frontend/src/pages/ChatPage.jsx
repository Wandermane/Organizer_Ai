import useCurrentUser from '../hooks/useCurrentUser';
import useChat from '../hooks/useChat';
import ChatSidebar from '../components/chat/ChatSidebar';
import ChatWindow from '../components/chat/ChatWindow';

export default function ChatPage() {
  const user = useCurrentUser();
  const {
    chats,
    selectedChat,
    setSelectedChat,
    messages,
    scrollTick,
    createChat,
    sendMessage,
  } = useChat(user);

  return (
    <div className="flex min-h-screen overflow-hidden bg-white shadow-xs">
      <ChatSidebar
        chats={chats}
        selectedChat={selectedChat}
        onSelect={setSelectedChat}
        onCreate={createChat}
      />
      <ChatWindow
        chat={selectedChat}
        messages={messages}
        currentUserId={user.user_id}
        scrollTick={scrollTick}
        onSend={sendMessage}
      />
    </div>
  );
}
