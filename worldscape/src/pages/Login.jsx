import styles from "./Login.module.css";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../services/auth";

function Login() {
    const [nick, setNick] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState(""); // guarda msgs de erro ou info p/ o usuário
    const [loading, setLoading] = useState(false); // controla se o login está sendo processado

    const navigate = useNavigate(); // permite navegar p/ outras rotas

    // executada qnd o form é enviado
    async function handleLogin(event) {
        event.preventDefault(); // impede q o form recarregue a page
        setMessage(""); // limpa qualquer msg anterior
        setLoading(true); // informa q o processo de login começou

        try {
            // tenta realizar o login com o nick e senha passadas
            await login(nick, password);
            // se o login der certo, redireciona p/ o perfil do usuário
            navigate(`/@${nick}`);
        } catch (erro) {
            // se der algum erro, mostra a msg recebida
            setMessage(erro.message);
        } finally {
            // finaliza o estado de carregamento
            setLoading(false);
        }
    }

    return (
        <section className={styles.loginSection}>
            <h1>WorldScape</h1>

            {/* ao enviar, executa handleLogin */}
            <form onSubmit={handleLogin} className={styles.formLogin}>
                <div className={styles.options}>
                    <p>Login</p>
                    <p>Cadastro</p>
                </div>

                <div className={styles.loginInputs}>
                    <input type="text" value={nick} onChange={(event) => setNick(event.target.value)} placeholder="Nick" required />

                    <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Senha" required />
                </div>

                <div className={styles.loginHelp}>
                    <p>Lembrar de mim</p>
                    <p>Esqueceu a senha?</p>
                </div>

                <button type="submit" disabled={loading} className={styles['loginButton-enter']}>
                    {loading ? "Entrando..." : "Entrar"}
                </button>

                <div className={styles.divider}>
                    <span>ou</span>
                </div>

                <button className={styles['loginButton-create']}>
                    Criar conta
                </button>
            </form>

            {message && <p>{message}</p>}
        </section>
    )
}

export default Login;