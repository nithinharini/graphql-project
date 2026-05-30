const Event = require('../../models/event');
const User = require('../../models/user');

// get all events
const events = async (eventIds) => {
  try {
    const events = await Event.find({
      _id: { $in: eventIds },
    });

    return events.map((event) => {
      return transformEvent(event);
    });
  } catch (err) {
    throw err;
  }
};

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
// single Evenet
const singleEvent = async (eventId) => {
  const event = await Event.findById(eventId);
  return transformEvent(event);
};

// get user data
const user = async (userId) => {
  try {
    const user = await User.findById(userId);

    return {
      ...user._doc,
      _id: user.id,
      createdEvents: events.bind(this, user._doc.createdEvents),
    };
  } catch (err) {
    throw err;
  }
};

const transformEvent = event => {
  return {
    ...event._doc,
    _id: event.id,
    date: new Date(event._doc.date).toISOString(),
    Creator: user.bind(this, event._doc.Creator),
  }
}

exports.user = user;
exports.transformEvent = transformEvent;
// exports.events = events;
exports.singleEvent = singleEvent;
exports.booking = booking;