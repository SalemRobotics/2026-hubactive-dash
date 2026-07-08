import { useEffect, useState } from 'react'
import io from 'socket.io-client'
import './App.css'

function App() {
  const [hubActive, setHubActive] = useState(false)
  const [phaseTime, setPhaseTime] = useState(0)
  const [matchTime, setMatchTime] = useState(0)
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
    if (!connected) {
      return 'NO RIO'
    }
    if (matchTime === 0) {
      return 'READY'
    }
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

        <div className={`status-display ${
          !connected ? 'no-rio' :
          matchTime === 0 ? 'ready' :
          autonomous ? 'auto' :
          hubActive ? 'active' : 'inactive'
        }`}>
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
