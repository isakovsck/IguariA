import express, {NextFunction, Request, Response} from "express"
import {auth, db} from "./firebase"

const app = express();
const PORTA = 3000;

app.use(express.json());
app.use(express.static("Public"));

app.get("/", (req, res) => {
    res.redirect("/index.html");
});

const produtos = db.collection("produtos")

interface Produto {
    nome:string,
    descricao:string,
    preco: number,
    img:string,
    colecao:string,
    quantidade:number,
    tamanhos:string[]
}

const TAMANHOS = ["PP", "P", "M", "G", "GG"];

function validar(produto:Produto):string{
    if(typeof produto.nome !== "string" || produto.nome.trim() === ""){
        return "Informe o nome do produto";
    }


    if(typeof produto.descricao !== "string" || produto.descricao.trim() === ""){
        return "Informe a descrição do produto";
    }

    if(typeof produto.preco !== "number" || produto.preco <= 0){
        return "Informe um preço para o produto";
    }

    if(typeof produto.img !== "string" || produto.img.trim() === ""){
        return "Informe a imagem do produto";
    }

    if(typeof produto.colecao !== "string" || produto.colecao.trim() === ""){
        return "Informe a coleção do produto";
    }

    if(!Number.isInteger(produto.quantidade) || produto.quantidade < 0){
        return "Informe uma quantidade válida (número inteiro, 0 ou mais)";
    }

    if(!Array.isArray(produto.tamanhos) || produto.tamanhos.length === 0
        || !produto.tamanhos.every((t) => TAMANHOS.includes(t))){
        return "Escolha pelo menos um tamanho válido";
    }

    return "";
}

// Middleware (função intermediária) que protege as rotas do administrador.
//
// O front-end faz login no Firebase Authentication e recebe um token.
// Em cada requisição protegida ele envia esse token no cabeçalho:
//
// Authorization: Bearer &lt;token&gt;
//
// Aqui o servidor confere com o Firebase se o token é verdadeiro.
async function autenticar(req: Request, res: Response, next: NextFunction) {
    const cabecalho = req.headers.authorization ?? "";
    const token = cabecalho.replace("Bearer ", "");

    try {
        await auth.verifyIdToken(token);
        next(); // tudo certo: segue para a rota
    } catch {
        res.status(401).json({ erro: "Você precisa estar logado." });
    }
}

// ---------- Rotas públicas (qualquer visitante) ----------
app.get("/api/produtos", async(req, res) => {
    const resultado = await produtos.orderBy("criadoEm", "desc").get();
    const lista = resultado.docs.map((obj) => ({id: obj.id, ...obj.data()}));
    res.status(200).json(lista);
})

app.get("/api/produtos/:id", async(req, res) => {
    const id = String(req.params.id);
    const produto = await produtos.doc(id).get();

    if(!produto.exists){
        res.status(404).json({erro: "Produto não cadastrado"});
        return;
    }
    res.status(200).json({id: produto.id, ...produto.data()});
})

// ---------- Rotas protegidas (precisam de login) ----------
// O middleware &quot;autenticar&quot; roda antes da função da rota.
app.post("/api/produtos", autenticar, async(req, res) => {
    const {nome, descricao, preco, img, colecao, quantidade, tamanhos} = req.body ?? {};
    const produto = {
        nome,
        descricao,
        preco,
        img,
        colecao,
        quantidade,
        tamanhos
    }

    const erro = validar(produto);
    if(erro){
        res.status(400).json({erro});
        return;
    }

    const ref = await produtos.add({ ...produto, criadoEm: new Date() });
    res.status(201).json({ id: ref.id, ...produto });
})

app.put("/api/produtos/:id", autenticar, async(req, res) => {
    const {nome, descricao, preco, img, colecao, quantidade, tamanhos} = req.body ?? {};
    const produto = {
        nome,
        descricao,
        preco,
        img,
        colecao,
        quantidade,
        tamanhos
    }

    const erro = validar(produto);
    if(erro){
        res.status(400).json({erro});
        return;
    }

    const ref = produtos.doc(String(req.params.id));
    const doc = await ref.get();
    if(!doc.exists){
        res.status(404).json({erro: "Produto não encontrado."});
        return;
    }

    await ref.update({...produto})
    res.json({id: doc.id, ...produto})
})

app.delete("/api/produtos/:id", autenticar, async(req,res) => {
    const ref = produtos.doc(String(req.params.id));
    const doc = await ref.get();
    if(!doc.exists){
        res.status(404).json({erro: "Item não encontrado."})
        return;
    }

    await ref.delete();
    res.status(204).send();
})

app.use((erro:Error, req:Request, res:Response, next:NextFunction) => {
    console.log(erro);
    res.status(500).json({erro: "erro externo no servidor."})
})

app.listen(PORTA, (error) => {
    if(error){
        console.log("A porta ja ta em uso.");
        process.exit(1);
    }
    console.log("IguariA ta de pé. Aberta em http://localhost:3000");
})