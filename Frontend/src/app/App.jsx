import "./App.css";
import { Editor } from "@monaco-editor/react";
import { MonacoBinding } from "y-monaco";
import { useRef, useMemo, useState, useEffect } from "react";
import * as Y from "yjs";
import { SocketIOProvider } from "y-socket.io";

function App() {
  const editorRef = useRef(null);
  const [username, setUsername] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("username") || "";
  });

  const [users, setUsers] = useState([]);

  // Create a Yjs document and a shared text type for the Monaco editor
  const ydoc = useMemo(() => new Y.Doc(), []);
  const yText = useMemo(() => ydoc.getText("monaco"), [ydoc]);

  // Function to handle the mounting of the Monaco editor and bind it to Yjs
  const handleMount = (editor) => {
    editorRef.current = editor;

    new MonacoBinding(
      yText,
      editorRef.current.getModel(),
      new Set([editorRef.current]),
    );
  };

  // useEffect to set up the Socket.IO provider and handle user awareness
  useEffect(() => {
    if (username) {
      const provider = new SocketIOProvider(
        "http://localhost:3000",
        "monaco",
        ydoc,
        { autoConnect: true },
      );
      provider.awareness.setLocalStateField("user", { username });

      const states = Array.from(provider.awareness.getStates().values());
      setUsers(
        states
          .filter((state) => state.user && state.user.username)
          .map((state) => state.user),
      );

      provider.awareness.on("change", () => {
        const states = Array.from(provider.awareness.getStates().values());
        setUsers(
          states
            .filter((state) => state.user && state.user.username)
            .map((state) => state.user),
        );
      });
      // Clean up on unmount
      function handleBeforeUnload() {
        provider.awareness.setLocalStateField("user", null);
      }

      window.addEventListener("beforeunload", handleBeforeUnload);

      return () => {
        provider.disconnect();
        window.removeEventListener("beforeunload", handleBeforeUnload);
      };
    }
  }, [username]);

  // Function to handle the form submission for joining the editor
  const handleJoin = (e) => {
    e.preventDefault();
    setUsername(e.target.username.value);
    window.history.pushState({}, "", `?username=${e.target.username.value}`);
  };

  // Render the username input form if the username is not set
  if (!username) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-neutral-900">
        <form
          onSubmit={handleJoin}
          className="bg-neutral-800 p-8 rounded-lg shadow-lg"
        >
          <h1 className="text-2xl font-bold text-white mb-4">
            Enter your name
          </h1>
          <input
            type="text"
            className="w-full p-2 rounded-lg border border-gray-700 bg-neutral-900 text-white"
            placeholder="Your name"
            name="username"
          />
          <button className="mt-4 w-full p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700">
            Join
          </button>
        </form>
      </div>
    );
  }

  return (
    <main className="h-screen w-full flex gap-4 items-center justify-center p-4 bg-neutral-900">
      <aside className="h-full w-1/4 bg-gray-100 border-2 border-gray-800 font-mono text-sm rounded-lg p-4">
        <h2 className="text-2xl font-bold p-4 border-b border-gray-300">Users</h2>
        <ul className="p-4">
          {users.map((user, index) => (
            <li key={index} className="p-2 bg-gray-800 text-white rounded mb-2">
              {user.username}
            </li>
          ))}
        </ul>
      </aside>
      <section className="h-full w-3/4 bg-neutral-800 border-2 border-gray-700 rounded-lg overflow-hidden">
        <Editor
          height="100%"
          defaultLanguage="javascript"
          defaultValue="// Write your code here"
          theme="vs-dark"
          onMount={handleMount}
        />
      </section>
    </main>
  );
}

export default App;


