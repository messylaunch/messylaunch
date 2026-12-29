#!/usr/bin/env node
// Runs before `next build`. On a Vercel PRODUCTION deploy it makes sure the
// live database has the tables this code expects (the same `prisma db push`
// the README describes, without anyone running it by hand) and, when
// ADMIN_EMAIL is set, that the owner has an account to log in to Mission
// Control with. Everywhere else (local builds, preview deploys) it does nothing.
//
// It can only add. `db push` refuses any change that would lose data, and
// that refusal fails the build, which leaves the previous deployment serving.

import { spawnSync } from "node:child_process";

if (process.env.VERCEL_ENV !== "production") {
  console.log("prepare-db: not a production deploy, nothing to do.");
  process.exit(0);
}

// schema changes want a direct connection, not the pooled one the app uses
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.log("prepare-db: DATABASE_URL is not set, skipping.");
  process.exit(0);
}

const push = spawnSync("npx", ["prisma", "db", "push", "--skip-generate"], {
  stdio: "inherit",
  env: { ...process.env, DATABASE_URL: url },
});
if (push.status !== 0) {
  console.error("prepare-db: the database could not be brought up to date. Nothing was deployed.");
  process.exit(1);
}

const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
if (!email) {
  console.log("prepare-db: tables are in place. Set ADMIN_EMAIL to create the owner's login.");
  process.exit(0);
}

const { PrismaClient } = await import("@prisma/client");
const db = new PrismaClient({ datasourceUrl: url });
try {
  const existing = await db.user.findUnique({ where: { email } });
  if (!existing) {
    await db.user.create({
      data: { email, name: (process.env.ADMIN_NAME ?? "").trim() || "Owner", role: "ADMIN" },
    });
    console.log("prepare-db: owner account created.");
  } else if (existing.role !== "ADMIN") {
    // never change someone's role from here: that's a decision for a person
    console.log("prepare-db: ADMIN_EMAIL belongs to an existing non-admin account. Left as is.");
  } else {
    console.log("prepare-db: owner account already exists.");
  }
} finally {
  await db.$disconnect();
}
