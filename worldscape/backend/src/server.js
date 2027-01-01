import dotenv from "dotenv"; // biblioteca dotenv

import express from "express"; // cria e gerencia o servidor e as rotas da API

import bcrypt from "bcrypt"; // criptografa as senhas 

import jwt from "jsonwebtoken"; // cria e verifica tokens JWT p/ autenticar users

import cors from "cors"; // permite q o front acesse o back mesmo qnd estão em origens diferentes

import multer from "multer"; // recebe arquivos enviados pelo front, como os icons

import path from "path"; // trabalha com caminhos de arquivos e pastas

import fs from "fs"; // permite acessar e manipular o sistema de arquivos, como criar pastas, verificar se existem e ler ou exluir arquivos

import { fileURLToPath } from "url"; // converte a url do arquivo em um caminho do sistema

import { db, addUser, getUserByNick, findUserByNick, getUserById, getUserByNickOrEmail, deleteUserById, addItem, verificarItem, getItemsUsersByUserId, updateItem, updatePosition, updateUserProfile, deleteItem, addBookToCatalog, getBooksFromCatalog, getLastPosition } from "./database.js";

const __filename = fileURLToPath(import.meta.url); // obtém o caminho completo do arquivo atual
const __dirname = path.dirname(__filename); // obtém o caminho da pasta onde o arquivo atual está localizado

// carrega as variáveis de ambiente do arquivo .env
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

const app = express();

const uploadDir = path.join(__dirname, "uploads"); // pasta onde as imgs (icons) serão salvas

// verifica se a pasta ja existe
if (!fs.existsSync(uploadDir)) {
    // cria a pasta caso ainda ñ exista
    fs.mkdirSync(uploadDir, { recursive: true });
}

// configura o armazenamento no disco
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    // gera um nome único p/ cada img
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const fileName = `${Date.now()}${extension}`;

        cb(null, fileName);
    }
});

// configura como os arquivos enviados serão recebidos e armazenados
const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Formato inválido! Escolha JPG, JPEG ou WEBP."))
        }
    }
}); 

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(uploadDir));

app.get("/", (req, res) => {
    res.json({ message: "Escape API funcionando!" });
});

app.post("/test", (req, res) => {
    console.log(req.body);

    res.json({
        message: "Dados recebidos!"
    });
});

// CRIAR CONTA
app.post("/users", async (req, res) => {
    const nick = req.body.nick?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!nick || !email || !password) {
        return res.status(400).json({
            message: "Nick, email e senha são obrigatórios!"
        });
    }

    if (nick.length < 3) {
        return res.status(400).json({
            message: "O nick deve ter pelo menos 3 caracteres!"
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            message: "A senha deve ter pelo menos 6 caracteres!"
        });
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailValido.test(email)) {
        return res.status(400).json({
            message: "Digite um email válido!"
        });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    try {
        addUser.run(nick, passwordHash, email);

        res.json({
        message: "Usuário criado com sucesso!",
        nick
        });
    } catch (error) {
        if (error.message.includes("users.email")) {
            return res.status(400).json({
                message: "Esse email já está cadastrado!"
            });
        }

        if (error.message.includes("users.nick")) {
            return res.status(400).json({
                message: "Esse nick já existe!"
            });
        }

        console.error(error);

        res.status(500).json({
            message: "Erro ao criar usuário!"
        });
    }
});

// FAZER LOGIN
app.post("/login", async (req, res) => {
    const identificador = req.body.identificador?.trim();
    const password = req.body.password;

    if (!identificador || !password) {
        return res.status(400).json({
            message: "Nick ou email e senha são obrigatórios!"
        });
    }

    const user = getUserByNickOrEmail.get(identificador, identificador.toLowerCase());

    if (!user) {
        return res.status(404).json({
            message: "Usuário não encontrado!"
        });
    }

    const passwordCorrect = await bcrypt.compare(password, user.senha);

    if (!passwordCorrect) {
        return res.status(401).json({
            message: "Senha incorreta!"
        });
    }

    const token = jwt.sign(
        { id: user.id, nick: user.nick },
        JWT_SECRET,
        { expiresIn: "1h" }
    );

    res.json({
        message: "Login realizado com sucesso!",
        nick: user.nick,
        token
    });
});

// LISTAR USUÁRIOS
app.get("/users", (req, res) => {
    const users = db.prepare(`
            SELECT id, nick FROM users
        `).all();

    res.json(users);
});

// VERIFICAR SE O NICK JÁ ESTÁ CADASTRADO
app.get("/users/check-nick", (req, res) => {
    const nick = req.query.nick?.trim();

    if (!nick) {
        return res.status(400).json({
            message: "Informe um nick!"
        });
    }

    const user = findUserByNick.get(nick);

    res.json({
        exists: !!user
    });
});

