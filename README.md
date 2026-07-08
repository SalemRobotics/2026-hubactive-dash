# FRC Hub Status Dashboard

A dashboard application that displays whether the FRC hub is active or inactive by reading from NetworkTables.


!! This project is entirely AI generated claude slop

## Current Status

- **Frontend**: Built with React + Vite (fully functional)
- **UI**: Shows hub status (ACTIVE/INACTIVE) with phase time countdown
- **Backend**: To be integrated with Python Flask server
- **Demo**: Currently running with simulated data

## Setup

### Prerequisites
- Node.js (v18+)
- npm

### Installation

```bash
npm install
```

## Development

### Run with simulated data (demo mode):
```bash
npm run vite
```
Then open http://localhost:5173 in your browser.

### Production build:
```bash
npm run build
```

## Architecture

The dashboard has two parts:

1. **Frontend (React + Vite)**: 
   - Located in `src/`
   - Displays hub status with real-time updates
   - Responsive design with color-coded status

2. **Backend (Python Flask)** - To be implemented:
   - `server.py` - Flask app that serves the frontend and provides WebSocket connection to NetworkTables
   - Connects to robot at `roboRIO-6324-FRC.local:5810`
   - Reads `/Match/Hub Active` (boolean) and `/Match/Phase Time` (double)

## To Connect to Real NetworkTables

Edit `server.py` to uncomment the NetworkTables initialization, then run:

```bash
python3 -m flask --app server run
```

Then open http://localhost:5000 in your browser.

## Known Issues

- Electron integration had compatibility issues; falling back to web-based approach
- NetworkTables connection requires Python dependencies (flask-socketio, pynetworktables)
- Phase time display is currently simplified

## Next Steps

1. Set up Python environment and install dependencies
2. Test NetworkTables connection with actual robot
3. Implement proper real-time synchronization
4. Add error handling and reconnection logic
