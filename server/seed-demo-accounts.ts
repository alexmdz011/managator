import { storage } from "./storage";

const DEMO_PASSWORD = "mngtr321";

const demoAccounts = [
  {
    email: "superadmin@demo.com",
    password: DEMO_PASSWORD,
    firstName: "Demo",
    lastName: "SuperAdmin",
    role: "superadmin" as const,
    phone: "555-0000",
  },
  {
    email: "owner@demo.com",
    password: DEMO_PASSWORD,
    firstName: "Demo",
    lastName: "Owner",
    role: "owner" as const,
    phone: "555-0001",
  },
  {
    email: "manager@demo.com",
    password: DEMO_PASSWORD,
    firstName: "Demo",
    lastName: "Manager",
    role: "manager" as const,
    phone: "555-0002",
  },
  {
    email: "tenant@demo.com",
    password: DEMO_PASSWORD,
    firstName: "Demo",
    lastName: "Tenant",
    role: "tenant" as const,
    phone: "555-0003",
  },
  {
    email: "vendor@demo.com",
    password: DEMO_PASSWORD,
    firstName: "Demo",
    lastName: "Vendor",
    role: "vendor" as const,
    phone: "555-0004",
  },
];

export async function seedDemoAccounts() {
  console.log("Checking demo accounts...");
  
  for (const account of demoAccounts) {
    const existing = await storage.getUserByEmail(account.email);
    if (!existing) {
      await storage.createUser(account);
      console.log(`Created demo account: ${account.email} (${account.role})`);
    } else {
      console.log(`Demo account already exists: ${account.email}`);
    }
  }
  
  console.log("Demo accounts ready!");
}
