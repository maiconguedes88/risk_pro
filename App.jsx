import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";
import Background from "./Background.jsx";
import Auth from "./Auth.jsx";
import Tasks from "./Tasks.jsx";

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = ainda carregando
  const [, refresh] = useState(0);
  useEffect(() => onAuthStateChanged(auth, setUser), []);

  return (
    <>
      <Background />
      {user === undefined ? (
        <p className="loading">Carregando…</p>
      ) : user ? (
        <Tasks user={user} />
      ) : (
        <Auth onProfile={() => refresh((n) => n + 1)} />
      )}
    </>
  );
}