// BUSCAR USUÁRIO
app.get("/users/:nick", (req, res) => {
    const { nick } = req.params;

    const user = getUserByNick.get(nick);

    if (!user) {
        return res.status(404).json({
            message: "Usuário não encontrado!"
        });
    }

    res.json({
        id: user.id,
        nick: user.nick,
        bio: user.bio,
        icon: user.icon
    });
});

// PODER VISUALIZAR OS ITENS DOS USUÁRIOS (PERFIL PÚBLICO)
app.get("/users/:nick/items", (req, res) => {
    const { nick } = req.params;

    const user = getUserByNick.get(nick);

    if (!user) {
        return res.status(404).json({
            message: "Usuário não encontrado!"
        });
    }

    const items = getItemsUsersByUserId.all(user.id);

    res.json(items);
});

// PERFIL
function verificarToken(req, res, next) {
    // obtém o cabeçalho authorization enviado pelo frontend
    // é ele q recebe o token JWT
    const authHeader = req.headers.authorization;

    // verifica se o cabeçalho authorization foi enviado
    if (!authHeader) {
        return res.status(401).json({
            message: "Token não fornecido!"
        });
    }

    // separa o tipo de autenticação do token
    // ex: "bearer abc123" -> "abc123"
    const token = authHeader.split(" ")[1];

    try {
        // verifica se o token é válido usando a cahve secreta
        // se for válido, recupera os dados armazenados nele
        const usuario = jwt.verify(token, JWT_SECRET);

        // guarda os dados do usuário autenticado na requisição
        req.usuario = usuario;

        // permite q a requisição continue p/ a próxima etapa
        next();

    } catch (error) {
        // se o token for inválido ou estiver expirado, interrompe a requisição e retorna  um erro
        return res.status(401).json({
            message: "Token inválido ou expirado!"
        });
    }
}

app.get("/perfil", verificarToken, (req, res) => {
    const usuario = getUserById.get(req.usuario.id);

    if (!usuario) {
        return res.status(404).json({
            message: "Usuário não encontrado!"
        });
    }

    res.json({
        message: "Você está na área protegida!",
        usuario
    });
});

// ATUALIZAR PERFIL DO USUÁRIO
app.put("/users", verificarToken, upload.single("icon"), (req, res) => {
    const { nick, bio } = req.body;

    if (!nick?.trim()) {
        return res.status(400).json({
            message: "O nick é obrigatório!"
        });
    }

    try {
        // busca o user q está autenticado
        const currentUser = getUserById.get(req.usuario.id);

        if (!currentUser) {
            return res.status(404).json({
                message: "Usuário não encontrado."
            });
        }

        const icon = req.file
            ? `/uploads/${req.file.filename}`
            : currentUser.icon;

        updateUserProfile.run(
            nick.trim(),
            bio || "",
            icon || "",
            req.usuario.id
        );

        res.json({
            message: "Perfil atualizado com sucesso!",
            user: {
                nick: nick.trim(),
                bio: bio || "",
                icon
            }
        });
    } catch (error) {
        if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
            return res.status(409).json({
                message: "Esse nick já está sendo utilizado!"
            });
        }

        res.status(500).json({
            message: "Não foi possível atualizar o perfil."
        });
    }
});

// EXCLUIR USUÁRIO
app.delete("/users", verificarToken, (req, res) => {
    const id = req.usuario.id;

    const resultado = deleteUserById.run(id);

    if (resultado.changes === 0) {
        return res.status(404).json({
            message: "Usuário não encontrado!"
        });
    }

    res.json({
        message: "Usuário excluído com sucesso!"
    });
});

// ITEMS DOS USUÁRIOS
app.post("/itemsUsers", verificarToken, (req, res) => {
    const { titulo, tipo, isbn, autor } = req.body;

    const tiposPermitidos = ["livro", "filme", "serie", "anime"];

    const tipoNormalizado = tipo?.trim().toLowerCase();

    if (
        typeof titulo !== "string" ||
        !titulo.trim() || 
        typeof tipo !== "string" ||
        !tipo.trim()

    ) {
        return res.status(400).json({
            message: "Título e tipo são obrigatórios e devem ser válidos!"
        });
    }

    if (!tiposPermitidos.includes(tipoNormalizado)) {
        return res.status(400).json({
            message: "Tipo inválido! Use livro, filme, serie ou anime."
        });
    }

    const userId = req.usuario.id;

    const lastPosition = getLastPosition.get(userId,tipoNormalizado);

    const newPosition = (lastPosition.lastPosition ?? -1) + 1

    const itemExistente = verificarItem.get(
        titulo.trim(),
        tipoNormalizado,
        userId
    );

    if (itemExistente) {
        return res.status(409).json({
            message: "Esse item já está na sua estante!"
        });
    }

    addItem.run(
            titulo.trim(), 
            tipoNormalizado, 
            isbn || null, 
            autor || null,
            userId,
            newPosition
        );

    res.json({
        message: "Item criado com sucesso!"
    });
});

