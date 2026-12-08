const EventEmitter = require('events');

/**
 * Custom EventEmitter class for MediSlot domain events (Task 5c).
 * Exporting a single shared instance allows controllers to emit events
 * and decoupled listeners to react asynchronously without blocking HTTP responses.
 */
class AppointmentEventEmitter extends EventEmitter {}

const appointmentEvents = new AppointmentEventEmitter();

module.exports = appointmentEvents;
