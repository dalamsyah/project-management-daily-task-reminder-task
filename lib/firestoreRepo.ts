import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
} from "firebase/firestore";
import { getDb } from "./firebase";
import type { Repo } from "./repo";
import type { Column, Task } from "./types";
import { DEFAULT_COLUMNS } from "./types";

/** Data per user: users/{uid}/columns/{id} dan users/{uid}/tasks/{id} */
export function createFirestoreRepo(uid: string): Repo {
  const db = getDb();
  const colRef = collection(db, "users", uid, "columns");
  const taskRef = collection(db, "users", uid, "tasks");
  let seeded = false;

  return {
    subscribe(cb) {
      let columns: Column[] | null = null;
      let tasks: Task[] | null = null;
      const push = () => {
        if (columns && tasks) cb({ columns, tasks });
      };

      const u1 = onSnapshot(colRef, (snap) => {
        columns = snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Column);
        if (columns.length === 0 && !seeded) {
          seeded = true;
          DEFAULT_COLUMNS.forEach((c) => setDoc(doc(colRef, c.id), c));
        }
        push();
      });
      const u2 = onSnapshot(taskRef, (snap) => {
        tasks = snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Task);
        push();
      });
      return () => {
        u1();
        u2();
      };
    },
    saveTask: (t) => void setDoc(doc(taskRef, t.id), t),
    deleteTask: (id) => void deleteDoc(doc(taskRef, id)),
    saveColumn: (c) => void setDoc(doc(colRef, c.id), c),
    deleteColumn: (id) => void deleteDoc(doc(colRef, id)),
  };
}