app.get("/itemsUsers", verificarToken, (req, res) => {
    const userId = req.usuario.id;

    const items = getItemsUsersByUserId.all(userId);

    res.json(items);
});

// UPDATE POSITION ITEMS
app.put("/itemsUsers/order", verificarToken, (req, res) => {
    const userId = req.usuario.id;
    const { ids } = req.body;

    if (!Array.isArray(ids)) {
        return res.status(400).json({
            message: "Lista de itens inválida!"
        });
    }

    const updateOrder = db.transaction(() => {
        ids.forEach((id, index) => {
            updatePosition.run(index, id, userId);
        });
    });

    updateOrder();

    res.json({
        message: "Ordem atualizada com sucesso!"
    });
});


// UPDATE ITEMS
app.put("/itemsUsers/:id", verificarToken, (req, res) => {
    const { titulo, tipo } = req.body;
    const itemId = req.params.id;
    const userId = req.usuario.id;

    if (!titulo || !tipo) {
        return res.status(400).json({
            message: "Título e tipo são obrigatórios!"
        });
    }

    const resultado = updateItem.run( titulo, tipo, itemId, userId );

    if (resultado.changes === 0) {
        return res.status(404).json({
            message: "Item não encontrado!"
        });
    }

    res.json({
        message: "Item atualizado com sucesso!"
    });
});

// DELETE ITEMS
app.delete("/itemsUsers/:id", verificarToken, (req, res) => {
    const itemId = req.params.id;
    const userId = req.usuario.id;

    const resultado = deleteItem.run(itemId, userId);

    if (resultado.changes === 0) {
        return res.status(404).json({
            message: "Item não encontrado!"
        });
    }

    res.json({
        message: "Item excluído com sucesso!"
    });
});

// ADD LIVROS AO CATÁLOGO
app.post("/booksCatalog", verificarToken, (req, res) => {
    const { titulo, autor, capa, isbn } = req.body;

    // verificar se os campos obrigatórios são válidos
    if (
        typeof titulo !== "string" || !titulo.trim() ||
        typeof autor !== "string" || !autor.trim() ||
        typeof capa !== "string" || !capa.trim()
    ) {
        return res.status(400).json({
            message: "Título, autor e capa são obrigatórios!"
        });
    }

    // validar o isbn
    if (isbn != null && (typeof isbn !== "string" || !isbn.trim())) {
        return res.status(400).json({
            message: "O ISBN deve ser um texto válido!"
        });
    }

    try {
        const resultado = addBookToCatalog.run(
            titulo.trim(),
            autor.trim(),
            capa.trim(),
            isbn?.trim() || null
        );

        res.status(201).json({
            message: "Livro adicionado ao catálogo com sucesso!",
            id: resultado.lastInsertRowid
        });
    } catch (erro) {
        console.error("Erro ao adicionar livro: ", erro);

        res.status(500).json({
            message: "Erro ao adicionar livro ao catálogo."
        });
    }
});

// BUSCAR LIVROS DO CATÁLOGO
app.get("/booksCatalog", (req, res) => {
    try {
        const livros = getBooksFromCatalog.all();

        res.status(200).json(livros);
    } catch (erro) {
        console.error("Erro ao buscar livros: ", erro);

        res.status(500).json({
            message: "Erro ao buscar livros do catálogo."
        });
    }
});

// BUSCAR LIVRO NA API
app.get("/books/:isbn", async (req, res) => {
    const { isbn } = req.params;

    try {
        const resposta = await fetch(
            `https://openlibrary.org/api/books?bibkeys=ISBN:${encodeURIComponent(isbn)}&format=json&jscmd=data`
        );

        if (!resposta.ok) {
            return res.status(502).json({
                message: "Erro ao consultar a API."
            });
        }

        const data = await resposta.json();

        const book = data[`ISBN:${isbn}`];

        if (!book) {
            return res.status(404).json({
                message: "Livro não encontrado!"
            });
        }

        res.json({
            title: book.title,
            author: book.authors?.[0]?.name,
            image: book.cover?.large ?? null
        });
    } catch (erro) {
        console.error("Erro ao buscar livro na API:", erro);

        res.status(500).json({
            message: "Não foi possível buscaro livro."
        });
    }
});

app.listen(3000, () => {
    console.log("Servidor rodando na porta 3000");
});