import styles from "./Header.module.css";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

import LoginButton from "../profile&login/LoginButton";

function Header({ nick, onEditProfile }) {
    const navigate = useNavigate();

    const loggedNick = localStorage.getItem("nick"); // pega o nick da pessoa q está logada
    const isLogged = !!loggedNick;

    const isOwnProfile = loggedNick === nick?.replace("@", "");
    
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <header className={styles.headerLogo}>
            <div className={styles.logo}>
                <h1>Worldscape</h1>
            </div>

            {!isLogged ? (
                    <LoginButton onClick={() => navigate("/login")} />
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
                            </div>
                        )}
                    </div>
                )}
        </header>
    );
}

export default Header;