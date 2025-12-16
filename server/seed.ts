import { db } from "./db";
import { properties, units, tenants, maintenanceRequests } from "@shared/schema";

async function seed() {
  console.log("Seeding database...");

  // Clear existing data
  await db.delete(maintenanceRequests);
  await db.delete(units);
  await db.delete(tenants);
  await db.delete(properties);

  // Seed properties
  const [property1, property2, property3, property4, property5] = await db.insert(properties).values([
    {
      name: "Sunset Apartments",
      address: "123 Sunset Blvd",
      city: "Los Angeles",
      state: "CA",
      zip: "90001",
      country: "USA",
      units: 24,
      occupancy: 96,
      status: "Active",
      type: "Apartment Building",
      image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
      yearBuilt: "2010",
      manager: "John Doe",
      internalCode: "SA-001",
      rentDueDay: "1st",
      allowOnlinePayments: true,
      allowMaintenanceRequests: true
    },
    {
      name: "Highland Towers",
      address: "456 Highland Ave",
      city: "Seattle",
      state: "WA",
      zip: "98101",
      country: "USA",
      units: 48,
      occupancy: 92,
      status: "Active",
      type: "Commercial",
      image: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
      yearBuilt: "2015",
      manager: "Jane Smith",
      internalCode: "HT-002",
      rentDueDay: "5th",
      allowOnlinePayments: true,
      allowMaintenanceRequests: true
    },
    {
      name: "Downtown Lofts",
      address: "789 Main St",
      city: "New York",
      state: "NY",
      zip: "10001",
      country: "USA",
      units: 12,
      occupancy: 100,
      status: "Active",
      type: "Multi-Family",
      image: "https://images.unsplash.com/photo-1460317442991-0ec209397118?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
      yearBuilt: "1998",
      manager: "Mike Johnson",
      internalCode: "DL-003",
      rentDueDay: "1st",
      allowOnlinePayments: true,
      allowMaintenanceRequests: false
    },
    {
      name: "The Garden Complex",
      address: "321 Garden Ln",
      city: "Austin",
      state: "TX",
      zip: "73301",
      country: "USA",
      units: 36,
      occupancy: 88,
      status: "Archived",
      type: "Townhouse",
      image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
      yearBuilt: "2005",
      manager: "Sarah Williams",
      internalCode: "GC-004",
      rentDueDay: "1st",
      allowOnlinePayments: false,
      allowMaintenanceRequests: true
    },
    {
      name: "Riverside Condos",
      address: "555 River Rd",
      city: "Chicago",
      state: "IL",
      zip: "60601",
      country: "USA",
      units: 60,
      occupancy: 95,
      status: "Active",
      type: "Condominium",
      image: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
      yearBuilt: "2018",
      manager: "David Brown",
      internalCode: "RC-005",
      rentDueDay: "1st",
      allowOnlinePayments: true,
      allowMaintenanceRequests: true
    }
  ]).returning();

  // Seed units
  await db.insert(units).values([
    { 
      propertyId: property1.id, 
      number: "101", 
      type: "1 Bedroom", 
      sqft: 750, 
      rent: 2200, 
      status: "Occupied", 
      tenant: "Alice Cooper",
      floor: "1",
      notes: "Corner unit with garden view",
      rentDueDay: "1st",
      featuredImage: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
      images: [
        "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3"
      ]
    },
    { 
      propertyId: property1.id, 
      number: "102", 
      type: "2 Bedroom", 
      sqft: 1100, 
      rent: 3100, 
      status: "Occupied", 
      tenant: "Bob Smith",
      floor: "1",
      rentDueDay: "1st"
    },
    { 
      propertyId: property1.id, 
      number: "103", 
      type: "1 Bedroom", 
      sqft: 750, 
      rent: 2250, 
      status: "Vacant", 
      tenant: "-",
      floor: "1",
      notes: "Needs painting",
      rentDueDay: "1st"
    },
    { 
      propertyId: property2.id, 
      number: "201", 
      type: "Other", 
      sqft: 2000, 
      rent: 5000, 
      status: "Occupied", 
      tenant: "TechCorp Inc.",
      floor: "2",
      notes: "Commercial lease",
      rentDueDay: "5th"
    },
    {
      propertyId: property3.id,
      number: "3A",
      type: "Other",
      sqft: 1500,
      rent: 4200,
      status: "Maintenance",
      tenant: "-",
      floor: "3",
      notes: "Under renovation",
      rentDueDay: "1st"
    }
  ]);

  // Seed tenants
  await db.insert(tenants).values([
    {
      name: "Sarah Smith",
      email: "sarah.smith@example.com",
      property: "Sunset Apartments",
      unit: "4B",
      leaseStart: "2023-01-15",
      leaseEnd: "2024-01-15",
      status: "Active",
      balance: 0
    },
    {
      name: "Michael Johnson",
      email: "m.johnson@example.com",
      property: "Highland Towers",
      unit: "12A",
      leaseStart: "2023-03-01",
      leaseEnd: "2024-02-28",
      status: "Active",
      balance: 1200
    },
    {
      name: "Emily Davis",
      email: "emily.d@example.com",
      property: "Downtown Lofts",
      unit: "305",
      leaseStart: "2022-06-01",
      leaseEnd: "2023-05-31",
      status: "Active",
      balance: 0
    },
    {
      name: "Robert Wilson",
      email: "r.wilson@example.com",
      property: "Sunset Apartments",
      unit: "2C",
      leaseStart: "2021-11-01",
      leaseEnd: "2022-10-31",
      status: "Past",
      balance: 0
    },
    {
      name: "Jennifer Brown",
      email: "j.brown@example.com",
      property: "Riverside Condos",
      unit: "101",
      leaseStart: "2023-08-01",
      leaseEnd: "2024-07-31",
      status: "Active",
      balance: 0
    }
  ]);

  // Seed maintenance requests
  await db.insert(maintenanceRequests).values([
    {
      requestId: "MR-1001",
      title: "Leaking Kitchen Sink",
      property: "Sunset Apartments",
      unit: "4B",
      priority: "High",
      status: "In Progress",
      requestedBy: "Sarah Smith",
      date: "2023-10-24"
    },
    {
      requestId: "MR-1002",
      title: "AC Not Cooling",
      property: "Highland Towers",
      unit: "12A",
      priority: "Urgent",
      status: "Pending",
      requestedBy: "Michael Johnson",
      date: "2023-10-25"
    },
    {
      requestId: "MR-1003",
      title: "Light Bulb Replacement",
      property: "Downtown Lofts",
      unit: "Lobby",
      priority: "Low",
      status: "Completed",
      requestedBy: "Staff",
      date: "2023-10-22"
    },
    {
      requestId: "MR-1004",
      title: "Broken Window Latch",
      property: "Riverside Condos",
      unit: "101",
      priority: "Medium",
      status: "Scheduled",
      requestedBy: "Jennifer Brown",
      date: "2023-10-23"
    },
    {
      requestId: "MR-1005",
      title: "Clogged Bathtub",
      property: "Sunset Apartments",
      unit: "2C",
      priority: "Medium",
      status: "In Progress",
      requestedBy: "Robert Wilson",
      date: "2023-10-24"
    }
  ]);

  console.log("Database seeded successfully!");
}

seed().catch(console.error).finally(() => process.exit());
