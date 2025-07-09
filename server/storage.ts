import { 
  users, 
  employees, 
  clients, 
  sales, 
  departments, 
  chatMessages,
  type User, 
  type InsertUser,
  type Employee,
  type Client,
  type Sale,
  type Department,
  type ChatMessage,
  type InsertChatMessage
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Demo data methods
  getAllEmployees(): Promise<Employee[]>;
  getAllClients(): Promise<Client[]>;
  getAllSales(): Promise<Sale[]>;
  getAllDepartments(): Promise<Department[]>;
  
  // Chat methods
  saveChatMessage(message: Omit<ChatMessage, 'id' | 'created_at'>): Promise<ChatMessage>;
  getChatHistory(limit?: number): Promise<ChatMessage[]>;
  
  // Query execution
  executeReadOnlyQuery(query: string): Promise<any[]>;
  
  // Schema information
  getTableSchema(): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getAllEmployees(): Promise<Employee[]> {
    return await db.select().from(employees).orderBy(employees.hire_date);
  }

  async getAllClients(): Promise<Client[]> {
    return await db.select().from(clients).orderBy(clients.company_name);
  }

  async getAllSales(): Promise<Sale[]> {
    return await db.select().from(sales).orderBy(desc(sales.sale_date));
  }

  async getAllDepartments(): Promise<Department[]> {
    return await db.select().from(departments).orderBy(departments.name);
  }

  async saveChatMessage(message: Omit<ChatMessage, 'id' | 'created_at'>): Promise<ChatMessage> {
    const [chatMessage] = await db
      .insert(chatMessages)
      .values(message)
      .returning();
    return chatMessage;
  }

  async getChatHistory(limit: number = 50): Promise<ChatMessage[]> {
    return await db
      .select()
      .from(chatMessages)
      .orderBy(desc(chatMessages.created_at))
      .limit(limit);
  }

  async executeReadOnlyQuery(query: string): Promise<any[]> {
    // Validate that this is a read-only query
    const trimmedQuery = query.trim().toLowerCase();
    if (!trimmedQuery.startsWith('select')) {
      throw new Error('Only SELECT queries are allowed');
    }
    
    // Check for dangerous keywords
    const dangerousKeywords = ['insert', 'update', 'delete', 'drop', 'create', 'alter', 'truncate'];
    for (const keyword of dangerousKeywords) {
      if (trimmedQuery.includes(keyword)) {
        throw new Error(`${keyword.toUpperCase()} operations are not allowed`);
      }
    }

    try {
      const result = await db.execute(sql.raw(query));
      return result.rows as any[];
    } catch (error: any) {
      throw new Error(`Query execution failed: ${error.message}`);
    }
  }

  async getTableSchema(): Promise<any> {
    return {
      employees: {
        description: "Employee information including personal details, hire date, department, and salary",
        columns: ["id", "employee_id", "first_name", "last_name", "email", "hire_date", "department_id", "salary", "is_active"]
      },
      departments: {
        description: "Company departments",
        columns: ["id", "name", "description"]
      },
      clients: {
        description: "Client companies and contact information",
        columns: ["id", "client_id", "company_name", "contact_name", "email", "phone", "address"]
      },
      sales: {
        description: "Sales transactions with client and employee information",
        columns: ["id", "sale_id", "client_id", "employee_id", "amount", "sale_date", "description", "status"]
      }
    };
  }
}

export const storage = new DatabaseStorage();
