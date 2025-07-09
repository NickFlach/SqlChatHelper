import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export interface SQLGenerationResult {
  sql: string;
  explanation: string;
  confidence: number;
}

export async function generateSQLFromNaturalLanguage(
  userQuery: string,
  tableSchema: any
): Promise<SQLGenerationResult> {
  try {
    const schemaDescription = Object.entries(tableSchema)
      .map(([tableName, info]: [string, any]) => {
        return `Table: ${tableName}
Description: ${info.description}
Columns: ${info.columns.join(', ')}`;
      })
      .join('\n\n');

    const prompt = `You are a SQL expert assistant. Convert the following natural language query into a PostgreSQL SELECT statement.

Database Schema:
${schemaDescription}

Natural Language Query: "${userQuery}"

Rules:
1. Only generate SELECT statements (no INSERT, UPDATE, DELETE, etc.)
2. Use proper PostgreSQL syntax
3. Include appropriate JOINs when querying multiple tables
4. Use table aliases for readability
5. Include proper WHERE clauses and ORDER BY when relevant
6. Return your response in JSON format with these fields:
   - sql: the generated SQL query
   - explanation: a brief explanation of what the query does
   - confidence: a number between 0 and 1 indicating how confident you are in the query

Respond with valid JSON only.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a SQL expert that converts natural language to PostgreSQL queries. Always respond with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.1,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      sql: result.sql || '',
      explanation: result.explanation || '',
      confidence: Math.max(0, Math.min(1, result.confidence || 0))
    };
  } catch (error: any) {
    throw new Error(`Failed to generate SQL: ${error.message}`);
  }
}

export async function explainSQLQuery(sql: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a SQL expert. Explain SQL queries in simple, clear language."
        },
        {
          role: "user",
          content: `Please explain this SQL query in simple terms:\n\n${sql}`
        }
      ],
      temperature: 0.3,
    });

    return response.choices[0].message.content || '';
  } catch (error: any) {
    throw new Error(`Failed to explain SQL: ${error.message}`);
  }
}
