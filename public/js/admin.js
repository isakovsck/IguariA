// Painel do administrador: CRUD de produtos.

import { auth, onAuthStateChanged, signOut } from "./firebase.js";

const painel = document.querySelector("#painel");
const emailUsuario = document.querySelector("#email-usuario");
const botaoSair = document.querySelector("#botao-sair");
const menuListar = document.querySelector("#menu-listar");
const menuCadastrar = document.querySelector("#menu-cadastrar");
const telaLista = document.querySelector("#tela-lista");
const telaFormulario = document.querySelector("#tela-formulario");
const mensagem = document.querySelector("#mensagem");
const lista = document.querySelector("#lista-produto");
const aviso = document.querySelector("#aviso");
const modelo = document.querySelector("#modelo-item");
const formulario = document.querySelector("#form-produto");
const tituloForm = document.querySelector("#titulo-form");
const botaoSalvar = document.querySelector("#botao-salvar");
const botaoCancelar = document.querySelector("#botao-cancelar");

let idEmEdicao = null;

// Faz uma requisição para a API enviando o token do usuário logado.
// É esse token que o middleware "autenticar" confere no servidor.
async function chamarApi(metodo, caminho, produto) {
    const token = await auth.currentUser.getIdToken();

    const resposta = await fetch(`/api/produtos${caminho}`, {
        method: metodo,
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: produto ? JSON.stringify(produto) : undefined,
    });
        
    if (resposta.status === 204) return null; // apagou: não há corpo na resposta

    const dados = await resposta.json();
    if (!resposta.ok) throw new Error(dados.erro);
    return dados;
}

function mostrarMensagem(texto, ehErro = false){
    mensagem.textContent = texto;
    mensagem.className = ehErro ? "mensagem mensagem-erro" : "mensagem";
    mensagem.hidden = false;
}

function mostrarTela(nome){
    telaLista.hidden = nome !=="lista";
    telaFormulario.hidden = nome !== "formulario";

    const cadastrando = nome === "formulario" && idEmEdicao === null;
    menuCadastrar.classList.toggle("ativo", cadastrando);
    menuListar.classList.toggle("ativo", !cadastrando);
}

function limparFormulario() {
    idEmEdicao = null;
    formulario.reset();
    tituloForm.textContent = "Novo produto";
    botaoSalvar.textContent = "Cadastrar produto";
}

function abrirLista() {
    limparFormulario();
    mensagem.hidden = true;
    mostrarTela("lista");
}

menuListar.addEventListener("click", abrirLista);
botaoCancelar.addEventListener("click", abrirLista);

menuCadastrar.addEventListener("click", () => {
    limparFormulario();
    mensagem.hidden = true;
    mostrarTela("formulario");
});

function criarItem(produto) {
    const item = modelo.content.cloneNode(true);
    const preco = produto.preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    item.querySelector(".item-foto").src = produto.img;
    item.querySelector(".item-nome").textContent = produto.nome;
    item.querySelector(".item-detalhes").textContent = `${preco} · ${produto.quantidade} un.`;
    item.querySelector(".botao-editar").addEventListener("click", () => iniciarEdicao(produto));
    item.querySelector(".botao-excluir").addEventListener("click", () => excluir(produto));
    return item;
}

async function carregarProdutos() {
    try {
        const produtos = await chamarApi("GET", "");
        lista.replaceChildren();
        for (const produto of produtos) {
            lista.append(criarItem(produto));
        }
        aviso.textContent = "Nenhum produto cadastrado ainda.";
        aviso.hidden = produtos.length > 0;
    } catch (erro) {
        aviso.textContent = erro.message;
        aviso.hidden = false;
    }
}

function iniciarEdicao(produto) {
    idEmEdicao = produto.id;
    formulario.nome.value = produto.nome;
    formulario.descricao.value = produto.descricao;
    formulario.preco.value = produto.preco;
    formulario.quantidade.value = produto.quantidade;
    formulario.img.value = produto.img;
    formulario.colecao.value = produto.colecao;
    for (const caixa of formulario.querySelectorAll('[name="tamanhos"]')) {
        caixa.checked = (produto.tamanhos ?? []).includes(caixa.value);
    }
    tituloForm.textContent = "Editar produto";
    botaoSalvar.textContent = "Salvar alterações";
    mensagem.hidden = true;
    mostrarTela("formulario");
}

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const produto = {
        nome: formulario.nome.value,
        descricao: formulario.descricao.value,
        preco: Number(formulario.preco.value),
        quantidade: Number(formulario.quantidade.value),
        img: formulario.img.value,
        colecao: formulario.colecao.value,
        tamanhos: [...formulario.querySelectorAll('[name="tamanhos"]:checked')].map((c) => c.value),
    };

    try {
        if (idEmEdicao === null) {
            await chamarApi("POST", "", produto);
            mostrarMensagem("Produto cadastrado.");
        } else {
            await chamarApi("PUT", `/${idEmEdicao}`, produto);
            mostrarMensagem("Produto atualizado.");
        }

        limparFormulario();
        mostrarTela("lista");
        await carregarProdutos();
    } catch (erro) {
        mostrarMensagem(erro.message, true);
    }
});

async function excluir(produto) {
    const confirmou = window.confirm(`Excluir "${produto.nome}"?`);
    if (!confirmou) return;

    try {
        await chamarApi("DELETE", `/${produto.id}`);
        mostrarMensagem("Produto excluído.");
        await carregarProdutos();
    } catch (erro) {
        mostrarMensagem(erro.message, true);
    }
}

// ---------- Login e logout ----------
// Roda sempre que o estado do login muda (entrou, saiu ou abriu a página).
onAuthStateChanged(auth, (usuario) => {
    if (!usuario) {
        window.location.href = "login.html"; // sem login não entra no painel
        return;
    }
    
    emailUsuario.textContent = usuario.email;
    painel.hidden = false;
    carregarProdutos();
});

botaoSair.addEventListener("click", () => signOut(auth));
