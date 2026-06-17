import "dotenv/config"
import path from "node:path";


export const ollamaHost = process.env.MODEL_OLLAMA_HOST
export const embeddingModel = "bge-m3"
export const chatModel = "gemma4:e4b";


export const ragIndexDir = path.join(process.cwd(),"dist/hnswlib_index")