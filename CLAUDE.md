# FRC 6324 Hub Status
A hub active/inactive displayer, with alerts, for FRC Team 6324

## Overview
This is a lightweight electron app that connects to NetworkTables and displays if the hub is currently active or inactive based on the data from NT.

### 1. Network Connectivity
- Connect to NetworkTables from the driver station laptop, via robotIP or mDNS
- Auto-reconnect on connection loss or connection established
- Display connection status to the user

### 2. Hub status
- Read a clock/timestamp from networktables (we'll need to find the table/key)
- Determine if the hub is ACTIVE or INACTIVE
- Update status in real-time
- Display a timestamp of last status change

### 3. Visual Feedback
- Large clear display. The display should have all information text in very small text on the bottom of the window. The window should otherwise be completely grey, with a red "INACTIVE" when the hub is inactive, or a green string that shows the SHIFT NAME and the time remaining in that shift. Additionally, above this we should display the remaining time in the match in large white text. These messages should take up the majority of the display.
- Before the match, when the robot is disconnected it should read "NT DISCONNECTED" in red. When the robot is connected, it should read "SET AUTO".
- The network tables connected/disconnected status should be shown by a colored line that takes up the bottom of the screen, where the information text is. The bar should be blue when the robot is connected, and white when it is disconnected.

## Non-functional requirements
- Minimal resource footprint.
- Responsive UI, no lag when hub status changes
- Configurable robot address via UI.

## Data model
**Required NetworkTables key(s):**
- Specify the exact table path and key name that contains the hub clock/timestamp
  (e.g., `/robot/fpgaClock` or `/robot/hub/timestamp`)
- Define how to determine if the clock is "stale" (time threshold in ms?)

## Success Criteria
- [ ] Connects to NetworkTables reliably
- [ ] Correctly reads hub status from robot
- [ ] Displays status with <500ms latency
- [ ] Gracefully handles connection loss/reconnect