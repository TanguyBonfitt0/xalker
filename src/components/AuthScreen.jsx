import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function AuthScreen() {
    const [loading, setLoading] = useState(false)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [isLogin, setIsLogin] = useState(true)
    const [message, setMessage] = useState('')

    const handleAuth = async (e) => {
        e.preventDefault()
        setLoading(true)
        setMessage('')

        try {
            if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                })
                if (error) throw error
            } else {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                })
                if (error) throw error
                setMessage('Inscription réussie ! Tu peux maintenant te connecter.')
                setIsLogin(true)
            }
        } catch (error) {
            setMessage(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-section">
            {/* On réutilise la police Playfair Display de tes titres */}
            <h2 className="question-text" style={{ textAlign: 'center', marginBottom: '2rem' }}>
                {isLogin ? 'Connexion' : 'Créer un compte'}
            </h2>

            <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column' }}>
                <input
                    className="stone-input"
                    type="email"
                    placeholder="Ton adresse email"
                    value={email}
                    required
                    onChange={(e) => setEmail(e.target.value)}
                />
                <input
                    className="stone-input"
                    type="password"
                    placeholder="Ton mot de passe"
                    value={password}
                    required
                    onChange={(e) => setPassword(e.target.value)}
                />
                <button type="submit" disabled={loading} className="btn-primary" style={{ marginTop: '1rem' }}>
                    {loading ? 'Chargement...' : (isLogin ? 'Entrer dans la mine' : "Tailler sa place")}
                </button>
            </form>

            {/* Message d'erreur ou de succès utilisant tes classes feedback */}
            {message && (
                <div className={`feedback ${message.includes('réussie') ? 'feedback-correct' : 'feedback-wrong'}`} style={{ justifyContent: 'center' }}>
                    {message}
                </div>
            )}

            {/* Bouton bascule */}
            <button
                type="button"
                className="auth-link"
                onClick={() => setIsLogin(!isLogin)}
            >
                {isLogin ? "Nouveau ici ? Je crée mon profil" : "J'ai déjà mon équipement, je me connecte"}
            </button>
        </div>
    )
}