// src/prisma.js : le client Prisma, créé une seule fois et partagé par toutes les routes
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default prisma;
