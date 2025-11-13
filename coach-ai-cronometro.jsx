import React, { useState, useEffect, useRef } from 'react';
import { Calendar, Dumbbell, TrendingUp, User, Play, Pause, Check, Clock, Bell, Award, ChevronRight, Plus, X, RefreshCw, Timer } from 'lucide-react';

const CoachAI = () => {
  // Estados principais
  const [activeTab, setActiveTab] = useState('home');
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [userType, setUserType] = useState('aluno'); // 'aluno' ou 'profissional'
  
  // Estado do cronômetro de descanso
  const [restTimer, setRestTimer] = useState(null);
  const [restTimeRemaining, setRestTimeRemaining] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [defaultRestTime, setDefaultRestTime] = useState(60); // 60 segundos padrão
  const intervalRef = useRef(null);
  
  // Dados de exemplo
  const [weekWorkouts, setWeekWorkouts] = useState([
    {
      day: 'Segunda',
      name: 'Peito e Tríceps',
      completed: true,
      exercises: [
        { name: 'Supino Reto', sets: 4, reps: '10-12', rest: 90 },
        { name: 'Supino Inclinado', sets: 4, reps: '10-12', rest: 90 },
        { name: 'Crucifixo', sets: 3, reps: '12-15', rest: 60 },
        { name: 'Tríceps Testa', sets: 3, reps: '12-15', rest: 60 },
        { name: 'Tríceps Corda', sets: 3, reps: '15-20', rest: 45 }
      ]
    },
    {
      day: 'Terça',
      name: 'Costas e Bíceps',
      completed: false,
      exercises: [
        { name: 'Barra Fixa', sets: 4, reps: '8-10', rest: 120 },
        { name: 'Remada Curvada', sets: 4, reps: '10-12', rest: 90 },
        { name: 'Puxada Alta', sets: 3, reps: '12-15', rest: 60 },
        { name: 'Rosca Direta', sets: 3, reps: '10-12', rest: 60 },
        { name: 'Rosca Martelo', sets: 3, reps: '12-15', rest: 45 }
      ]
    },
    {
      day: 'Quarta',
      name: 'Pernas',
      completed: false,
      exercises: [
        { name: 'Agachamento', sets: 4, reps: '8-12', rest: 120 },
        { name: 'Leg Press', sets: 4, reps: '12-15', rest: 90 },
        { name: 'Cadeira Extensora', sets: 3, reps: '15-20', rest: 60 },
        { name: 'Cadeira Flexora', sets: 3, reps: '12-15', rest: 60 },
        { name: 'Panturrilha', sets: 4, reps: '15-20', rest: 45 }
      ]
    },
    {
      day: 'Quinta',
      name: 'Ombros e Abdômen',
      completed: false,
      exercises: [
        { name: 'Desenvolvimento', sets: 4, reps: '10-12', rest: 90 },
        { name: 'Elevação Lateral', sets: 3, reps: '12-15', rest: 60 },
        { name: 'Elevação Frontal', sets: 3, reps: '12-15', rest: 60 },
        { name: 'Encolhimento', sets: 3, reps: '15-20', rest: 60 },
        { name: 'Abdominais', sets: 4, reps: '20-30', rest: 30 }
      ]
    },
    {
      day: 'Sexta',
      name: 'Treino Completo',
      completed: false,
      exercises: [
        { name: 'Supino', sets: 3, reps: '10-12', rest: 90 },
        { name: 'Remada', sets: 3, reps: '10-12', rest: 90 },
        { name: 'Agachamento', sets: 3, reps: '10-12', rest: 120 },
        { name: 'Desenvolvimento', sets: 3, reps: '10-12', rest: 90 }
      ]
    }
  ]);

  const [workoutHistory, setWorkoutHistory] = useState([
    { exercise: 'Supino Reto', data: [
      { date: '06/11', weight: 60, reps: 12 },
      { date: '13/11', weight: 62.5, reps: 12 },
      { date: '20/11', weight: 65, reps: 10 },
      { date: '27/11', weight: 65, reps: 12 },
      { date: '04/12', weight: 67.5, reps: 10 }
    ]},
    { exercise: 'Agachamento', data: [
      { date: '06/11', weight: 80, reps: 10 },
      { date: '13/11', weight: 85, reps: 10 },
      { date: '20/11', weight: 85, reps: 12 },
      { date: '27/11', weight: 90, reps: 10 },
      { date: '04/12', weight: 92.5, reps: 10 }
    ]},
    { exercise: 'Barra Fixa', data: [
      { date: '06/11', weight: 0, reps: 8 },
      { date: '13/11', weight: 0, reps: 9 },
      { date: '20/11', weight: 2.5, reps: 8 },
      { date: '27/11', weight: 2.5, reps: 10 },
      { date: '04/12', weight: 5, reps: 8 }
    ]}
  ]);

  const [currentSets, setCurrentSets] = useState({});

  // Funções do cronômetro de descanso
  const startRest = (seconds = defaultRestTime) => {
    // Limpa timer anterior se existir
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    setRestTimeRemaining(seconds);
    setIsResting(true);
    
    // Inicia contagem regressiva
    intervalRef.current = setInterval(() => {
      setRestTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          setIsResting(false);
          
          // Vibração e som ao final
          if (navigator.vibrate) {
            navigator.vibrate([200, 100, 200]);
          }
          
          // Toca som (opcional)
          try {
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZSA0PVKzn77FgGAw+ltryxnMpBSh+zPLaizsIGGS57OihUBELTKXh8bllHAU2jdXzzn0vBSF1xe/glEILElyx6OyrWBUIQ5zd8sFuJAUuhM/z1YU2Bhxqvu7mnEoODlOq5O+zYBoMPJPY88p2KwUme8rx3I4+CRZiturqpVITC0mi4PG9aR8GNIzU8tGAMQYfccXv45dFDBFYr+ftrVoVCEKb3PLEcSYELIHO8diJOQcZab3s56BODwxPqOPwtWIbCzuP1vPPfzAFI3fH8N+SQQoUXrTp66hVFApGnt/yvmwhBTCG0PPTgjMGHW7A7eSaRw0PVKzn77FgGAw+ltryxnMpBSh+zPLaizsIGGS57OihUBELTKXh8bllHAU2jdXzzn0vBSF1xe/glEILElyx6OyrWBUIQ5zd8sFuJAUuhM/z1YU2Bhxqvu7mnEoODlOq5O+zYBoMPJPY88p2KwUme8rx3I4+CRZiturqpVITC0mi4PG9aR8GNIzU8tGAMQYfccXv45dFDBFYr+ftrVoVCEKb3PLEcSYELIHO8diJOQcZab3s56BODwxPqOPwtWIbCzuP1vPPfzAFI3fH8N+SQQoUXrTp66hVFApGnt/yvmwhBTCG0PPTgjMGHW7A7eSaRw0PVKzn77FgGAw+ltryxnMpBSh+zPLaizsIGGS57OihUBELTKXh8bllHAU2jdXzzn0vBSF1xe/glEILElyx6OyrWBUIQ5zd8sFuJAUuhM/z1YU2Bhxqvu7mnEoODlOq5O+zYBoMPJPY88p2KwUme8rx3I4+CRZiturqpVITC0mi4PG9aR8GNIzU8tGAMQYfccXv45dFDBFYr+ftrVoVCEKb3PLEcSYELIHO8diJOQcZab3s56BODwxPqOPwtWIbCzuP1vPPfzAFI3fH8N+SQQoUXrTp66hVFApGnt/yvmwhBTCG0PPTgjMGHW7A7eSaRw0PVKzn77FgGAw+ltryxnMpBSh+zPLaizsIGGS57OihUBELTKXh8bllHAU2jdXzzn0vBSF1xe/glEILElyx6OyrWBUIQ5zd8sFuJAUuhM/z1YU2Bhxqvu7mnEoODlOq5O+zYBoMPJPY88p2KwUme8rx3I4+CRZiturqpVITC0mi4PG9aR8GNIzU8tGAMQYfccXv45dFDBFYr+ft');
            audio.play();
          } catch (e) {
            console.log('Som não suportado');
          }
          
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const stopRest = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setIsResting(false);
    setRestTimeRemaining(0);
  };

  const skipRest = () => {
    stopRest();
  };

  // Limpa timer quando componente desmonta
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Formata tempo para exibição (MM:SS)
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Calcula porcentagem para o círculo de progresso
  const getRestProgress = (exercise) => {
    if (!isResting) return 0;
    const totalTime = exercise?.rest || defaultRestTime;
    return ((totalTime - restTimeRemaining) / totalTime) * 100;
  };

  const recordSet = (exerciseIndex, weight, reps) => {
    const key = `${selectedWorkout.day}-${exerciseIndex}`;
    const currentData = currentSets[key] || [];
    
    setCurrentSets({
      ...currentSets,
      [key]: [...currentData, { weight, reps, timestamp: new Date() }]
    });
    
    // Inicia descanso automático após registrar série
    const exercise = selectedWorkout.exercises[exerciseIndex];
    if (exercise.rest) {
      startRest(exercise.rest);
    }
  };

  const completeWorkout = () => {
    setWeekWorkouts(weekWorkouts.map(w => 
      w.day === selectedWorkout.day ? { ...w, completed: true } : w
    ));
    setSelectedWorkout(null);
    setCurrentExerciseIndex(0);
    stopRest(); // Para o cronômetro ao finalizar treino
    setActiveTab('home');
  };

  const getCurrentExercise = () => {
    if (!selectedWorkout) return null;
    return selectedWorkout.exercises[currentExerciseIndex];
  };

  const nextExercise = () => {
    if (currentExerciseIndex < selectedWorkout.exercises.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
      stopRest(); // Para o cronômetro ao trocar de exercício
    }
  };

  const previousExercise = () => {
    if (currentExerciseIndex > 0) {
      setCurrentExerciseIndex(currentExerciseIndex - 1);
      stopRest(); // Para o cronômetro ao trocar de exercício
    }
  };

  // Componente do Cronômetro de Descanso
  const RestTimer = ({ exercise }) => {
    if (!isResting) return null;
    
    const progress = getRestProgress(exercise);
    const circumference = 2 * Math.PI * 45;
    const offset = circumference - (progress / 100) * circumference;
    
    return (
      <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-8 shadow-2xl max-w-md w-full mx-4 border border-gray-700">
          <div className="text-center mb-6">
            <div className="flex items-center justify-center gap-2 text-emerald-400 mb-2">
              <Timer className="w-5 h-5" />
              <h3 className="text-xl font-bold">Tempo de Descanso</h3>
            </div>
            <p className="text-gray-400 text-sm">Recupere o fôlego para a próxima série</p>
          </div>
          
          {/* Círculo de progresso */}
          <div className="relative flex items-center justify-center mb-6">
            <svg className="w-48 h-48 transform -rotate-90">
              {/* Círculo de fundo */}
              <circle
                cx="96"
                cy="96"
                r="45"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                className="text-gray-700"
              />
              {/* Círculo de progresso */}
              <circle
                cx="96"
                cy="96"
                r="45"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className={`transition-all duration-1000 ${
                  restTimeRemaining <= 5 ? 'text-red-500' : 
                  restTimeRemaining <= 10 ? 'text-yellow-500' : 
                  'text-emerald-500'
                }`}
                strokeLinecap="round"
              />
            </svg>
            
            {/* Tempo no centro */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className={`text-6xl font-bold mb-1 ${
                restTimeRemaining <= 5 ? 'text-red-500 animate-pulse' : 
                restTimeRemaining <= 10 ? 'text-yellow-500' : 
                'text-emerald-400'
              }`}>
                {restTimeRemaining}
              </div>
              <div className="text-gray-400 text-sm">segundos</div>
            </div>
          </div>

          {/* Mensagem motivacional */}
          <div className="bg-gray-800/50 rounded-xl p-4 mb-6 border border-gray-700">
            <p className="text-center text-gray-300 text-sm">
              {restTimeRemaining > 30 ? '💪 Respire fundo e mantenha o foco!' :
               restTimeRemaining > 10 ? '⚡ Prepare-se, está quase na hora!' :
               '🔥 Vamos lá! Próxima série chegando!'}
            </p>
          </div>
          
          {/* Botões de ação */}
          <div className="flex gap-3">
            <button
              onClick={skipRest}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 px-6 rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
            >
              <ChevronRight className="w-5 h-5" />
              Pular Descanso
            </button>
            <button
              onClick={stopRest}
              className="bg-red-600 hover:bg-red-700 text-white py-3 px-6 rounded-xl font-semibold transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {/* Indicador de progresso linear */}
          <div className="mt-4 bg-gray-700 rounded-full h-2 overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ${
                restTimeRemaining <= 5 ? 'bg-red-500' : 
                restTimeRemaining <= 10 ? 'bg-yellow-500' : 
                'bg-emerald-500'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    );
  };

  // Renderização principal
  if (selectedWorkout) {
    const currentExercise = getCurrentExercise();
    const exerciseKey = `${selectedWorkout.day}-${currentExerciseIndex}`;
    const completedSets = currentSets[exerciseKey] || [];

    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-emerald-900 text-white">
        <RestTimer exercise={currentExercise} />
        
        <div className="max-w-4xl mx-auto p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={() => {
                setSelectedWorkout(null);
                setCurrentExerciseIndex(0);
                stopRest();
              }}
              className="text-gray-400 hover:text-white transition-colors"
            >
              ← Voltar
            </button>
            <h1 className="text-2xl font-bold">{selectedWorkout.name}</h1>
            <div className="w-16"></div>
          </div>

          {/* Progress */}
          <div className="bg-gray-800/50 rounded-2xl p-6 mb-8 backdrop-blur-sm border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <span className="text-gray-400">Progresso</span>
              <span className="text-emerald-400 font-bold">
                {currentExerciseIndex + 1} / {selectedWorkout.exercises.length}
              </span>
            </div>
            <div className="bg-gray-700 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-500 to-emerald-400 h-full transition-all duration-500"
                style={{ width: `${((currentExerciseIndex + 1) / selectedWorkout.exercises.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Current Exercise */}
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 shadow-2xl border border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold">{currentExercise.name}</h2>
              <div className="flex items-center gap-2 text-emerald-400">
                <Timer className="w-5 h-5" />
                <span className="font-semibold">{currentExercise.rest}s</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-gray-700/50 rounded-xl p-4 border border-gray-600">
                <div className="text-gray-400 text-sm mb-1">Séries</div>
                <div className="text-2xl font-bold">{currentExercise.sets}</div>
              </div>
              <div className="bg-gray-700/50 rounded-xl p-4 border border-gray-600">
                <div className="text-gray-400 text-sm mb-1">Repetições</div>
                <div className="text-2xl font-bold">{currentExercise.reps}</div>
              </div>
            </div>

            {/* Record Set Form */}
            <div className="bg-gray-700/30 rounded-xl p-6 mb-6 border border-gray-600">
              <h3 className="text-lg font-semibold mb-4">Registrar Série {completedSets.length + 1}</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const weight = parseFloat(e.target.weight.value);
                  const reps = parseInt(e.target.reps.value);
                  recordSet(currentExerciseIndex, weight, reps);
                  e.target.reset();
                }}
                className="flex gap-4"
              >
                <input
                  type="number"
                  name="weight"
                  placeholder="Peso (kg)"
                  step="0.5"
                  required
                  className="flex-1 bg-gray-800 border border-gray-600 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
                <input
                  type="number"
                  name="reps"
                  placeholder="Reps"
                  required
                  className="w-24 bg-gray-800 border border-gray-600 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20"
                >
                  <Check className="w-5 h-5" />
                  Adicionar
                </button>
              </form>
            </div>

            {/* Botão Iniciar Descanso Manual */}
            {!isResting && (
              <div className="mb-6">
                <button
                  onClick={() => startRest(currentExercise.rest || defaultRestTime)}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-3 shadow-lg"
                >
                  <Timer className="w-6 h-6" />
                  Iniciar Descanso ({currentExercise.rest || defaultRestTime}s)
                </button>
              </div>
            )}

            {/* Completed Sets */}
            {completedSets.length > 0 && (
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-400 mb-3">Séries Completadas</h4>
                <div className="space-y-2">
                  {completedSets.map((set, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-gray-700/30 rounded-lg p-3 border border-gray-600"
                    >
                      <span className="text-emerald-400 font-semibold">Série {index + 1}</span>
                      <div className="flex gap-4">
                        <span>{set.weight} kg</span>
                        <span>{set.reps} reps</span>
                      </div>
                      <Check className="w-5 h-5 text-emerald-400" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex gap-4">
              <button
                onClick={previousExercise}
                disabled={currentExerciseIndex === 0}
                className={`flex-1 py-3 rounded-xl font-semibold transition-all ${
                  currentExerciseIndex === 0
                    ? 'bg-gray-700/50 text-gray-500 cursor-not-allowed'
                    : 'bg-gray-700 hover:bg-gray-600 text-white'
                }`}
              >
                ← Anterior
              </button>
              {currentExerciseIndex === selectedWorkout.exercises.length - 1 ? (
                <button
                  onClick={completeWorkout}
                  className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 text-white py-3 rounded-xl font-semibold transition-all shadow-lg shadow-emerald-500/30"
                >
                  Finalizar Treino ✓
                </button>
              ) : (
                <button
                  onClick={nextExercise}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold transition-all"
                >
                  Próximo →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Home View
  if (activeTab === 'home') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-emerald-900 text-white">
        <div className="max-w-6xl mx-auto p-6">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent">
              Coach.AI
            </h1>
            <p className="text-gray-400">Seu treino de hoje</p>
          </div>

          {/* Today's Workout */}
          <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl p-8 mb-8 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <Dumbbell className="w-8 h-8" />
              <div>
                <h2 className="text-2xl font-bold">{weekWorkouts[1].name}</h2>
                <p className="text-emerald-100">{weekWorkouts[1].day}</p>
              </div>
            </div>
            <button
              onClick={() => setSelectedWorkout(weekWorkouts[1])}
              className="w-full bg-white text-emerald-700 py-4 rounded-xl font-bold hover:bg-emerald-50 transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              <Play className="w-5 h-5" />
              Iniciar Treino
            </button>
          </div>

          {/* Week Schedule */}
          <div className="bg-gray-800/50 rounded-2xl p-6 backdrop-blur-sm border border-gray-700">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Calendar className="w-6 h-6 text-emerald-400" />
              Treinos da Semana
            </h3>
            <div className="space-y-3">
              {weekWorkouts.map((workout, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedWorkout(workout)}
                  className="w-full bg-gray-700/50 hover:bg-gray-700 rounded-xl p-4 transition-all flex items-center justify-between group border border-gray-600"
                >
                  <div className="flex items-center gap-4">
                    {workout.completed ? (
                      <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
                        <Check className="w-6 h-6" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-600 flex items-center justify-center">
                        <Dumbbell className="w-5 h-5" />
                      </div>
                    )}
                    <div className="text-left">
                      <div className="font-semibold">{workout.name}</div>
                      <div className="text-sm text-gray-400">{workout.day}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors" />
                </button>
              ))}
            </div>
          </div>

          {/* Bottom Navigation */}
          <div className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-lg border-t border-gray-800">
            <div className="max-w-6xl mx-auto flex justify-around p-4">
              <button
                onClick={() => setActiveTab('home')}
                className="flex flex-col items-center gap-1 text-emerald-400"
              >
                <Dumbbell className="w-6 h-6" />
                <span className="text-xs font-medium">Treinos</span>
              </button>
              <button
                onClick={() => setActiveTab('progress')}
                className="flex flex-col items-center gap-1 text-gray-400 hover:text-white transition-colors"
              >
                <TrendingUp className="w-6 h-6" />
                <span className="text-xs font-medium">Progresso</span>
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className="flex flex-col items-center gap-1 text-gray-400 hover:text-white transition-colors"
              >
                <User className="w-6 h-6" />
                <span className="text-xs font-medium">Perfil</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Progress View
  if (activeTab === 'progress') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-emerald-900 text-white pb-24">
        <div className="max-w-6xl mx-auto p-6">
          <h1 className="text-3xl font-bold mb-8">Evolução</h1>
          
          <div className="space-y-6">
            {workoutHistory.map((exercise, index) => (
              <div key={index} className="bg-gray-800/50 rounded-2xl p-6 backdrop-blur-sm border border-gray-700">
                <h3 className="text-xl font-bold mb-4">{exercise.exercise}</h3>
                <div className="space-y-2">
                  {exercise.data.map((entry, i) => (
                    <div key={i} className="flex justify-between items-center bg-gray-700/30 rounded-lg p-3">
                      <span className="text-gray-400">{entry.date}</span>
                      <div className="flex gap-4">
                        <span className="font-semibold">{entry.weight} kg</span>
                        <span className="text-emerald-400">{entry.reps} reps</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Navigation */}
          <div className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-lg border-t border-gray-800">
            <div className="max-w-6xl mx-auto flex justify-around p-4">
              <button
                onClick={() => setActiveTab('home')}
                className="flex flex-col items-center gap-1 text-gray-400 hover:text-white transition-colors"
              >
                <Dumbbell className="w-6 h-6" />
                <span className="text-xs font-medium">Treinos</span>
              </button>
              <button
                onClick={() => setActiveTab('progress')}
                className="flex flex-col items-center gap-1 text-emerald-400"
              >
                <TrendingUp className="w-6 h-6" />
                <span className="text-xs font-medium">Progresso</span>
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className="flex flex-col items-center gap-1 text-gray-400 hover:text-white transition-colors"
              >
                <User className="w-6 h-6" />
                <span className="text-xs font-medium">Perfil</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Profile View
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-emerald-900 text-white pb-24">
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-8">Perfil</h1>
        
        <div className="bg-gray-800/50 rounded-2xl p-8 backdrop-blur-sm border border-gray-700">
          <div className="flex items-center gap-6 mb-8">
            <div className="w-20 h-20 rounded-full bg-emerald-600 flex items-center justify-center text-3xl font-bold">
              F
            </div>
            <div>
              <h2 className="text-2xl font-bold">Felipe Silva</h2>
              <p className="text-gray-400">felipe@email.com</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-gray-700/30 rounded-xl">
              <span>Treinos Completados</span>
              <span className="text-emerald-400 font-bold">23</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gray-700/30 rounded-xl">
              <span>Tempo de Descanso Padrão</span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={defaultRestTime}
                  onChange={(e) => setDefaultRestTime(parseInt(e.target.value))}
                  className="w-20 bg-gray-800 border border-gray-600 rounded-lg px-3 py-1 text-white"
                />
                <span className="text-gray-400">segundos</span>
              </div>
            </div>
            <div className="flex justify-between items-center p-4 bg-gray-700/30 rounded-xl">
              <span>Sequência Atual</span>
              <span className="text-emerald-400 font-bold">7 dias 🔥</span>
            </div>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-lg border-t border-gray-800">
          <div className="max-w-6xl mx-auto flex justify-around p-4">
            <button
              onClick={() => setActiveTab('home')}
              className="flex flex-col items-center gap-1 text-gray-400 hover:text-white transition-colors"
            >
              <Dumbbell className="w-6 h-6" />
              <span className="text-xs font-medium">Treinos</span>
              </button>
            <button
              onClick={() => setActiveTab('progress')}
              className="flex flex-col items-center gap-1 text-gray-400 hover:text-white transition-colors"
            >
              <TrendingUp className="w-6 h-6" />
              <span className="text-xs font-medium">Progresso</span>
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className="flex flex-col items-center gap-1 text-emerald-400"
            >
              <User className="w-6 h-6" />
              <span className="text-xs font-medium">Perfil</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoachAI;