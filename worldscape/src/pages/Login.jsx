import styles from "./Login.module.css";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, register, checkNick } from "../services/auth";

function Login() {
    const [nick, setNick] = useState("");
    const [nickError, setNickError] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [message, setMessage] = useState(""); // guarda msgs de erro ou info p/ o usuário
    const [loading, setLoading] = useState(false); // controla se o login está sendo processado

    const [isRegistering, setIsRegistering] = useState(false);

    const navigate = useNavigate(); // permite navegar p/ outras rotas

    // verificar se o nick já está cadastrado
    useEffect(() => {
        if (!isRegistering || nick.trim().length < 3) {
            setNickError("");
            return;
        }

        let cancelled = false;

        const timeout = setTimeout(async () => {
            try {
                const exists = await checkNick(nick.trim());

                if (!cancelled) {
                    setNickError(exists ? "Esse nick já existe!" : "");
                }
            } catch (erro) {
                if (!cancelled) {
                    console.error("Erro ao verificar nick: ", erro);
                }
            }
        }, 500);

        return () => {
            cancelled = true;
            clearTimeout(timeout);
        };
    }, [nick, isRegistering]);

    // executada qnd o form é enviado
    async function handleSubmit(event) {
        event.preventDefault(); // impede q o form recarregue a page
        setMessage(""); // limpa qualquer msg anterior
        setLoading(true); // informa q o processo de login começou

        try {
            if (isRegistering) {
                // realiza o cadastro
                const dados = await register(nick, email, password);

                // mostra a msg de sucesso
                setMessage(dados.message);

                // volta para a aba de login
                setIsRegistering(false);

                // limpa o campo de senha
                setPassword("");
            } else {
                 const dados = await login(nick, password); // realiza o login
                
                navigate(`/@${nick}`); // redireciona p/ o perfil do usuário
            }
        } catch (erro) {
            // se der algum erro, mostra a msg recebida
            if (isRegistering && erro.message === "Esse nick já existe!") {
                setNickError(erro.message);
            } else {
                setMessage(erro.message);
            }
        } finally {
            // finaliza o estado de carregamento
            setLoading(false);
        }
    }

    return (
        <section className={styles.loginSection}>
            <h1 className={styles.loginTitle}>WorldScape</h1>

            {/* ao enviar, executa handleLogin */}
            <form onSubmit={handleSubmit} className={styles.formLogin}>
                <div className={styles.options}>
                    <button
                        type="button"
                        className={!isRegistering ? styles.activeForm : ""}
                        onClick={() => {
                            setIsRegistering(false);
                            setNickError("");
                            setMessage("");
                        }}
                    >
                        Login
                    </button>

                    <button
                        type="button"
                        className={isRegistering ? styles.activeForm : ""}
                        onClick={() => {
                            setIsRegistering(true);
                            setNickError("");
                            setMessage("");
                        }}
                    >
                        Cadastro
                    </button>
                </div>

                <div className={styles.loginInputs}>
                    <input 
                        type="text" 
                        value={nick} 
                        onChange={(event) => {
                            setNick(event.target.value);
                            setNickError("");
                        }} 
                        placeholder={isRegistering ? "Nick" : "Nick ou email"}
                        className={nickError ? styles.inputInvalid : ""}
                        required 
                    />

                    {nickError && <span className={styles.inputError}>{nickError}</span>}

                    {isRegistering && (
                        <input 
                            type="email" 
                            value={email} 
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder="Email"
                            required 
                        />
                    )}

                    <input 
                        type="password" 
                        value={password} 
                        onChange={(event) => setPassword(event.target.value)} 
                        placeholder="Senha" 
                        required 
                    />
                </div>

                <div className={styles.loginHelp}>
                    {!isRegistering && (
                        <>
                            <p>Lembrar de mim</p>
                            <p>Esqueceu a senha?</p>
                        </>
                    )}
                </div>

                <button type="submit" disabled={loading} className={styles['loginButton-enter']}>
                    {loading 
                        ? (isRegistering ? "Criando conta..." : "Entrando...")
                        : (isRegistering ? "Criar conta" : "Entrar")
                    }
                </button>

                {isRegistering && (
                    <>
                        <div className={styles.divider}>
                            <span>Já tem uma conta?</span>
                        </div>

                            <button 
                                type="button"
                                className={styles['loginButton-create']}
                                onClick={() => {
                                    setIsRegistering(false);
                                    setNickError("");
                                    setMessage("");
                                }}
                            >
                                Fazer login
                            </button>
                    </>
                )}

                {!isRegistering && (
                    <>
                        <div className={styles.divider}>
                            <span>ou</span>
                        </div>

                        <button 
                            type="button"
                            onClick={() => {
                                setIsRegistering(true);
                                setNickError("");
                                setMessage("");
                            }}
                            className={styles['loginButton-create']}
                        >
                            Criar conta
                        </button>
                    </>
                )}
            </form>

            {message && <p>{message}</p>}
        </section>
    )
}

export default Login;