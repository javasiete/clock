import { useState, useEffect, useRef } from "react";
import "./App.css";

function App() {
  const [breakLength, setBreakLength] = useState(5);
  const [sessionLength, setSessionLength] = useState(25);
  const [timeLeft, setTimeLeft] = useState(1500);
  const [timerLabel, setTimerLabel] = useState("Session");
  const [isRunning, setIsRunning] = useState(false);

  const intervalRef = useRef(null);
  const beepRef = useRef(null);

  // Traducir las etiquetas sin modificar los valores internos
  const translatedLabel =
    timerLabel === "Session" ? "Trabajo" : "Descanso";

  // Formato mm:ss
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  // Modificar duración de trabajo o descanso
  const changeLength = (type, amount) => {
    if (isRunning) return;

    if (type === "break") {
      setBreakLength((prev) =>
        Math.min(60, Math.max(1, prev + amount))
      );
    } else {
      setSessionLength((prev) => {
        const newLength = Math.min(60, Math.max(1, prev + amount));

        if (timerLabel === "Session") {
          setTimeLeft(newLength * 60);
        }

        return newLength;
      });
    }
  };

  // Reiniciar temporizador
  const resetTimer = () => {
    clearInterval(intervalRef.current);

    setIsRunning(false);
    setBreakLength(5);
    setSessionLength(25);
    setTimerLabel("Session");
    setTimeLeft(1500);

    if (beepRef.current) {
      beepRef.current.pause();
      beepRef.current.currentTime = 0;
    }
  };

  // Iniciar, pausar y reanudar
  const toggleTimer = () => {
    setIsRunning((prev) => !prev);
  };

  // Control de la cuenta regresiva
  useEffect(() => {
    if (!isRunning) return;

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev > 0) {
          return prev - 1;
        }

        return 0;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  // Cambiar entre trabajo y descanso al llegar a cero
  useEffect(() => {
    if (timeLeft !== 0 || !isRunning) return;

    if (beepRef.current) {
      beepRef.current.currentTime = 0;
      beepRef.current.play().catch(() => {});
    }

    if (timerLabel === "Session") {
      setTimerLabel("Break");
      setTimeLeft(breakLength * 60);
    } else {
      setTimerLabel("Session");
      setTimeLeft(sessionLength * 60);
    }
  }, [timeLeft, isRunning, timerLabel, breakLength, sessionLength]);

  return (
    <main className="app">
      <div className="clock-container">

        <h1>TIEMPO DE ENFOQUE</h1>

        <p className="subtitle">
          Encuentra tu ritmo. Mantén la concentración.
        </p>

        <div className="length-controls">

          {/* Duración del descanso */}
          <div className="length-box">
            <h2 id="break-label">Duración del descanso</h2>

            <div className="controls">
              <button
                id="break-decrement"
                onClick={() => changeLength("break", -1)}
                disabled={isRunning}
              >
                −
              </button>

              <span id="break-length">{breakLength}</span>

              <button
                id="break-increment"
                onClick={() => changeLength("break", 1)}
                disabled={isRunning}
              >
                +
              </button>
            </div>
          </div>

          {/* Duración del trabajo */}
          <div className="length-box">
            <h2 id="session-label">Duración de trabajo</h2>

            <div className="controls">
              <button
                id="session-decrement"
                onClick={() => changeLength("session", -1)}
                disabled={isRunning}
              >
                −
              </button>

              <span id="session-length">{sessionLength}</span>

              <button
                id="session-increment"
                onClick={() => changeLength("session", 1)}
                disabled={isRunning}
              >
                +
              </button>
            </div>
          </div>

        </div>

        {/* Temporizador principal */}
        <div className="timer">
          <p id="timer-label">{translatedLabel}</p>

          <div id="time-left">
            {formatTime(timeLeft)}
          </div>
        </div>

        {/* Controles */}
        <div className="timer-buttons">

          <button id="start_stop" onClick={toggleTimer}>
            {isRunning ? "❚❚ Pausar" : "▶ Iniciar"}
          </button>

          <button id="reset" onClick={resetTimer}>
            ↻ Reiniciar
          </button>

        </div>

        <p className="footer">
          TRABAJA · DESCANSA · REPITE
        </p>

        {/* Alarma sonora */}
        <audio
          id="beep"
          ref={beepRef}
          preload="auto"
          src="https://actions.google.com/sounds/v1/alarms/beep_short.ogg"
        />

      </div>
    </main>
  );
}

export default App;
