import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import AuthScreen from './components/AuthScreen'
import HomeScreen from './components/HomeScreen'
import QuizScreen from './components/QuizScreen'
import ResultScreen from './components/ResultScreen'
import LeaderboardScreen from './components/LeaderboardScreen'
import './App.css'

const SCREEN = { HOME: 'home', QUIZ: 'quiz', RESULT: 'result', LEADERBOARD: 'leaderboard' }

export default function App() {
  const [session, setSession] = useState(null)
  const [screen, setScreen] = useState(SCREEN.HOME)
  const [waveQueue, setWaveQueue] = useState([])
  const [currentWaveIdx, setCurrentWaveIdx] = useState(0)
  const [lastResult, setLastResult] = useState(null)
  const [scores, setScores] = useState({})

  // Nouveaux états pour les données distantes
  const [waves, setWaves] = useState([])
  const [loadingData, setLoadingData] = useState(true)

  // 1. CHARGEMENT DES DONNÉES ET DE LA SESSION
  useEffect(() => {
    const loadAllData = async (userId) => {
      try {
        // A. Charger les Vagues et les Questions en parallèle
        const [wavesRes, questionsRes] = await Promise.all([
          supabase.from('waves').select('*').order('display_order'),
          supabase.from('questions').select('*')
        ])

        console.log("Vagues reçues :", wavesRes.data);
        console.log("Questions reçues :", questionsRes.data);

        if (wavesRes.data && questionsRes.data) {
          // On reconstruit la structure attendue par ton app
          const formattedWaves = wavesRes.data.map(wave => ({
            ...wave,
            questions: questionsRes.data.filter(q => q.wave_id === wave.id)
          }))
          setWaves(formattedWaves)
        }

        // B. Charger les scores si l'utilisateur est là
        if (userId) {
          const { data: scoresData } = await supabase
              .from('scores')
              .select('wave_id, correct, total')
              .eq('user_id', userId)

          if (scoresData) {
            const loadedScores = {}
            scoresData.forEach(row => {
              loadedScores[row.wave_id] = { correct: row.correct, total: row.total }
            })
            setScores(loadedScores)
          }
        }
      } catch (err) {
        console.error("Erreur chargement données:", err)
      } finally {
        setLoadingData(false)
      }
    }

    // Gestion session Auth
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      loadAllData(session?.user?.id)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session) {
        loadAllData(session.user.id)
      } else {
        setScores({})
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const currentWave = waveQueue[currentWaveIdx] || null

  // --- FONCTIONS DE JEU ---

  function startWave(idx) {
    if (idx === 'LEADERBOARD') {
      setScreen(SCREEN.LEADERBOARD)
      return
    }
    // On utilise l'état 'waves' chargé depuis Supabase
    setWaveQueue([waves[idx]])
    setCurrentWaveIdx(0)
    setScreen(SCREEN.QUIZ)
  }

  function startCompetition() {
    // On pioche dans les questions chargées dynamiquement
    const allQuestions = waves.flatMap(wave => wave.questions)
    const shuffledQuestions = [...allQuestions].sort(() => Math.random() - 0.5)
    const competitionQuestions = shuffledQuestions.slice(0, 20)

    const competitionWave = {
      id: 'competition',
      name: 'Mode Compétition',
      icon: '🏆',
      color: '#c4a97d',
      questions: competitionQuestions
    }

    setWaveQueue([competitionWave])
    setCurrentWaveIdx(0)
    setScreen(SCREEN.QUIZ)
  }

  // --- SAUVEGARDE ---

  async function handleQuizComplete({ waveId, correct, total }) {
    setScores(prev => ({ ...prev, [waveId]: { correct, total } }))
    const waveName = currentWave ? `${currentWave.icon} ${currentWave.name}` : 'Résultat'
    setLastResult({ waveId, correct, total, waveName })
    setScreen(SCREEN.RESULT)

    if (session) {
      const pseudo = session.user.email.split('@')[0]
      const { error } = await supabase
          .from('scores')
          .upsert({
            user_id: session.user.id,
            wave_id: waveId,
            correct: correct,
            total: total,
            player_name: pseudo
          }, {
            onConflict: 'user_id, wave_id'
          })

      if (error) console.error("Erreur sauvegarde :", error.message)
    }
  }

  function handleNextWave() {
    const next = currentWaveIdx + 1
    if (next < waveQueue.length) {
      setCurrentWaveIdx(next)
      setScreen(SCREEN.QUIZ)
    } else {
      setScreen(SCREEN.HOME)
    }
  }

  function goHome() {
    setScreen(SCREEN.HOME)
    setWaveQueue([])
    setCurrentWaveIdx(0)
  }

  const hasNextWave = currentWaveIdx + 1 < waveQueue.length

  // Écrans de contrôle avant affichage
  if (!session) return <AuthScreen />
  if (loadingData) return <div className="home"><p className="home-tagline">Extraction des minerais...</p></div>

  return (
      <div className="app-root">
        <div className="bg-glow" />
        <div className="app-content">
          {screen === SCREEN.HOME && (
              <HomeScreen waves={waves} scores={scores} onStartWave={startWave} onStartAll={startCompetition} />
          )}

          {screen === SCREEN.QUIZ && currentWave && (
              <QuizScreen key={currentWave.id} wave={currentWave} onComplete={handleQuizComplete} onHome={goHome} />
          )}

          {screen === SCREEN.RESULT && lastResult && (
              <ResultScreen
                  waveName={lastResult.waveName}
                  correct={lastResult.correct}
                  total={lastResult.total}
                  onHome={goHome}
                  onNextWave={handleNextWave}
                  hasNextWave={hasNextWave}
              />
          )}

          {screen === SCREEN.LEADERBOARD && (
              <LeaderboardScreen onHome={goHome} />
          )}
        </div>
      </div>
  )
}