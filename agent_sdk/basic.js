// import { Agent, run } from '@openai/agents';
// import dotenv from "dotenv";
// dotenv.config({ path: "../.env" });

// const cookingAgent = new Agent({
//     name: "Cooking Agent",
//     tools: [], // No tools needed for this simple agent
//     instructions: `You are a helpful cooking assistant who is specialized in cooking food.
//     You help the users with food options and recipes and help them cook food.`,

// })

// const result = await run(cookingAgent, "I want to make proper hyderabadi muradabadi biryani ");
// console.log(result.finalOutput);

import {Agent, run , tool} from "@openai/agents";
// import dotenv from "dotenv";
import { z} from "zod"

 import dotenv from "dotenv";
 dotenv.config({ path: "../.env" });

const getCurrentTime = tool({
    name: "get_current_time",
    description: "This tool returns the current time",
    parameters: z.object({}),
    async execute(){
        return new Date().toLocaleTimeString();
    }
});     
    

const getMenu = tool({
    name: "get_menu",
    description: "This tool returns a list of food items available in the menu",
     parameters: z.object({}),
    async execute(){
        return {
            "Drinks"    : ["Coke", "Pepsi", "Lemonade"],
            "Starters"  : ["Garlic Bread", "Bruschetta", "Stuffed Mushrooms"],
            "Main Course": ["Grilled Chicken", "Pasta Alfredo", "Veggie Burger"],
            "Desserts"  : ["Cheesecake", "Brownie", "Ice Cream"]
        }
    }
})

const cookingAgent = new Agent({
    name: "Cooking Agent",
   tools: [getCurrentTime , getMenu],
    instructions: `You are a helpfull cooking assistant who is specialized in cooking food.
    You help the users with food options and reciepes and help them cook food`,
    })

async function chatWithCookingAgent(query) {
    const result = await run(cookingAgent  , query)
    console.log("history", result.history);
    console.log(result.finalOutput);
}
chatWithCookingAgent("according from menu what I can eat for current time also share the recipe of that food");