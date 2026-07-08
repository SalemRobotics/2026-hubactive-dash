const electronPath = require('electron')
console.log('Electron path:', electronPath)

// The electron module returns the path - we need to use the preload context
// For now, let's just use the shell to start electron with the right entry point
process.exit(0)
