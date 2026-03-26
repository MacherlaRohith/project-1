import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // 💡 Helpful to see WHICH database you are actually hitting
    console.log(`🚀 MongoDB Connected: ${conn.connection.host}`);
    
    // Listen for errors after the initial connection
    mongoose.connection.on("error", (err) => {
      console.error(`Error after initial connection: ${err}`);
    });

  } catch (error) {
    // 💡 Colors can help in terminal (requires 'colors' package, or use plain text)
    console.error(`❌ Database Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;