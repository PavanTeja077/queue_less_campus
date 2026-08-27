module.exports = (io) => {
  io.on('connection', (socket) => {
    // Join a specific service queue room
    socket.on('join_queue', (serviceId) => {
      if (serviceId) {
        const room = serviceId.toString();
        socket.join(room);
      }
    });

    // Leave a specific service queue room
    socket.on('leave_queue', (serviceId) => {
      if (serviceId) {
        const room = serviceId.toString();
        socket.leave(room);
      }
    });

    // Also join global room for broad campus alerts
    socket.join('campus_global');

    socket.on('disconnect', () => {
      // Clean disconnect
    });
  });
};
