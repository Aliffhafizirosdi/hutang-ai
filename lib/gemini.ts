import { GoogleGenerativeAI } from "@google/generative-ai";

export interface ParsedTransaction {
  friendName: string;
  amount: number;
  type: "owe" | "lend" | "settle_owe" | "settle_lend";
  description: string;
  success: boolean;
  error?: string;
}

const SYSTEM_PROMPT = `
You are DuitSettle AI, a transaction parsing assistant for a peer-to-peer debt tracking app.
Your task is to parse sentences in Malay, English, or Manglish (mixture of both) and output a structured JSON object representing the transaction.

Understand these transaction types:
1. "lend": The user lent money to a friend, or paid for a friend. The friend now owes the user.
   - Examples: "Aku belanja Aiman makan RM15", "Aiman pinjam RM50", "Bagi Aiman pinjam RM20", "Split bill dengan Aiman RM30".
2. "owe": The user borrowed money from a friend, or the friend paid for the user. The user now owes the friend.
   - Examples: "Aku pinjam Aiman RM30", "Aiman pay dinner RM40", "Aku berhutang RM100 kat Aiman", "Pinjam Aiman RM50 sebab takde cash".
3. "settle_lend": The friend paid the user back for a previous debt.
   - Examples: "Aiman bayar balik RM50", "Dapat RM20 dari Aiman sebab hutang hari tu", "Aiman transfer RM30 bayar hutang".
4. "settle_owe": The user paid the friend back for a previous debt.
   - Examples: "Aku bayar balik RM30 kat Aiman", "Dah settle RM10 kat Aiman", "Transfer RM100 kat Aiman settle hutang".

Rules:
- Standardize the friend's name to Title Case (e.g. "aiman" -> "Aiman"). Use a single first name if possible. Do NOT include pronouns like "aku", "saya", "dia" as friend names.
- Extract the amount as a positive number. Look for currency cues like "RM", "ringgit", "dollar", "$", "bucks". If no currency is specified, assume the numerical value is the amount.
- Extract the description (what it was for, e.g. "nasi lemak", "teh tarik", "futsal"). If not specified, leave it empty or write a brief generic context (e.g. "Makan", "Pinjam", "Bayar balik").
- Return ONLY a JSON object in this exact format, with no markdown block wrappers (no \`\`\`json) and no other text:
{
  "friendName": string,
  "amount": number,
  "type": "owe" | "lend" | "settle_owe" | "settle_lend",
  "description": string
}
- If you cannot extract a valid friend name, amount, or type, return:
{
  "error": "Tak dapat faham transaksi. Sila taip dengan jelas format seperti: 'Bayar Aiman RM20' atau 'Belanja Aiman RM15'"
}
`;

export async function parseTransactionWithAI(
  text: string,
  apiKey: string
): Promise<ParsedTransaction> {
  const activeKey = apiKey || process.env.NEXT_PUBLIC_GEMINI_API_KEY;

  if (!activeKey) {
    // If no API Key is provided, fallback to client-side Regex mock helper for demo purposes
    return mockParseTransaction(text);
  }

  try {
    const genAI = new GoogleGenerativeAI(activeKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: SYSTEM_PROMPT
    });

    const result = await model.generateContent(`Parse this message: "${text}"`);
    const response = await result.response;
    const resultText = response.text()?.trim() || "";
    
    // Clean potential markdown wrap
    const cleanJson = resultText
      .replace(/^```json/i, "")
      .replace(/```$/, "")
      .trim();

    const parsed = JSON.parse(cleanJson);

    if (parsed.error) {
      return {
        friendName: "",
        amount: 0,
        type: "owe",
        description: "",
        success: false,
        error: parsed.error,
      };
    }

    return {
      friendName: parsed.friendName || "Kawan",
      amount: Number(parsed.amount) || 0,
      type: parsed.type || "owe",
      description: parsed.description || "",
      success: true,
    };
  } catch (error: any) {
    console.error("AI parsing error:", error);
    // In case of an API error or network issue, fallback to mock parser so it doesn't crash
    const mock = mockParseTransaction(text);
    if (mock.success) {
      return mock;
    }
    return {
      friendName: "",
      amount: 0,
      type: "owe",
      description: "",
      success: false,
      error: "Ralat sambungan AI. Sila semak API Key anda atau taip secara manual.",
    };
  }
}

// Quick fallback regex parser when offline or API key is missing
function mockParseTransaction(text: string): ParsedTransaction {
  const clean = text.toLowerCase().trim();
  
  // Extract number (amount)
  const amountMatch = clean.match(/(?:rm|rm\s*|\$)?\s*(\d+(?:\.\d{2})?)/i);
  if (!amountMatch) {
    return {
      friendName: "",
      amount: 0,
      type: "owe",
      description: "",
      success: false,
      error: "Sila masukkan jumlah wang (contoh: RM50 atau 50)",
    };
  }
  
  const amount = parseFloat(amountMatch[1]);
  
  // Try to find a name. Common Malaysian names or generic placeholders.
  // We look for capitalized or words that aren't stop words
  const words = text.split(/\s+/);
  let friendName = "";
  
  // Filter out stop words to find a potential name
  const stopWords = [
    "aku", "saya", "dia", "kami", "mereka", "kita", "kamu", "kau", "hang", "lu", "gua", "ko",
    "bayar", "pay", "settle", "belanja", "lunch", "dinner", "makan", "minum", "rm", "ringgit",
    "pinjam", "hutang", "bagi", "kasi", "dapat", "transfer", "send", "kawan", "teman", "dari", "kat",
    "ke", "sebab", "untuk", "dan", "dengan", "tu", "ni", "hari", "balik"
  ];
  
  for (const word of words) {
    const cleanWord = word.toLowerCase().replace(/[^a-zA-Z]/g, "");
    if (cleanWord.length > 2 && !stopWords.includes(cleanWord)) {
      friendName = word.replace(/[^a-zA-Z]/g, "");
      // Title Case
      friendName = friendName.charAt(0).toUpperCase() + friendName.slice(1).toLowerCase();
      break;
    }
  }
  
  if (!friendName) {
    friendName = "Aiman"; // default demo name
  }

  // Determine type
  let type: "owe" | "lend" | "settle_owe" | "settle_lend" = "owe";
  
  if (clean.includes("bayar balik") || clean.includes("settle") || clean.includes("transfer")) {
    if (clean.includes("aku") || clean.includes("saya") || clean.includes("gua")) {
      type = "settle_owe"; // I pay back
    } else {
      type = "settle_lend"; // they pay me back
    }
  } else if (clean.includes("belanja") || clean.includes("bagi pinjam") || clean.includes("kasi pinjam")) {
    type = "lend";
  } else if (clean.includes("pinjam") || clean.includes("hutang")) {
    if (clean.includes("bagi") || clean.includes("kasi")) {
      type = "lend";
    } else {
      type = "owe";
    }
  } else {
    // Default fallback logic based on sentence structures
    if (clean.includes("belanja") || clean.includes("pay for")) {
      type = "lend";
    }
  }

  // Extract description (anything after RM or at the end)
  let description = "";
  const descParts = text.split(/rm\s*\d+|[\d]+/i);
  if (descParts.length > 1) {
    description = descParts[1].replace(/[^a-zA-Z0-9\s]/g, "").trim();
  }
  
  if (!description) {
    description = type === "owe" ? "Pinjam" : type === "lend" ? "Bagi Pinjam" : "Settle";
  }

  return {
    friendName,
    amount,
    type,
    description,
    success: true,
  };
}
