import styles from "./Profile.module.css";
import {  useParams, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { getUserByNick, getUserItems, updateUserProfile, API_URL } from "../../services/users";

import Navbar from "../Navbar";

function Profile({ editModalOpen, onCloseEditModal }) {
    const { nick } = useParams(); // pega o nick na url do perfil
    const navigate = useNavigate();

    const [user, setUser] = useState(null); // guarda os dados do user 
    const [error, setError] = useState(""); // armazena possiveis erros ao buscar os dados do perfil
    const [items, setItems] = useState([]); // guarda os itens adicionados pelo user

    const [editingNick, setEditingNick] = useState(false); // controla se o campo de nick está sendo editado
    const [newNick, setNewNick] = useState(""); // guarda o novo nick

    const [editingBio, setEditingBio] = useState(false); // controla se o campo de bio está sendo editado
    const [newBio, setNewBio] = useState(""); // guarda a nova bio

    const [newIcon, setNewIcon] = useState(null); // armazena o arquivo da nova img selecionada
    const [iconPreview, setIconPreview] = useState(""); // guarda a url temporaria da img
    const iconInputRef = useRef(null); // cria uma referencia p/ acessar o input de seleção de arquivos

    const [saving, setSaving] = useState(false); // indicar q o perfil está sendo salvo
    const [saveError, setSaveError] = useState(""); // armazenar msgs de erro

    // busca os dados do user e seus itens qnd o perfil é carregado ou o nick da url muda
    useEffect(() => {
        async function fetchUser() {
            try {
                // busca os dados do user pelo nick
                const data = await getUserByNick(nick.replace("@", ""));
                setUser(data);

                // busca os itens adicionados por esse user
                const userItems = await getUserItems(nick.replace("@", ""));
                setItems(userItems);

            } catch (erro) {
                setError(erro.message);
            }
        }

        fetchUser();
    }, [nick]);

    // preenche os campos de edição qnd o modal é aberto
    useEffect(() => {
        if (editModalOpen && user) {
            // preenche os campos com os dados atuais do user
            setNewNick(user.nick);
            setNewBio(user.bio || "");

            // garante q os campos comecem no modo de visualização
            setEditingNick(false);
            setEditingBio(false);
        }
    }, [editModalOpen, user]);

    // salva as alterações feitas no perfil
    async function handleSave() {
        try {
            setSaving(true);
            setSaveError("");

            // envia o nick, a bio e a nova img p/ o back
            const dados = await updateUserProfile(newNick, newBio, newIcon);

            // atualiza os dados do perfil na tela
            setUser((prevUser) => ({
                ...prevUser,
                ...dados.user
            }));

            // atualiza o nick armazenado no navegador
            localStorage.setItem("nick", dados.user.nick);

            // fecha o modal
            onCloseEditModal();

            // atualiza a url com o novo nick
            navigate(`/@${dados.user.nick}`);
        } catch (erro) {
            // armazena o erro caso não seja possível salvar
            setSaveError(erro.message);
        } finally {
            // finaliza o estado de salvamento
            setSaving(false);
        }
    }

    // exibe uma msg caso ocorra algum erro ao carregar o perfil
    if (error) {
        return <p>{error}</p>;
    }

    // exibe uma msg enquanto os dados do user ainda estão sendo carregados
    if (!user) {
        return <p>Carregando perfil...</p>;
    }

    return (
        <>
            <header>
                <div className={styles.profileHeader}>
                    <div className={styles.profileContainer}>
                        <div className={styles.icon}>
                            {user.icon ? (
                                <img 
                                    src={`${API_URL}${user.icon}`} 
                                    alt={`${user.nick} icon`} 
                                />
                            ) : (
                                <span>{user.nick.charAt(0).toUpperCase()}</span>
                            )}
                        </div>

                        <div className={styles.profileData}>
                            <div className={styles.nick}>
                                <p>{user.nick}</p>
                            </div>
                    
                            <div className={styles.bio}>
                                <p>{user.bio || "Sem bio ainda..."}</p>
                            </div>
                        </div>
                    </div>

                </div>
                
                <Navbar />
            </header>

            {editModalOpen && (
                <div className={styles.modalOverlay}>
                    <div className={styles.editModal}>
                        <div className={styles.modalHeader}>
                            <h2>Editar perfil</h2>

                            <button 
                                type="button"
                                onClick={onCloseEditModal}
                                title="Fechar"
                            >
                                <span className="material-symbols-outlined">
                                    close
                                </span>
                            </button>
                        </div>

                        <input 
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp"
                            ref={iconInputRef}
                            hidden
                            onChange={(e) => {
                                const file = e.target.files[0];

                                if (!file) return;

                                const allowedTypes = [
                                    "image/jpeg",
                                    "image/png",
                                    "image/webp"
                                ];

                                if (!allowedTypes.includes(file.type)) {
                                    alert("Formato inválido! Escolha JPG, JPEG, PNG ou WEBP.");
                                    e.target.value = "";
                                    return;
                                }

                                setNewIcon(file);
                                setIconPreview(URL.createObjectURL(file));
                            }}
                        />

                        <div className={styles.editIcon}>
                            <div 
                                className={styles.iconProfile}
                                onClick={() => iconInputRef.current.click()}
                            >
                                {iconPreview || user.icon ? (
                                    <img 
                                        src={iconPreview || (user.icon ? `${API_URL}${user.icon}` : "")} 
                                        alt={`${user.nick} icon`} 
                                    />
                                ) : (
                                    <span>{user.nick.charAt(0).toUpperCase()}</span>
                                )}
                            </div>

                            <button 
                                type="button" 
                                className={styles.iconPencil}
                                title="Alterar foto de perfil"
                                onClick={() => iconInputRef.current.click()}
                            >
                                <span className="material-symbols-outlined">
                                    edit
                                </span>
                            </button>
                        </div>

                        <div className={styles.editField}>
                            <label>Nick</label>

                            <div className={styles.editFieldContent}>
                                {editingNick ? (
                                    <input 
                                        type="text" 
                                        value={newNick}
                                        onChange={(e) => setNewNick(e.target.value)}
                                        placeholder="Nome de usuário"
                                    />
                                ) : (
                                    <span>{user.nick}</span>
                                )}

                                <button 
                                    type="button"
                                    onClick={() => {
                                        setEditingNick(!editingNick);

                                        if (!editingNick) {
                                            setNewNick(user.nick);
                                        }
                                    }}
                                    title="Seu nick"
                                >
                                    <span className="material-symbols-outlined">
                                        edit
                                    </span>
                                </button>
                            </div>
                        </div>

                        <div className={styles.editField}>
                            <label>Bio</label>

                            <div className={styles.editFieldContent}>
                                {editingBio ? (
                                    <textarea 
                                        value={newBio}
                                        onChange={(e) => setNewBio(e.target.value)}
                                        placeholder="Bio do perfil"
                                    />
                                ) : (
                                    <span>{user.bio || "Sem bio ainda..."}</span>
                                )}

                                <button 
                                    type="button"
                                    onClick={() => {
                                        setEditingBio(!editingBio);

                                        if (!editingBio) {
                                            setNewBio(user.bio || "");
                                        }
                                    }}
                                    title="Editar bio"
                                >
                                    <span className="material-symbols-outlined">
                                        edit
                                    </span>
                                </button>
                            </div>
                        </div>

                        {saveError && (
                            <p className={styles.saveError}>
                                {saveError}
                            </p>
                        )}

                        <div className={styles.modalActions}>
                            <button
                                type="button"
                                onClick={onCloseEditModal}
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={handleSave}
                                disabled={saving}
                            >
                                {saving ? "Salvando..." : "Salvar"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default Profile;