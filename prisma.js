
import { PrismaClient } from "@prisma/client"; // the tool that talks to the database for us

const prisma = new PrismaClient(); // make one connection, it reads DATABASE_URL from .env

export default prisma; // share it, so other files use the same one