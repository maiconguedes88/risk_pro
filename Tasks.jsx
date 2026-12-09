import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import {
  collection, doc, addDoc, updateDoc, deleteDoc, getDocs, onSnapshot,
  query, orderBy, serverTimestamp, writeBatch,
} from "firebase/firestore";
import { auth, db } from "./firebase";

export default function Tasks({ user }) {
  const [lists, setLists] = useState([]);
  const [listId, setListId] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [newList, setNewList] = useState("");
  const [text, setText] = useState("");
  const [listMessage, setListMessage] = useState("");

  const listsCol = collection(db, "users", user.uid, "lists");
  const tasksCol = (id) => collection(db, "users", user.uid, "lists", id, "tasks");
  const current = lists.find((l) => l.id === listId);

  useEffect(() => onSnapshot(query(listsCol, orderBy("createdAt")),
    (s) => setLists(s.docs.map((d) => ({ id: d.id, ...d.data() })))), [user.uid]);

  useEffect(() => {
    if (!lists.length) setListId(null);
    else if (!lists.some((l) => l.id === listId)) setListId(lists[0].id);
  }, [lists]);

  useEffect(() => {
    if (!listId) { setTasks([]); return; }
    return onSnapshot(query(tasksCol(listId), orderBy("createdAt")),
      (s) => setTasks(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
  }, [listId, user.uid]);

  async function addList(e) {
    e.preventDefault();
    const name = newList.trim(); if (!name) return;
    setNewList("");
    const ref = await addDoc(listsCol, { name, createdAt: serverTimestamp() });
    setListId(ref.id);
  }
  async function renameList() {
    const name = prompt("Novo nome da lista:", current.name)?.trim();
    if (name) await updateDoc(doc(listsCol, listId), { name });
  }
  async function removeList(list) {
    if (!confirm(`Excluir a lista "${list.name}" e todas as suas tarefas?`)) return;
    const batch = writeBatch(db);
    (await getDocs(tasksCol(list.id))).forEach((d) => batch.delete(d.ref));
    batch.delete(doc(listsCol, list.id));
    await batch.commit();
  }
  async function exportList(list) {
    setListMessage("");
    const popup = window.open("about:blank", "_blank");
    if (!popup) {
      setListMessage("Permita pop-ups para abrir o WhatsApp e exportar a lista.");
      return;
    }
    popup.opener = null;
    try {
      const snapshot = await getDocs(query(tasksCol(list.id), orderBy("createdAt")));
      const taskLines = snapshot.docs.map((task) => {
        const data = task.data();
        return `${data.done ? "✓" : "○"} ${data.text}`;
      });
      const message = [
        `*${list.name}*`,
        "",
        ...(taskLines.length ? taskLines : ["Nenhuma tarefa nesta lista."]),
      ].join("\n");
      popup.location.href = `https://wa.me/?text=${encodeURIComponent(message)}`;
    } catch (error) {
      popup.close();
      console.error("Não foi possível exportar a lista para o WhatsApp.", error);
      setListMessage("Não foi possível carregar as tarefas para exportação.");
    }
  }
  async function addTask(e) {
    e.preventDefault();
    const t = text.trim(); if (!t) return;
    setText("");
    await addDoc(tasksCol(listId), { text: t, done: false, createdAt: serverTimestamp() });
  }
  async function editTask(task) {
    const text = prompt("Editar tarefa:", task.text);
    if (text === null) return;
    const updatedText = text.trim();
    if (!updatedText || updatedText === task.text) return;
    await updateDoc(doc(tasksCol(listId), task.id), { text: updatedText });
  }

  const done = tasks.filter((t) => t.done).length;

  return (
    <div className="app">
      <header className="top glass">
        <strong>Minhas Listas</strong>
        <div className="account">
          <span>{user.displayName || user.email}</span>
          <button className="link" onClick={() => signOut(auth)}>Sair</button>
        </div>
      </header>

      <aside className="side glass">
        <form className="inline" onSubmit={addList}>
          <input value={newList} onChange={(e) => setNewList(e.target.value)} placeholder="Nova lista" maxLength={60} required />
          <button className="mini">Criar</button>
        </form>
        {listMessage && <p className="list-message" role="status">{listMessage}</p>}
        <ul className="lists">
          {lists.map((l) => (
            <li key={l.id} className={`${l.id === listId ? "active " : ""}${l.done ? "done" : ""}`}>
              <button type="button" className="list-select" onClick={() => setListId(l.id)}>{l.name}</button>
              <div className="list-actions">
                <button type="button" className={"list-action toggle" + (l.done ? " is-done" : "")}
                  aria-label={(l.done ? "Reabrir lista: " : "Concluir lista: ") + l.name}
                  title={l.done ? "Reabrir lista" : "Concluir lista"}
                  onClick={() => updateDoc(doc(listsCol, l.id), { done: !l.done })}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m5 12 4 4L19 6" />
                  </svg>
                </button>
                <button type="button" className="list-action remove" aria-label={"Excluir lista: " + l.name}
                  title="Excluir lista e suas tarefas" onClick={() => removeList(l)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 6h18" />
                    <path d="M8 6V4h8v2" />
                    <path d="m19 6-1 14H6L5 6" />
                    <path d="M10 11v5M14 11v5" />
                  </svg>
                </button>
                <button type="button" className="list-action export" aria-label={"Exportar lista para WhatsApp: " + l.name}
                  title="Exportar para WhatsApp" onClick={() => exportList(l)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 16V4" />
                    <path d="m7 9 5-5 5 5" />
                    <path d="M5 13v6h14v-6" />
                  </svg>
                </button>
              </div>
            </li>
          ))}
        </ul>
      </aside>

      <section className="main glass">
        {!current ? (
          <p className="sub">Crie sua primeira lista ao lado para começar.</p>
        ) : (
          <>
            <div className="head">
              <h2>{current.name}</h2>
              <span>
                <button className="link" onClick={renameList}>Renomear</button>
                <button className="link danger" onClick={() => removeList(current)}>Excluir lista</button>
              </span>
            </div>
            <p className="sub">{tasks.length ? `${done} de ${tasks.length} concluídas` : "Nenhuma tarefa ainda. Adicione a primeira abaixo."}</p>
            <form className="inline" onSubmit={addTask}>
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Adicionar tarefa" maxLength={200} required />
              <button className="mini">Adicionar</button>
            </form>
            <ul className="tasks">
              {tasks.map((t) => (
                <li key={t.id} className={t.done ? "done" : ""}>
                  <span>{t.text}</span>
                  <div className="task-actions">
                    <button type="button" className="task-action" aria-label={"Editar tarefa: " + t.text}
                      title="Editar tarefa" onClick={() => editTask(t)}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4Z" />
                      </svg>
                    </button>
                    <button type="button" className={"task-action toggle" + (t.done ? " is-done" : "")}
                      aria-label={(t.done ? "Reabrir tarefa: " : "Concluir tarefa: ") + t.text}
                      title={t.done ? "Reabrir tarefa" : "Concluir tarefa"}
                      onClick={() => updateDoc(doc(tasksCol(listId), t.id), { done: !t.done })}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m5 12 4 4L19 6" />
                      </svg>
                    </button>
                    <button type="button" className="task-action remove"
                      aria-label={"Excluir tarefa: " + t.text} title="Excluir tarefa"
                      onClick={() => deleteDoc(doc(tasksCol(listId), t.id))}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3 6h18" />
                        <path d="M8 6V4h8v2" />
                        <path d="m19 6-1 14H6L5 6" />
                        <path d="M10 11v5M14 11v5" />
                      </svg>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
