// History storage: Firestore when Firebase is configured (per anonymous
// user, collection `users/{uid}/history`), localStorage otherwise so the
// feature works in demo mode too.

import { collection, addDoc, query, orderBy, limit, getDocs, serverTimestamp } from 'firebase/firestore';
import { firebaseState } from './firebase.js';

const LOCAL_KEY = 'snapbrief.history.v1';

function localList() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
  } catch {
    return [];
  }
}

function localSave(entry) {
  const list = [entry, ...localList()].slice(0, 50);
  localStorage.setItem(LOCAL_KEY, JSON.stringify(list));
}

export async function saveHistory(entry) {
  const record = { ...entry, createdAt: Date.now() };
  if (firebaseState.configured && firebaseState.db && firebaseState.user) {
    try {
      await addDoc(collection(firebaseState.db, 'users', firebaseState.user.uid, 'history'), {
        ...record,
        createdAt: serverTimestamp(),
      });
      return 'firestore';
    } catch {
      localSave(record);
      return 'local';
    }
  }
  localSave(record);
  return 'local';
}

export async function listHistory(max = 20) {
  if (firebaseState.configured && firebaseState.db && firebaseState.user) {
    try {
      const q = query(
        collection(firebaseState.db, 'users', firebaseState.user.uid, 'history'),
        orderBy('createdAt', 'desc'),
        limit(max),
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    } catch {
      return localList().slice(0, max);
    }
  }
  return localList().slice(0, max);
}
