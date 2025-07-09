import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateSQLFromNaturalLanguage } from "./services/openai";
import { z } from "zod";

const chatRequestSchema = z.object({
  message: z.string().min(1, "Message cannot be empty"),
});

const executeQuerySchema = z.object({
  sql: z.string().min(1, "SQL query cannot be empty"),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get database schema
  app.get("/api/schema", async (req, res) => {
    try {
      const schema = await storage.getTableSchema();
      res.json(schema);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get chat history
  app.get("/api/chat/history", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const history = await storage.getChatHistory(limit);
      res.json(history.reverse()); // Return in chronological order
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Send chat message and get AI response
  app.post("/api/chat/message", async (req, res) => {
    try {
      const { message } = chatRequestSchema.parse(req.body);
      
      // Get table schema for context
      const tableSchema = await storage.getTableSchema();
      
      // Generate SQL from natural language
      const sqlResult = await generateSQLFromNaturalLanguage(message, tableSchema);
      
      let queryResults = null;
      let errorMessage = null;
      
      // Try to execute the generated SQL
      try {
        const results = await storage.executeReadOnlyQuery(sqlResult.sql);
        queryResults = JSON.stringify(results);
      } catch (error: any) {
        errorMessage = error.message;
      }

      // Save chat message to database
      const chatMessage = await storage.saveChatMessage({
        user_message: message,
        ai_response: sqlResult.explanation,
        generated_sql: sqlResult.sql,
        query_results: queryResults,
        error_message: errorMessage,
      });

      res.json({
        id: chatMessage.id,
        userMessage: message,
        aiResponse: sqlResult.explanation,
        generatedSQL: sqlResult.sql,
        confidence: sqlResult.confidence,
        queryResults: queryResults ? JSON.parse(queryResults) : null,
        error: errorMessage,
        timestamp: chatMessage.created_at,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Execute custom SQL query
  app.post("/api/query/execute", async (req, res) => {
    try {
      const { sql } = executeQuerySchema.parse(req.body);
      
      const results = await storage.executeReadOnlyQuery(sql);
      res.json({ results });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get sample data endpoints
  app.get("/api/employees", async (req, res) => {
    try {
      const employees = await storage.getAllEmployees();
      res.json(employees);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/clients", async (req, res) => {
    try {
      const clients = await storage.getAllClients();
      res.json(clients);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/sales", async (req, res) => {
    try {
      const sales = await storage.getAllSales();
      res.json(sales);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/departments", async (req, res) => {
    try {
      const departments = await storage.getAllDepartments();
      res.json(departments);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
