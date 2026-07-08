from flask import Flask, send_from_directory
from flask_socketio import SocketIO, emit
from networktables import NetworkTables
import threading
import os
import webbrowser
import time

app = Flask(__name__, static_folder='dist', static_url_path='')
socketio = SocketIO(app, cors_allowed_origins="*")

# Store current hub status and robot address
hub_status = {
    'active': False,
    'phase_time': 0.0,
    'autonomous': False
}
robot_address = 'roboRIO-6324-FRC.local'
nt_connected = False
nt_thread = None

def setup_networktables(address):
    """Connect to NetworkTables and set up listeners"""
    global nt_connected
    try:
        print(f"Connecting to NetworkTables at {address}...")
        NetworkTables.initialize(server=address)

        # Add listener for changes
        NetworkTables.addGlobalListener(on_nt_change, immediateNotify=True)
        nt_connected = True
        print(f"Connected to NetworkTables successfully at {address}!")

    except Exception as e:
        nt_connected = False
        print(f"Failed to connect to NetworkTables at {address}: {e}")
        print("Make sure the robot is running and accessible")

def on_nt_change(key, value, isNew):
    """Handle NetworkTables value changes"""
    global hub_status

    if key == '/Match/Hub Active':
        hub_status['active'] = bool(value)
        broadcast_status()
    elif key == '/Match/Phase Time':
        hub_status['phase_time'] = float(value)
        broadcast_status()
    elif key == '/FMSInfo/IsAutonomous':
        hub_status['autonomous'] = bool(value)
        broadcast_status()

def broadcast_status():
    """Broadcast status to all connected clients"""
    socketio.emit('status_update', hub_status, broadcast=True)

@app.route('/')
def index():
    return send_from_directory(os.path.join(os.path.dirname(__file__), 'dist'), 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory(os.path.join(os.path.dirname(__file__), 'dist'), path)

@socketio.on('connect')
def handle_connect():
    print('Client connected')
    emit('status_update', hub_status)

@socketio.on('disconnect')
def handle_disconnect():
    print('Client disconnected')

@socketio.on('set_robot_address')
def handle_set_robot_address(data):
    """Handle robot address change from frontend"""
    global robot_address, nt_thread
    new_address = data.get('address', '').strip()

    if not new_address:
        print("Invalid address provided")
        return

    if new_address == robot_address:
        print(f"Already connected to {robot_address}")
        return

    print(f"Changing robot address to {new_address}")
    robot_address = new_address

    # Shutdown old connection
    try:
        NetworkTables.shutdown()
    except:
        pass

    # Start new connection in background thread
    if nt_thread and nt_thread.is_alive():
        nt_thread.join(timeout=2)

    nt_thread = threading.Thread(target=setup_networktables, args=(new_address,), daemon=True)
    nt_thread.start()

if __name__ == '__main__':
    # Set up NetworkTables in a background thread
    nt_thread = threading.Thread(target=setup_networktables, args=(robot_address,), daemon=True)
    nt_thread.start()

    print("Starting dashboard server on http://localhost:5000")

    # Open browser after a short delay
    def open_browser():
        time.sleep(1)
        webbrowser.open('http://localhost:5000')

    browser_thread = threading.Thread(target=open_browser, daemon=True)
    browser_thread.start()

    socketio.run(app, debug=False, host='127.0.0.1', port=5000)
