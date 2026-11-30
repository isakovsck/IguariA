const lista = document.querySelector("#lista-produtos");
const aviso = document.querySelector("#aviso");
const modelo = document.querySelector("#modelo-produto");

function criarCartao(produto){
    const cartao = modelo.content.cloneNode(true);

    cartao.querySelector(".produto-foto").src = produto.img;
    cartao.querySelector(".produto-nome").textContent = produto.nome;
    cartao.querySelector(".produto-descricao").textContent = produto.descricao
    cartao.querySelector(".produto-tamanhos").textContent = (produto.tamanhos ?? []).join(" · ");
    cartao.querySelector(".preco").textContent = produto.preco.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

    const etiqueta = cartao.querySelector(".etiqueta");
    if(produto.quantidade > 0){
        etiqueta.textContent = `${produto.quantidade} em estoque`;

    } else{
        etiqueta.textContent = "Esgotado";
        etiqueta.classList.add("etiqueta-esgotado")
    }

    return cartao;
}

async function carregarProdutos() {
    try{
        const resposta = await fetch("/api/produtos");
        const produtos = await resposta.json();

        if(produtos.length === 0){
            aviso.textContent = "Nenhum produto cadastrado ainda."
            return;
        }

        aviso.hidden = true

        for(const produto of produtos){
            lista.append(criarCartao(produto));
        }

    }catch{
        aviso.textContent = "Não foi possível carregar os produtos. tente novamente mais tarde"
    }
}

carregarProdutos();