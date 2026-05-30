const Event = require('../../models/event');
const { user, transformEvent } = require('./merge');
// transform event for all events

module.exports = {
  events: async () => {
    try {
      const events = await Event.find();

      return events.map((event) => {
        return transformEvent(event);
      });
    } catch (err) {
      throw err;
    }
  },

  createEvent: async (arg) => {
    try {
      const event = new Event({
        title: arg.eventInput.title,
        description: arg.eventInput.description,
        price: +arg.eventInput.price,
        date: new Date(arg.eventInput.date),
        Creator: "6a1108bd9f03879cfb759c7a",
      });

      const result = await event.save();

      const createdEvent = {
        ...result._doc,
        _id: result._id.toString(),
        date: new Date(result._doc.date).toISOString(),
        Creator: user.bind(this, result._doc.Creator),
      };

     const creatorUser = await User.findById("6a1108bd9f03879cfb759c7a");
      if (!creatorUser) {
        throw new Error("User not found");
      }

      creatorUser.createdEvents.push(event._id);

      await creatorUser.save();
      return createdEvent;
    } catch (err) {
      throw err;
    }
  }
};
