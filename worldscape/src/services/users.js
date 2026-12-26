export const API_URL = "http://localhost:3000";

// BUSCA DE PERFIL
export async function getUserByNick(nick) {
    // envia uma requisição get para buscar o usuário no banco de dados
    const resposta = await fetch(`${API_URL}/users/${nick}`);

    // converte a resposta recebida para um objeto js
    const dados = await resposta.json();

    if (!resposta.ok) {
        throw new Error(dados.message || "Usuário não encontrado.");
    }

    return dados;
}

// ITEMS DO USUÁRIO
export async function getUserItems(nick) {
    const resposta = await fetch(`${API_URL}/users/${nick}/items`);
    const dados = await resposta.json();

    if (!resposta.ok) {
        throw new Error(dados.message || "Não foi possível carregar a coleção.")
    }

    return dados;
}

// ATUALIZAR PERFIL DO USUÁRIO
export async function updateUserProfile(nick, bio, icon) {
    const formData = new FormData();

    formData.append("nick", nick);
    formData.append("bio", bio);

    // só envia a img qnd uma nova for selecionada
    if (icon) {
        formData.append("icon", icon);
    }

    const resposta = await fetch(`${API_URL}/users`, {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: formData
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
        throw new Error(dados.message || "Não foi possível atualizar o perfil.");
    }

    return dados;
}