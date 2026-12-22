"use client";

import { useEffect, useMemo, useState } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { firebaseConfigured, getFirebaseAuth } from "@/lib/firebase";
import { createFirestoreRepo } from "@/lib/firestoreRepo";
import { createLocalRepo } from "@/lib/repo";
import Workspace from "./Workspace";

export default function App() {
  return firebaseConfigured ? <CloudApp /> : <LocalApp />;
}

function LocalApp() {
  const [repo] = useState(() => createLocalRepo());
  return (
    <Workspace
      repo={repo}
      banner={
        <p className="mb-4 rounded-lg bg-slate-200 px-3 py-2 text-xs text-slate-600">
          Mode lokal: data hanya tersimpan di browser ini. Isi konfigurasi Firebase (lihat
          README) untuk sinkron antar perangkat.
        </p>
      }
    />
  );
}

function CloudApp() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [error, setError] = useState("");

  useEffect(() => onAuthStateChanged(getFirebaseAuth(), setUser), []);

  const uid = user?.uid;
  const repo = useMemo(() => (uid ? createFirestoreRepo(uid) : null), [uid]);

  if (user === undefined) return <p className="p-8 text-slate-400">Memuat...</p>;

  if (!user || !repo) {
    return (
      <div className="mx-auto mt-24 max-w-sm rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="mb-2 text-2xl font-bold">Daily Task</h1>
        <p className="mb-6 text-sm text-slate-500">Masuk untuk membuka board Anda.</p>
        <button
          onClick={() =>
            signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider()).catch((e) =>
              setError(e?.message ?? "Gagal masuk")
            )
          }
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
        >
          Masuk dengan Google
        </button>
        {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
      </div>
    );
  }

  return (
    <Workspace
      repo={repo}
      right={
        <>
          <span className="text-slate-500">{user.email}</span>
          <button
            onClick={() => signOut(getFirebaseAuth())}
            className="rounded-lg px-3 py-1.5 text-slate-600 hover:bg-slate-200"
          >
            Keluar
          </button>
        </>
      }
    />
  );
}
