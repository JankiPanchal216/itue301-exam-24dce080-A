const { EventEmitter } = require('node:events');
//When the button is clicked the parcelEvent creates a new object of ParcelEvents

class ParcelEvents extends EventEmitter { }

module.exports = new ParcelEvents();
