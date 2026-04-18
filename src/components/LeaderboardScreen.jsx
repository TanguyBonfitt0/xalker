import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

export default function LeaderboardScreen({ onHome }) {
    const [leaders, setLeaders] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchLeaderboard() {
            // On va chercher les 10 meilleurs scores du mode compétition
            const { data, error } = await supabase
                .from('scores')
                .select('player_name, correct, total')
                .eq('wave_id', 'competition')
                .order('correct', { ascending: false })
                .limit(10)

            if (error) {
                console.error("Erreur classement :", error.message)
            } else {
                setLeaders(data || [])
            }
            setLoading(false)
        }

        fetchLeaderboard()
    }, [])

    return (
        <div className="leaderboard-container">
            <h2 className="home-title" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Le Mur des Légendes</h2>
            <p className="home-subtitle" style={{ marginBottom: '2rem' }}>Mode Compétition</p>

            {loading ? (
                <p style={{ color: 'var(--text-muted)' }}>Extraction des archives...</p>
            ) : leaders.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>Aucun score pour le moment. Sois le premier !</p>
            ) : (
                <div className="leaderboard-list">
                    {leaders.map((leader, index) => (
                        <div key={index} className={`leaderboard-item rank-${index + 1}`}>
                            <div className="rank-badge">
                                {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                            </div>
                            <div className="player-name">
                                {/* Si on n'a pas de nom, on met 'Inconnu' */}
                                {leader.player_name || 'Anonyme'}
                            </div>
                            <div className="player-score">
                                {leader.correct} <span className="score-total">/ {leader.total}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <button className="btn-secondary" onClick={onHome} style={{ marginTop: '2.5rem', width: '100%' }}>
                ← Retour au camp
            </button>
        </div>
    )
}