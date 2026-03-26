import mongoose from "mongoose";
import User from "./models/User.js";
import Event from "./models/Event.js";
import TicketType from "./models/TicketType.js";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

async function seed() {
  const logFile = path.resolve(__dirname, "seed_log.txt");
  const log = (msg) => {
    console.log(msg);
    fs.appendFileSync(logFile, msg + "\n");
  };
  
  log("Seeding process started at " + new Date().toISOString());
  try {
    log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);
    log("Connected to MongoDB.");

    let org1 = await User.findOne({ email: "org@test.com" });
    if (!org1) {
      log("ERROR: org@test.com not found. Skipping event creation for this user.");
    }

    let org2 = await User.findOne({ email: "organizer@eventify.com" });
    if (!org2) {
      log("ERROR: organizer@eventify.com not found. Skipping event creation for this user.");
    }

    if (!org1 && !org2) {
      log("No organizers found. Exiting.");
      process.exit(1);
    }

    // Event for org1 (org@test.com)
    const event1 = await Event.create({
      title: "Tech Conference 2026",
      description: "A deep dive into AI and Cloud computing.",
      date: new Date("2026-10-15"),
      location: "San Francisco, CA",
      organizer: org1._id,
      category: "Technology",
      status: "ACTIVE"
    });

    const tickets1 = await TicketType.insertMany([
      { event: event1._id, name: "Early Bird", price: 199, totalSeats: 50 },
      { event: event1._id, name: "General Admission", price: 299, totalSeats: 200 },
      { event: event1._id, name: "VIP Pass", price: 599, totalSeats: 20 }
    ]);

    event1.ticketTypes = tickets1.map(t => t._id);
    await event1.save();

    // Events for org2 (organizer@eventify.com)
    // Event 2a
    const event2a = await Event.create({
      title: "Summer Music Festival",
      description: "Three days of non-stop music and fun.",
      date: new Date("2026-07-20"),
      location: "Chicago, IL",
      organizer: org2._id,
      category: "Music",
      status: "ACTIVE"
    });

    const tickets2a = await TicketType.insertMany([
      { event: event2a._id, name: "Standard", price: 150, totalSeats: 500 },
      { event: event2a._id, name: "Premium", price: 300, totalSeats: 100 },
      { event: event2a._id, name: "Backstage Experience", price: 1000, totalSeats: 5 }
    ]);

    event2a.ticketTypes = tickets2a.map(t => t._id);
    await event2a.save();

    // Event 2b
    const event2b = await Event.create({
      title: "Culinary Workshop",
      description: "Learn from world-class chefs.",
      date: new Date("2026-11-05"),
      location: "New York, NY",
      organizer: org2._id,
      category: "Food",
      status: "PENDING"
    });

    const tickets2b = await TicketType.insertMany([
      { event: event2b._id, name: "Student", price: 50, totalSeats: 20 },
      { event: event2b._id, name: "Standard", price: 120, totalSeats: 30 },
      { event: event2b._id, name: "Pro Chef", price: 250, totalSeats: 10 }
    ]);

    event2b.ticketTypes = tickets2b.map(t => t._id);
    await event2b.save();

    console.log("Seeding complete!");
    process.exit(0);
  } catch (err) {
    console.error("Error seeding:", err);
    process.exit(1);
  }
}

seed();
