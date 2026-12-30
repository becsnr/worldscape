const API_URL = "http://localhost:3000";

// função responsavel por realizar o login
export async function login(identificador, password) {
    // envia uma requisição para a rota /login do backend
    const resposta = await fetch(`${API_URL}/login`, {
        // envia dados para o servidor
        method: "POST",
        // informa q os dados enviados estão no formato JSON
        headers: {
            "Content-Type": "application/json"
        },
        // converte os dados do usuário para JSON antes de enviá-los
        body: JSON.stringify({
            identificador: identificador,
            password: password
        })
    });

    // converte a resposta recebida do backend para um objeto js
    const dados = await resposta.json();

    // verifica se a requisição não foi concluída com sucesso
    if (!resposta.ok) {
        // msg de erro
        throw new Error(dados.message || "Não foi possível fazer login.");
    }

    // salva o token JWT no localStorage do navegador
    // será utilizado para identificar e autorizar o usuário em outras requisições
    localStorage.setItem("token", dados.token);

    // salva o nick do usuário q logou
    localStorage.setItem("nick", dados.nick);

    return dados;
}

// função responsável por realizar o logout
export function logout() {
    // remove o token JWT salvo no navegador
    localStorage.removeItem("token");

    // remove o nick do usuário conectado
    localStorage.removeItem("nick");
}

// função responsável por cadastrar um novo usuário
export async function register(nick, email, password) {
    const resposta = await fetch(`${API_URL}/users`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            nick, email, password
        })
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
        throw new Error(dados.message || "Não foi possível criar a conta.")
    }

    return dados;
}

// função responsável de verificar se o nick já está cadastrado
export async function checkNick(nick) {
    const resposta = await fetch(
        `${API_URL}/users/check-nick?nick=${encodeURIComponent(nick)}`
    );

    const dados = await resposta.json();

    if (!resposta.ok) {
        throw new Error(dados.message || "Não foi possível verificar o nick.")
    }

    return dados.exists;
}