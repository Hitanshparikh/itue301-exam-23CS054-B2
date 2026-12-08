const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Asynchronous SMS reminder listener registered once at server startup.
 * Runs in the background after POST /api/v1/appointments sends HTTP 201,
 * simulating a 2-second SMS gateway call. Errors are caught and logged
 * so a reminder failure can never crash the API server.
 */
appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    const formattedDate =
      date instanceof Date
        ? date.toISOString().split('T')[0]
        : String(date || '').split('T')[0];

    console.log(
      `[REMINDER] start | ${new Date().toISOString()} | ${appointmentNo} | ${doctorName} | ${formattedDate} ${timeSlot}`
    );

    // Simulate a 2-second asynchronous SMS notification dispatch
    await delay(2000);

    console.log(
      `[REMINDER] done  | ${new Date().toISOString()} | ${appointmentNo} | SMS sent for ${doctorName} on ${formattedDate} at ${timeSlot}`
    );
  } catch (err) {
    console.error(
      `[REMINDER] error | ${new Date().toISOString()} | Failed to dispatch SMS reminder:`,
      err.message
    );
  }
});
