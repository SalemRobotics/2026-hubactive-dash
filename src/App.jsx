import { useEffect, useState } from 'react'
import io from 'socket.io-client'
import './App.css'

function App() {
  const [hubActive, setHubActive] = useState(true)
  const [phaseTime, setPhaseTime] = useState(0)
  const [matchTime, setMatchTime] = useState(140) // Total match time in seconds
  const [connected, setConnected] = useState(false)
  const [robotAddress, setRobotAddress] = useState('roboRIO-6324-FRC.local')
  const [socket, setSocket] = useState(null)
  const [autonomous, setAutonomous] = useState(false)

  // Calculate if we're approaching endgame (55-30 seconds remaining in match)
  const showEndgameWarning = matchTime >= 30 && matchTime <= 55

  // Format time with padding (spaces, not leading zeros)
  const formatTime = (time) => {
    const rounded = Math.round(time)
    return rounded.toString().padStart(3, ' ')
  }

  // Get the display status text
  const getStatusText = () => {
    if (autonomous) {
      return 'AUTO'
    }
    return hubActive ? 'ACTIVE' : 'INACTIVE'
  }

  useEffect(() => {
    // Connect to the backend server
    const newSocket = io()
    setSocket(newSocket)

    newSocket.on('connect', () => {
      setConnected(true)
    })

    newSocket.on('status_update', (status) => {
      setHubActive(status.active)
      setPhaseTime(status.phase_time)
      setMatchTime(status.match_time || 140)
      setAutonomous(status.autonomous || false)
    })

    newSocket.on('disconnect', () => {
      setConnected(false)
      setPhaseTime(0)
    })

    return () => {
      newSocket.disconnect()
    }
  }, [])

  // Demo mode: cycle through states (only if not connected to real server)
  useEffect(() => {
    if (connected) {
      return // Use real data from server
    }

    let stage = 0 // 0=AUTO, 1=ACTIVE, 2=INACTIVE, 3=ENDGAME
    let phaseRemaining = 10
    let totalMatchTime = 140

    const interval = setInterval(() => {
      phaseRemaining -= 1
      totalMatchTime -= 1

      if (phaseRemaining <= 0) {
        stage = (stage + 1) % 4
        if (stage === 0) phaseRemaining = 10 // AUTO: 10 seconds
        else if (stage === 1) phaseRemaining = 25 // ACTIVE: 25 seconds
        else if (stage === 2) phaseRemaining = 25 // INACTIVE: 25 seconds
        else if (stage === 3) phaseRemaining = 30 // ENDGAME: 30 seconds
      }

      // Reset if match is done
      if (totalMatchTime <= 0) {
        totalMatchTime = 140
        stage = 0
        phaseRemaining = 10
      }

      setPhaseTime(phaseRemaining)
      setMatchTime(totalMatchTime)
      setAutonomous(stage === 0)
      setHubActive(stage === 1 || stage === 3)
    }, 1000)

    return () => clearInterval(interval)
  }, [connected])

  const handleAddressChange = (e) => {
    const newAddress = e.target.value
    setRobotAddress(newAddress)
  }

  const handleAddressSubmit = (e) => {
    if (e.key === 'Enter' && socket) {
      socket.emit('set_robot_address', { address: robotAddress })
    }
  }

  return (
    <div className="container">
      <div className="content">
        <div className="match-timer">
          {formatTime(matchTime)}
        </div>

        <div className={`status-display ${autonomous ? 'auto' : (hubActive ? 'active' : 'inactive')}`}>
          {getStatusText()} {formatTime(phaseTime)}
        </div>

        {showEndgameWarning && (
          <div className="endgame-warning">
            → ENDGAME
          </div>
        )}
      </div>

      <div className={`connection-bar ${connected ? 'connected' : 'disconnected'}`}>
        <input
          type="text"
          value={robotAddress}
          onChange={handleAddressChange}
          onKeyPress={handleAddressSubmit}
          placeholder="Robot IP/mDNS address"
          className="address-input"
        />
      </div>
    </div>
  )
}

export default App
