import styles from "./CardMenu.module.css";
import stylesBtn from "./Buttons.module.css";

import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";

function CardMenu({ size="normal", tipo, title, expanded, isPage = false, onStartSelecting, onStartOrganizing }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [organizationOpen, setOrganizationOpen] = useState(false);
    const menuRef = useRef(null);
    const navigate = useNavigate();
    const { nick } = useParams();

    useEffect(() => {
        function handleClickOutside(event) {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setMenuOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    return (
        <div className={styles['cardMenu-container']} ref={menuRef}>
            <button className={`${styles['cardMenu-menu']} ${stylesBtn.btn} ${stylesBtn[`btn--${size}`]}`} onClick={() => setMenuOpen(!menuOpen)}>
                ⋮
            </button>

            {menuOpen && (
                <div className={styles['cardMenu-options']}>
                    {!isPage && !expanded && (
                        <button onClick={() => {
                            navigate(`/${nick}/estante/${tipo}`, {
                                state: { title }
                            });
                            setMenuOpen(false);
                        }}>
                            Expandir estante
                    </button>
                    )}

                    {isPage ? (
                        <div className={styles.organizationTitle}>
                            Organização <span>⌄</span>
                        </div>
                    ) : (
                        <button onClick={() => setOrganizationOpen(!organizationOpen)}>
                            Organização <span>&gt;</span>
                        </button>
                    )}

                    {(isPage || organizationOpen) && (
                        <div>
                            <button onClick={() => {
                                onStartOrganizing();
                                setMenuOpen(false);
                                setOrganizationOpen(false);
                            }}>
                                Mover de lugar
                            </button>

                            <button onClick={() => {
                                onStartSelecting();
                                setMenuOpen(false);
                                setOrganizationOpen(false);
                            }}>
                                Remover da estante
                            </button>
                        </div>
                    )}
                </div>
            )}

            
        </div>
    );
}

export default CardMenu;