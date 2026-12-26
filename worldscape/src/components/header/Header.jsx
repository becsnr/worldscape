import styles from "./Header.module.css";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

import LoginButton from "../profile&login/LoginButton";
import { logout } from "../../services/auth";

function Header({ nick, onEditProfile }) {
    const navigate = useNavigate();

    const loggedNick = localStorage.getItem("nick"); // pega o nick da pessoa q está logada
    const isLogged = !!loggedNick;

    const isOwnProfile = loggedNick === nick?.replace("@", "");
    
    const [menuOpen, setMenuOpen] = useState(false);

    // realizar saída do usuário
    function handleLogout() {
        // remover os dados de autenticação
        logout();

        // fechar o menu 
        setMenuOpen(false);

        // redirecionar para a tela de login
        navigate("/");
    }

    return (
        <header className={styles.headerLogo}>
            <div className={styles.logo}>
                <h1>Worldscape</h1>
            </div>

            {!isLogged ? (
                    <LoginButton onClick={() => navigate("/")} />
                ) : (
                    <div className={styles.headerContainer}>
                        <button
                            type="button"
                            onClick={() => setMenuOpen(!menuOpen)}
                        >
                            ☰
                        </button>

                        {menuOpen && (
                            <div className={styles.headerMenu}>
                                {isOwnProfile && (
                                    <button 
                                        type="button"
                                        onClick={onEditProfile}
                                    >
                                        Editar perfil
                                    </button>
                                )}

                                <button 
                                    type="button"
                                    onClick={handleLogout}
                                >
                                    Sair
                                </button>
                            </div>
                        )}
                    </div>
                )}
        </header>
    );
}

export default Header;