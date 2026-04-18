import { createAgent, providerStrategy, tool } from "langchain";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import fetch from "node-fetch";
import "dotenv/config";
import * as z from "zod";

export const getXkcDComic = tool(
    async ({ comicId }) => {
        const res = await fetch(`https://xkcd.com/${comicId}/info.0.json`);

        if (!res.ok) {
            return `Comic ${comicId} not found`;
        }

        const data = await res.json();

        return `
        Title: ${data.title}
        Alt text: ${data.alt}
        Image: ${data.img}
        Comic #: ${data.num}
        `.trim();
    },
    {
        name: "getXkcDComic",
        description: "Get a XKXD comic by its ID",
        schema: z.object({
            comicId: z.number().describe("The XKCD comic number"),
        }),
    }
);

export const getAnimeQuote = tool(
  async () => {
    const res = await fetch('https://api.animechan.io/v1/quotes/random');

    const json = await res.json();
    const q = json.data;

    return `
    Anime: ${q.anime.name}
    Character: ${q.character.name}
    Quote: ${q.content}`
  },
  {
    name: "getAnimeQuote",
    description: "Get a random anime quote",
    schema: z.object({})
  }
);

export const getDefinition = tool(
    async ({ word }) => {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);

      const data = await res.json();
      
      if (data?.title === "No Definitions Found") {
      return `No definition found for "${word}".`;
      }

      const entry = data[0];

      return `
      Word: ${entry.word}
      Phonetic: ${entry.phonetic || "N/A"}
      Origin: ${entry.origin || "N/A"}
      Meanings:
      ${entry.meanings
        .map(m => 
          `${m.partOfSpeech}: ${m.definitions
            .map(d => d.definition)
            .join("; ")}`
        )
        .join("\n")}
      `.trim();
    },
    {
      name: "getDefinition",
      description: "Get word definition",
      schema: z.object({
        word: z.string().describe("The word to define"),
      })
    }
);

const agent = createAgent({
  model: new ChatGoogleGenerativeAI({model: "gemini-2.5-flash"}),
  tools: [getXkcDComic, getAnimeQuote, getDefinition],
});

const res = await agent.invoke({
    messages: [{ role: "user", content: "Get me XKCD comic 123" }]
});

console.log(res.messages.at(-1).content);