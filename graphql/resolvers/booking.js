const bcrypt = require("bcrypt");
const Event = require("../../models/event");
const Booking = require("../../models/booking");
const { singleEvent, user, transformEvent} = require("./merge");

// get all bookings
const booking = async () => {
  try {
    const bookings = await Booking.find();

    return bookings.map((booking) => {
      return {
        ...booking._doc,
        _id: booking.id,
        createdAt: new Date(booking._doc.createdAt).toISOString(),
        updatedAt: new Date(booking._doc.updatedAt).toISOString(),
      };
    });
  } catch (err) {
    throw err;
  }
};

module.exports = {

bookings: async () => {
    try {
        const bookings = await Booking.find();

        return bookings.map((booking) => {
        return {
            ...booking._doc,
            _id: booking.id,
            event: singleEvent.bind(this, booking._doc.event),
            user: user.bind(this, booking._doc.user),
            createdAt: new Date(booking._doc.createdAt).toISOString(),
            updatedAt: new Date(booking._doc.updatedAt).toISOString(),
        };
        });
    } catch (err) {
        throw err;
    }
  },
  bookEvent: async (args) => {
    try {
      const fetchedEvent = await Event.findById(args.eventId);

      if (!fetchedEvent) {
        throw new Error("Event not found");
      }

      const booking = new Booking({
        user: "6a1108bd9f03879cfb759c7a",
        event: fetchedEvent._id,
      });

      const result = await booking.save();
      return {
        ...result._doc,
        _id: result.id,
        event: singleEvent.bind(this, booking._doc.event),
        user: user.bind(this, booking._doc.user),
        createdAt: new Date(result._doc.createdAt).toISOString(),
        updatedAt: new Date(result._doc.updatedAt).toISOString(),
      };
    } catch (err) {
      throw err;
    }
  },
  cancelBooking: async (args) => {
    try {
      const booking = await Booking.findById(args.bookingId).populate('event');
      const event = transformEvent(booking.event);
      await Booking.deleteOne({_id: args.bookingId});
      return event;
    } catch (err) {
      throw err;
    }
  }
};
