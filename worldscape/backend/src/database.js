const Database = require("better-sqlite3");

const db = new Database("database.db");

db.pragma("foreign_keys = ON"); // ativa a verificação dos relacionamentos entre tabelas

// criar tabela dos usuários
db.prepare(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nick TEXT NOT NULL UNIQUE,
        senha TEXT NOT NULL
    )
`).run();

// criar colunas no users
const columnsUsers = db.prepare("PRAGMA table_info(users)").all();

if (!columnsUsers.some(column => column.name === "bio")) {
    db.prepare("ALTER TABLE users ADD COLUMN bio TEXT").run();
}

if (!columnsUsers.some(column => column.name === "icon")) {
    db.prepare("ALTER TABLE users ADD COLUMN icon TEXT").run();
}

if (!columnsUsers.some(column => column.name === "email")) {
    db.prepare("ALTER TABLE users ADD COLUMN email TEXT").run();
} 

// impedir que duas contas usem o mesmo email
db.prepare(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email
    ON users(email)
    WHERE email IS NOT NULL
`).run();

// criar tabela de itens dos usuários
db.prepare(`
    CREATE TABLE IF NOT EXISTS itemsUsers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        tipo TEXT NOT NULL,
        user_id INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )    
`).run();

// criar colunas no itemsUsers
const columnsItemsUsers = db.prepare("PRAGMA table_info(itemsUsers)").all();

// coluna isbn (para livros)
if (!columnsItemsUsers.some(column => column.name === "isbn")) {
    db.prepare("ALTER TABLE itemsUsers ADD COLUMN isbn TEXT").run();
}

// coluna autor (para livros)
if (!columnsItemsUsers.some(column => column.name === "autor")) {
    db.prepare("ALTER TABLE itemsUsers ADD COLUMN autor TEXT").run();
}

// coluna posição dos items
if (!columnsItemsUsers.some(column => column.name === "position")) {
    db.prepare(`
        ALTER TABLE itemsUsers
        ADD COLUMN position INTEGER DEFAULT 0    
    `).run();
}

// criar catálogo compartilhado de livros
db.prepare(`
    CREATE TABLE IF NOT EXISTS booksCatalog (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        autor TEXT NOT NULL,
        capa TEXT NOT NULL,
        isbn TEXT
    )
`).run();

// preparar inserção de livros no catálogo
const addBookToCatalog = db.prepare(`
    INSERT INTO booksCatalog (titulo, autor, capa, isbn)
    VALUES (?, ?, ?, ?)
`);

// buscar livros do catálogo
const getBooksFromCatalog = db.prepare(`
    SELECT * 
    FROM booksCatalog
`);

// cadastrar usuário
const addUser = db.prepare(`
    INSERT INTO users (nick, senha, email)
    VALUES (?, ?, ?)
`);

// verificar se nick já existe
const findUserByNick = db.prepare(`
    SELECT id, nick
    FROM users
    WHERE nick = ?
`);

// buscar usuário pelo nick
const getUserByNick = db.prepare(`
    SELECT * FROM users
    WHERE nick = ?
`);

// bucar usuário pelo nick ou email
const getUserByNickOrEmail = db.prepare(`
    SELECT * FROM users
    WHERE nick = ? OR email = ?
`);

// atualizar perfil do usuário
const updateUserProfile = db.prepare(`
   UPDATE users
   SET nick = ?, bio = ?, icon = ?
   WHERE id = ? 
`);

// buscar usuário pelo id
const getUserById = db.prepare(`
    SELECT id, nick, bio, icon FROM users
    WHERE id = ?
`);

// deletar usuário pelo id
const deleteUserById = db.prepare(`
    DELETE FROM users
    WHERE id = ?    
`);

// add item para um usuário
const addItem = db.prepare(`
    INSERT INTO itemsUsers (titulo, tipo, isbn, autor, user_id, position)
    VALUES (?, ?, ?, ?, ?, ?)
`);

// verificar se tem item repetido
const verificarItem = db.prepare(`
   SELECT id FROM itemsUsers
    WHERE titulo = ? AND tipo = ? AND user_id = ?
`);

// buscar itens de um usuário
const getItemsUsersByUserId = db.prepare(`
    SELECT id, titulo, tipo, isbn, autor, position
    FROM itemsUsers
    WHERE user_id = ?
    ORDER BY tipo, position ASC, id ASC 
`);

// atualizar item de usuário
const updateItem = db.prepare(`
    UPDATE itemsUsers
    SET titulo = ?, tipo = ?
    WHERE id = ? AND user_id = ?
`);

// descobrir a ultima posição de um item na estante
const getLastPosition = db.prepare(`
   SELECT MAX(position) AS lastPosition
   FROM itemsUsers
   WHERE user_id = ? AND tipo = ? 
`);

// atualizar posição dos items
const updatePosition = db.prepare(`
    UPDATE itemsUsers
    SET position = ?
    WHERE id = ? AND user_id = ?
`);

// deletar item de um usuário
const deleteItem = db.prepare(`
    DELETE FROM itemsUsers
    WHERE id = ? AND user_id = ?
`);

module.exports = {
    db,
    addUser,
    getUserByNick,
    getUserByNickOrEmail,
    findUserByNick,
    getUserById,
    deleteUserById,
    addItem,
    verificarItem,
    getItemsUsersByUserId,
    getLastPosition,
    updateItem,
    updatePosition,
    updateUserProfile,
    deleteItem,
    addBookToCatalog,
    getBooksFromCatalog
};