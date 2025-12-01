import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf"
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import dotenv from "dotenv";
dotenv.config({ path: "../.env" });


async function init(){
    const pdfFilepath = './greenbubble.pdf';
    const loader = new PDFLoader(pdfFilepath);
    const docs = await loader.load()

    const embeddings = new OpenAIEmbeddings({
        model: 'text-embedding-3-large',
      apiKey:process.env.OPENAI_API_KEY, // Or it can be inferred from process.env.OPENAI_API_KEY in Node.js
    });

    const vectorStore = await QdrantVectorStore.fromDocuments(docs, embeddings,{
        url: "http://localhost:6333",
        collectionName: "noor_pdf_collection"
    })

    console.log("Indexing completed");
}

init();