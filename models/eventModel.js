const mongoose = require("mongoose");

const playerSchema = new mongoose.Schema({
    freeFireUID: { type: String, required: true },
    name: { type: String, required: true },
});

const teamSchema = new mongoose.Schema({
    teamName: { type: String, required: true, unique: true },
    leader: {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        freeFireUID: { type: String, required: true },
        name: { type: String, required: true }
    },
    firstPlayer: playerSchema,
    secondPlayer: playerSchema,
    thirdPlayer: playerSchema,
    teamAvtarImage: { type: String},
    points: { type: Number, default: 0 },
    status: { type: String, default: "active" },
});

const eventSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: String,
    imageUrl: String,
    status: { type: String, enum: ["upcoming", "ongoing", "completed"], default: "upcoming" },
    map: String,
    maxTeams: Number,
    entryFee: Number,
    prizePool: Number,
    firstPrize: Number,
    secondPrize: Number,
    thirdPrize: Number,
    startDate: String,
    endDate: String,
    eventpng: String,
    cardbgcolor: String,
    titleprizecolor: String,
    prizepoolcolor: String,
    datetimecolor: String,
    eventRules: String,
    textcolor: String,
    descriptioncolor: String,
    joinedTeams: [teamSchema],
    winners: {
        first: String,
        second: String,
        third: String,
    }
});

module.exports = mongoose.model("Event", eventSchema);
