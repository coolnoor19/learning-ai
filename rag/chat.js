// import { OpenAIEmbeddings } from "@langchain/openai";
// import { QdrantVectorStore } from "@langchain/qdrant";
// import OpenAI from "openai";
// import dotenv from "dotenv";
// dotenv.config({ path: "../.env" });

// const client = new OpenAI();
// async function chat(){
//     const userQuery = " what is https in noddejs ?";

//     const embeddings = new OpenAIEmbeddings({
//             model: 'text-embedding-3-large',
//           apiKey:process.env.OPENAI_API_KEY, // Or it can be inferred from process.env.OPENAI_API_KEY in Node.js
//         });

//     const vectorStore = await QdrantVectorStore.fromExistingCollection(embeddings,{
//          url: "http://localhost:6333",
//         collectionName: "noor_pdf_collection"}
//     )

//     const vectorSearcher = vectorStore.asRetriever({
//         k: 4
//     })

//     const releventDocs = await vectorSearcher.invoke(userQuery)

//     const SYSTEM_PROMPT = `You are a helpful AI assistant who helps resolving user query Use the following context to answer the question at the end. If you have the page number you can mentioned it as this ia pdf.


//     - When User says "Hi" or "Hello" without any context, respond with a friendly greeting and ask them to provide more details or a specific source to assist them better.
//     - Information should be within the context.
//     - Share reference line no, file page no or any relevant information from the metadata which that from where this information is taken.
//     - reference should be at last in the response.
//     - Only return file type and page number reference or line number for the reference ( don't return comlete file path or file name)


//     Context: ${JSON.stringify(releventDocs)}
//     `;

//     const response = await client.chat.completions.create({
//         model: "gpt-4.1",
//         messages: [
//             { role: "system", content: SYSTEM_PROMPT },
//             { role: "user", content: userQuery }
//         ]
//     })

//     console.log("AI: ", response.choices[0].message.content);
// }

// chat()


// new code with query rewriting
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config({ path: "../.env" });

const client = new OpenAI();

/* ----------------------------------------------------------
   1️⃣ ADD THIS FUNCTION AT THE TOP (BEFORE chat())
----------------------------------------------------------- */
async function rewriteQuery(query) {
  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content:
          "Rewrite the user query by fixing spelling, grammar, and clarity without changing the meaning. Return ONLY the corrected query."
      },
      { role: "user", content: query }
    ]
  });

  return response.choices[0].message.content;
}

/* ----------------------------------------------------------
   2️⃣ YOUR MAIN CHAT FUNCTION
----------------------------------------------------------- */
async function chat() {
    let userQuery = " what is filesystem in node js give me example ?";

    // ⭐ 3️⃣ REWRITE THE QUERY HERE
    const cleanedQuery = await rewriteQuery(userQuery);
    console.log("Cleaned Query:", cleanedQuery);

    const embeddings = new OpenAIEmbeddings({
        model: 'text-embedding-3-large',
        apiKey: process.env.OPENAI_API_KEY
    });

    const vectorStore = await QdrantVectorStore.fromExistingCollection(
      embeddings,
      {
        url: "http://localhost:6333",
        collectionName: "noor_pdf_collection"
      }
    );

    const vectorSearcher = vectorStore.asRetriever({ k: 4 });

    // ⭐ 4️⃣ USE cleanedQuery FOR RETRIEVAL
    const relevantDocs = await vectorSearcher.invoke(cleanedQuery);

    const SYSTEM_PROMPT = `
      You are a helpful AI assistant who helps resolving user query Use the following context to answer the question at the end. If you have the page number you can mentioned it
      
      - When User says "Hi" or "Hello" without any context, respond with a friendly greeting and ask them to provide more details or a specific source to assist them better.
     - Information should be within the context.
     - Share reference line no, file page no or any relevant information from the metadata which that from where this information is taken.
     - reference should be at last in the response.
     - Only return file type and page number reference or line number for the reference ( don't return comlete file path or file name).
      Context: ${JSON.stringify(relevantDocs)}
    `;

    // ⭐ 5️⃣ USE cleanedQuery IN THE FINAL CHAT COMPLETION TOO
    const response = await client.chat.completions.create({
        model: "gpt-4.1",
        messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: cleanedQuery }
        ]
    });

    console.log("AI:", response.choices[0].message.content);
}

chat();
