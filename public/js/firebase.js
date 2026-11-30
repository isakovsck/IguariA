// Conexão do FRONT-END com o Firebase (usada só para o login).
// O banco de dados não é acessado daqui: quem fala com o Firestore é a API.
// No navegador, sem empacotador (bundler), o Firebase é importado por um
// endereço completo. O import ";firebase/app" que o console do Firebase mostra
// só funciona em projetos com empacotador (Vite, Webpack...).

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";

// Configuração do projeto no Firebase.
// Estes dados não são secretos: eles só identificam o projeto.
const firebaseConfig = {
    apiKey: "AIzaSyC5wEQedlpK_SHsnTySMyS0ukSRSH-Oj6c",
    authDomain: "iguaria-e4692.firebaseapp.com",
    projectId: "iguaria-e4692",
    storageBucket: "iguaria-e4692.firebasestorage.app",
    messagingSenderId: "235885173364",
    appId: "1:235885173364:web:b271ad7097faeb0d15cf21"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Repassamos as funções de autenticação para os outros arquivos
// importarem daqui, sem precisar repetir o endereço do Firebase.
export {
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut,
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";