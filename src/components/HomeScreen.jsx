import { supabase } from '../supabaseClient'

export default function HomeScreen({ waves, scores, onStartWave, onStartAll }) {
    const totalCorrect = Object.values(scores).reduce((s, w) => s + w.correct, 0)
    const totalQ = Object.values(scores).reduce((s, w) => s + w.total, 0)

    // Fonction pour se déconnecter
    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut()
        if (error) console.error("Erreur lors de la déconnexion :", error.message)
    }

    return (
        // J'ajoute position: 'relative' ici pour que le bouton de déconnexion puisse se positionner par rapport à ce conteneur
        <div className="home" style={{ position: 'relative' }}>

            {/* Bouton de déconnexion positionné en haut à droite */}
            <button
                onClick={handleLogout}
                style={{
                    position: 'absolute',
                    top: '20px',
                    right: '20px',
                    padding: '8px 12px',
                    background: 'transparent',
                    border: '1px solid rgba(196,169,125,0.6)',
                    color: '#c4a97d',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    fontSize: '0.9rem'
                }}
            >
                Déconnexion
            </button>

            <div className="logo">
                <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <polygon points="40,5 72,22 72,58 40,75 8,58 8,22" fill="rgba(196,169,125,0.15)" stroke="rgba(196,169,125,0.6)" strokeWidth="1.5" />
                    <polygon points="40,15 62,27 62,53 40,65 18,53 18,27" fill="rgba(196,169,125,0.08)" stroke="rgba(196,169,125,0.3)" strokeWidth="1" />
                    <circle cx="40" cy="40" r="6" fill="rgba(196,169,125,0.8)" />
                    {[[40,15,40,34],[62,27,46,37],[62,53,46,43],[40,65,40,46],[18,53,34,43],[18,27,34,37]].map(([x1,y1,x2,y2], i) => (
                        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(196,169,125,0.4)" strokeWidth="0.8" />
                    ))}
                </svg>
            </div>

            <p className="home-subtitle">Joyeux anniversaire</p>
            <h1 className="home-title">Pierre !</h1>
            <p className="home-tagline">Le quiz culture G taillé dans la roche</p>

            {totalQ > 0 && (
                <div className="global-score">
                    Score actuel : <strong>{totalCorrect} / {totalQ}</strong>
                </div>
            )}

            <div className="wave-grid">
                {waves.map((wave, idx) => {
                    const ws = scores[wave.id]
                    const done = ws && ws.total > 0
                    return (
                        <button
                            key={wave.id}
                            className={`wave-card ${wave.id === 'pote' ? 'wave-card-full' : ''}`}
                            onClick={() => onStartWave(idx)}
                        >
                            <div className="wave-icon" style={{ background: wave.color + '33' }}>
                                <span>{wave.icon}</span>
                            </div>
                            <div className="wave-info">
                                <h3>{wave.name}</h3>
                                <p>{done ? `${ws.correct} / ${ws.total} ✓` : `${wave.questions.length} questions`}</p>
                            </div>
                            {done && (
                                <div className="wave-badge">{Math.round((ws.correct / ws.total) * 100)}%</div>
                            )}
                        </button>
                    )
                })}
            </div>

            <button className="btn-primary" onClick={onStartAll} style={{ width: '100%', marginTop: '1rem' }}>
                Mode Compétition (20 Qs) 🏆
            </button>
            <button className="btn-secondary" onClick={() => onStartWave('LEADERBOARD')} style={{ width: '100%', marginTop: '1rem' }}>
                Voir le Classement 👑
            </button>
        </div>
    )
}