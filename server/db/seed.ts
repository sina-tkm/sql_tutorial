/**
 * Seed for the playground database.
 *
 * The sample dataset itself lives with the lesson content
 * (server/lessons/seed.ts) so animations and the database can never drift
 * apart; this module re-exports the SQL generation for the db layer.
 */
export { fullSeedSQL, SEED, seedTable } from '../lessons/seed';