import { connectDB } from "./config/db";
import { Category } from "./models/Category";
import { SubCategory } from "./models/SubCategory";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "./models/User";

const SEED: Record<string, string[]> = {
  Science: ["Space", "Biology", "Physics", "Chemistry"],
  Technology: ["Artificial Intelligence", "Web Development", "Cybersecurity", "Databases"],
  History: ["Ancient", "Medieval", "Modern", "World Wars"],
  Mathematics: ["Algebra", "Geometry", "Calculus", "Statistics"],
  Languages: ["English", "Spanish", "Hebrew", "French"],
};

async function run() {
  // 1. קודם כל מתחברים למסד הנתונים
  await connectDB();

  // 2. יצירת מנהל מערכת (זה היה בחוץ קודם - עכשיו זה בפנים ובטוח)
  const adminPhone = "0500000000";
  const existingAdmin = await User.findOne({ phone: adminPhone });
  
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash("admin123", 10);
    await User.create({
      name: "System Admin",
      phone: adminPhone,
      password: hashedPassword,
      role: "admin"
    });
    console.log("Admin user created: 0500000000 / admin123");
  }

  // 3. יצירת קטגוריות ותתי-קטגוריות
  for (const [catName, subs] of Object.entries(SEED)) {
    const category = await Category.findOneAndUpdate(
      { name: catName },
      { name: catName },
      { upsert: true, new: true }
    );

    for (const sub of subs) {
      await SubCategory.updateOne(
        { name: sub, category_id: category!._id },
        { name: sub, category_id: category!._id },
        { upsert: true }
      );
    }
    console.log(`Seeded ${catName} with ${subs.length} sub-categories`);
  }

  // 4. ניתוק מסודר
  await mongoose.disconnect();
  console.log("Done.");
}

// הפעלת הפונקציה הראשית
run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});