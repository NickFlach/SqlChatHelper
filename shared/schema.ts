import { pgTable, text, serial, integer, boolean, timestamp, decimal, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// Demo schema for SQL assistant
export const departments = pgTable("departments", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  created_at: timestamp("created_at").defaultNow(),
});

export const employees = pgTable("employees", {
  id: serial("id").primaryKey(),
  employee_id: varchar("employee_id", { length: 20 }).notNull().unique(),
  first_name: varchar("first_name", { length: 50 }).notNull(),
  last_name: varchar("last_name", { length: 50 }).notNull(),
  email: varchar("email", { length: 100 }).notNull().unique(),
  hire_date: timestamp("hire_date").notNull(),
  department_id: integer("department_id").references(() => departments.id),
  salary: decimal("salary", { precision: 10, scale: 2 }),
  is_active: boolean("is_active").default(true),
  created_at: timestamp("created_at").defaultNow(),
});

export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  client_id: varchar("client_id", { length: 20 }).notNull().unique(),
  company_name: varchar("company_name", { length: 200 }).notNull(),
  contact_name: varchar("contact_name", { length: 100 }),
  email: varchar("email", { length: 100 }),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  created_at: timestamp("created_at").defaultNow(),
});

export const sales = pgTable("sales", {
  id: serial("id").primaryKey(),
  sale_id: varchar("sale_id", { length: 20 }).notNull().unique(),
  client_id: integer("client_id").references(() => clients.id),
  employee_id: integer("employee_id").references(() => employees.id),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  sale_date: timestamp("sale_date").notNull(),
  description: text("description"),
  status: varchar("status", { length: 20 }).default("completed"),
  created_at: timestamp("created_at").defaultNow(),
});

// Relations
export const departmentsRelations = relations(departments, ({ many }) => ({
  employees: many(employees),
}));

export const employeesRelations = relations(employees, ({ one, many }) => ({
  department: one(departments, {
    fields: [employees.department_id],
    references: [departments.id],
  }),
  sales: many(sales),
}));

export const clientsRelations = relations(clients, ({ many }) => ({
  sales: many(sales),
}));

export const salesRelations = relations(sales, ({ one }) => ({
  client: one(clients, {
    fields: [sales.client_id],
    references: [clients.id],
  }),
  employee: one(employees, {
    fields: [sales.employee_id],
    references: [employees.id],
  }),
}));

// Chat messages schema
export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  user_message: text("user_message").notNull(),
  ai_response: text("ai_response"),
  generated_sql: text("generated_sql"),
  query_results: text("query_results"), // JSON string
  error_message: text("error_message"),
  created_at: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).pick({
  user_message: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Employee = typeof employees.$inferSelect;
export type Client = typeof clients.$inferSelect;
export type Sale = typeof sales.$inferSelect;
export type Department = typeof departments.$inferSelect;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
