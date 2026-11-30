import {readFileSync} from "node:fs"
import {cert, initializeApp} from "firebase-admin/app"
import {getAuth} from "firebase-admin/auth"
import {getFirestore} from "firebase-admin/firestore"

const chave = JSON.parse(readFileSync("./serviceAccountKey.json", "utf8"));
initializeApp({credential: cert(chave)});

export const db = getFirestore();
export const auth = getAuth();

