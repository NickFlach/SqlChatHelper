import { db } from "./db";
import { departments, employees, clients, sales } from "@shared/schema";

async function seedDatabase() {
  console.log("🌱 Seeding database...");

  try {
    // Clear existing data
    await db.delete(sales);
    await db.delete(employees);
    await db.delete(clients);
    await db.delete(departments);

    // Insert departments
    const departmentData = [
      { name: "Sales", description: "Customer acquisition and revenue generation" },
      { name: "Marketing", description: "Brand promotion and market research" },
      { name: "Engineering", description: "Product development and technical operations" },
      { name: "Human Resources", description: "Employee management and organizational development" },
      { name: "Finance", description: "Financial planning and budget management" }
    ];

    const insertedDepartments = await db.insert(departments).values(departmentData).returning();
    console.log(`✅ Inserted ${insertedDepartments.length} departments`);

    // Insert employees
    const employeeData = [
      {
        employee_id: "EMP001",
        first_name: "John",
        last_name: "Smith",
        email: "john.smith@company.com",
        hire_date: new Date("2023-01-15"),
        department_id: insertedDepartments[0].id, // Sales
        salary: "75000.00",
        is_active: true
      },
      {
        employee_id: "EMP002",
        first_name: "Sarah",
        last_name: "Johnson",
        email: "sarah.johnson@company.com",
        hire_date: new Date("2023-03-22"),
        department_id: insertedDepartments[1].id, // Marketing
        salary: "68000.00",
        is_active: true
      },
      {
        employee_id: "EMP003",
        first_name: "Michael",
        last_name: "Chen",
        email: "michael.chen@company.com",
        hire_date: new Date("2022-11-08"),
        department_id: insertedDepartments[2].id, // Engineering
        salary: "95000.00",
        is_active: true
      },
      {
        employee_id: "EMP004",
        first_name: "Emily",
        last_name: "Rodriguez",
        email: "emily.rodriguez@company.com",
        hire_date: new Date("2023-06-12"),
        department_id: insertedDepartments[0].id, // Sales
        salary: "72000.00",
        is_active: true
      },
      {
        employee_id: "EMP005",
        first_name: "David",
        last_name: "Wilson",
        email: "david.wilson@company.com",
        hire_date: new Date("2022-09-30"),
        department_id: insertedDepartments[3].id, // HR
        salary: "65000.00",
        is_active: true
      },
      {
        employee_id: "EMP006",
        first_name: "Lisa",
        last_name: "Anderson",
        email: "lisa.anderson@company.com",
        hire_date: new Date("2024-01-08"),
        department_id: insertedDepartments[4].id, // Finance
        salary: "78000.00",
        is_active: true
      },
      {
        employee_id: "EMP007",
        first_name: "James",
        last_name: "Brown",
        email: "james.brown@company.com",
        hire_date: new Date("2023-09-15"),
        department_id: insertedDepartments[2].id, // Engineering
        salary: "88000.00",
        is_active: true
      },
      {
        employee_id: "EMP008",
        first_name: "Maria",
        last_name: "Garcia",
        email: "maria.garcia@company.com",
        hire_date: new Date("2024-02-20"),
        department_id: insertedDepartments[1].id, // Marketing
        salary: "71000.00",
        is_active: true
      }
    ];

    const insertedEmployees = await db.insert(employees).values(employeeData).returning();
    console.log(`✅ Inserted ${insertedEmployees.length} employees`);

    // Insert clients
    const clientData = [
      {
        client_id: "CLI001",
        company_name: "TechCorp Solutions",
        contact_name: "Robert Thompson",
        email: "robert@techcorp.com",
        phone: "+1-555-0101",
        address: "123 Business Ave, New York, NY 10001"
      },
      {
        client_id: "CLI002",
        company_name: "Global Industries",
        contact_name: "Jennifer Lee",
        email: "j.lee@globalind.com",
        phone: "+1-555-0202",
        address: "456 Corporate Blvd, Los Angeles, CA 90210"
      },
      {
        client_id: "CLI003",
        company_name: "Innovation Labs",
        contact_name: "Mark Davis",
        email: "mark.davis@innovlabs.com",
        phone: "+1-555-0303",
        address: "789 Research Dr, Austin, TX 78701"
      },
      {
        client_id: "CLI004",
        company_name: "Metro Enterprises",
        contact_name: "Amanda White",
        email: "a.white@metro.com",
        phone: "+1-555-0404",
        address: "321 Commerce St, Chicago, IL 60601"
      },
      {
        client_id: "CLI005",
        company_name: "Pacific Systems",
        contact_name: "Kevin Park",
        email: "kevin@pacificsys.com",
        phone: "+1-555-0505",
        address: "654 Tech Way, Seattle, WA 98101"
      },
      {
        client_id: "CLI006",
        company_name: "Eastern Dynamics",
        contact_name: "Rachel Green",
        email: "r.green@eastern.com",
        phone: "+1-555-0606",
        address: "987 Innovation Pkwy, Boston, MA 02101"
      }
    ];

    const insertedClients = await db.insert(clients).values(clientData).returning();
    console.log(`✅ Inserted ${insertedClients.length} clients`);

    // Insert sales
    const salesData = [
      {
        sale_id: "SALE001",
        client_id: insertedClients[0].id,
        employee_id: insertedEmployees[0].id, // John Smith
        amount: "25000.00",
        sale_date: new Date("2024-01-15"),
        description: "Software licensing agreement",
        status: "completed"
      },
      {
        sale_id: "SALE002",
        client_id: insertedClients[1].id,
        employee_id: insertedEmployees[3].id, // Emily Rodriguez
        amount: "45000.00",
        sale_date: new Date("2024-02-10"),
        description: "Enterprise solution implementation",
        status: "completed"
      },
      {
        sale_id: "SALE003",
        client_id: insertedClients[2].id,
        employee_id: insertedEmployees[0].id, // John Smith
        amount: "18500.00",
        sale_date: new Date("2024-02-28"),
        description: "Consulting services package",
        status: "completed"
      },
      {
        sale_id: "SALE004",
        client_id: insertedClients[3].id,
        employee_id: insertedEmployees[3].id, // Emily Rodriguez
        amount: "32000.00",
        sale_date: new Date("2024-03-12"),
        description: "Custom development project",
        status: "completed"
      },
      {
        sale_id: "SALE005",
        client_id: insertedClients[4].id,
        employee_id: insertedEmployees[0].id, // John Smith
        amount: "67000.00",
        sale_date: new Date("2024-03-25"),
        description: "Multi-year support contract",
        status: "completed"
      },
      {
        sale_id: "SALE006",
        client_id: insertedClients[5].id,
        employee_id: insertedEmployees[3].id, // Emily Rodriguez
        amount: "29500.00",
        sale_date: new Date("2024-04-08"),
        description: "Training and certification program",
        status: "completed"
      },
      {
        sale_id: "SALE007",
        client_id: insertedClients[0].id,
        employee_id: insertedEmployees[0].id, // John Smith
        amount: "41000.00",
        sale_date: new Date("2024-04-22"),
        description: "System upgrade and migration",
        status: "completed"
      },
      {
        sale_id: "SALE008",
        client_id: insertedClients[2].id,
        employee_id: insertedEmployees[3].id, // Emily Rodriguez
        amount: "23000.00",
        sale_date: new Date("2024-05-15"),
        description: "Security audit and compliance",
        status: "pending"
      },
      {
        sale_id: "SALE009",
        client_id: insertedClients[1].id,
        employee_id: insertedEmployees[0].id, // John Smith
        amount: "55000.00",
        sale_date: new Date("2024-06-01"),
        description: "Cloud infrastructure setup",
        status: "pending"
      },
      {
        sale_id: "SALE010",
        client_id: insertedClients[4].id,
        employee_id: insertedEmployees[3].id, // Emily Rodriguez
        amount: "38000.00",
        sale_date: new Date("2024-06-18"),
        description: "Data analytics platform",
        status: "completed"
      }
    ];

    const insertedSales = await db.insert(sales).values(salesData).returning();
    console.log(`✅ Inserted ${insertedSales.length} sales records`);

    console.log("🎉 Database seeding completed successfully!");
    console.log("\nSample queries you can try:");
    console.log("- 'Show me all employees in the sales department'");
    console.log("- 'What are the top 5 sales by amount?'");
    console.log("- 'List all clients with their total sales'");
    console.log("- 'Show me employees hired in 2024'");

  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

// Run the seed function if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

export { seedDatabase };